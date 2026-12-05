// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET as search } from '../search.ts';
import { GET as getFood } from '../food.ts';
import { USED_NUTRIENT_IDS } from '../_lib/fdc.ts';
import { NUTRIENTS } from '../../src/data/Nutrients.ts';

const fetchMock = vi.fn<typeof fetch>();

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status });
}

function call(handler: (request: Request) => Promise<Response>, url: string) {
  return handler(new Request(`https://example.test${url}`));
}

beforeEach(() => {
  vi.stubEnv('FDC_API_KEY', 'test-key');
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset();
});

describe('GET /api/search', () => {
  it('sends the search as a POST with the key in a header', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ foods: [] }));

    const response = await call(search, '/api/search?query=%20Banana%20');

    expect(response.status).toBe(200);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.nal.usda.gov/fdc/v1/foods/search');
    expect(init?.method).toBe('POST');
    expect(init?.headers).toMatchObject({ 'X-Api-Key': 'test-key' });
    expect(JSON.stringify(url)).not.toContain('test-key');
    expect(JSON.parse(init?.body as string)).toMatchObject({
      query: 'banana',
      dataType: ['Survey (FNDDS)'],
      pageSize: 200,
    });
  });

  it('returns only the fields and nutrients the app uses, cacheable on the CDN', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        totalHits: 1,
        foods: [
          {
            fdcId: 1,
            description: 'Banana, raw',
            foodCode: 123,
            foodMeasures: [
              {
                disseminationText: 'Quantity not specified',
                gramWeight: 118,
                rank: 3,
              },
              { disseminationText: '1 cup', gramWeight: 150, rank: 2 },
              { disseminationText: '1 banana', gramWeight: 118, rank: 1 },
              { disseminationText: '1 banana', gramWeight: 120, rank: 4 },
            ],
            foodNutrients: [
              {
                nutrientId: 1008,
                nutrientName: 'Energy',
                unitName: 'KCAL',
                value: 97,
                rank: 300,
              },
              {
                nutrientId: 1087,
                nutrientName: 'Calcium, Ca',
                unitName: 'MG',
                value: 5,
              },
            ],
          },
        ],
      }),
    );

    const response = await call(search, '/api/search?query=banana');

    expect(await response.json()).toEqual({
      foods: [
        {
          fdcId: 1,
          description: 'Banana, raw',
          foodNutrients: [
            {
              nutrientId: 1008,
              nutrientName: 'Energy',
              unitName: 'KCAL',
              value: 97,
            },
          ],
          portions: [
            { label: '1 banana', grams: 118 },
            { label: '1 cup', grams: 150 },
          ],
        },
      ],
    });
    expect(response.headers.get('CDN-Cache-Control')).toContain('s-maxage');
  });

  it.each(['', 'ab', 'apple1', 'a'.repeat(65)])(
    'rejects the query %j without calling FoodData Central',
    async (query) => {
      const response = await call(search, `/api/search?query=${query}`);
      expect(response.status).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it('explains a missing API key', async () => {
    vi.stubEnv('FDC_API_KEY', '');
    const response = await call(search, '/api/search?query=banana');
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: 'Server is missing the FDC_API_KEY variable',
    });
  });

  it('reports the rate limit as a readable error', async () => {
    fetchMock.mockResolvedValue(new Response('', { status: 429 }));
    const response = await call(search, '/api/search?query=banana');
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({
      error: 'FoodData Central rate limit reached, try again later',
    });
    expect(response.headers.get('CDN-Cache-Control')).toBeNull();
  });

  it('reports a network failure as a timeout', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));
    const response = await call(search, '/api/search?query=banana');
    expect(response.status).toBe(504);
  });
});

describe('GET /api/food', () => {
  it('converts the single-food format to the search format', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        fdcId: 2709215,
        description: 'Apple, raw',
        foodNutrients: [
          {
            nutrient: { id: 1008, name: 'Energy', unitName: 'kcal' },
            amount: 61,
          },
          { nutrient: { id: 1003, name: 'Protein', unitName: 'g' } },
          {
            nutrient: { id: 1162, name: 'Vitamin C', unitName: 'mg' },
            amount: 4.6,
          },
          { type: 'FoodNutrient' },
        ],
        foodPortions: [
          { portionDescription: 'Guideline amount per cup', gramWeight: 61 },
          {
            portionDescription: '1 medium',
            gramWeight: 182,
            sequenceNumber: 2,
          },
          {
            portionDescription: '1 cup, sliced',
            gramWeight: 110,
            sequenceNumber: 1,
          },
        ],
      }),
    );

    const response = await call(getFood, '/api/food?id=2709215');

    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://api.nal.usda.gov/fdc/v1/food/2709215',
    );
    expect(await response.json()).toEqual({
      food: {
        fdcId: 2709215,
        description: 'Apple, raw',
        foodNutrients: [
          {
            nutrientId: 1008,
            nutrientName: 'Energy',
            unitName: 'KCAL',
            value: 61,
          },
        ],
        portions: [
          { label: '1 cup, sliced', grams: 110 },
          { label: '1 medium', grams: 182 },
        ],
      },
    });
  });

  it('passes a 404 through as "Food not found"', async () => {
    fetchMock.mockResolvedValue(new Response('', { status: 404 }));
    const response = await call(getFood, '/api/food?id=99999999');
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: 'Food not found' });
  });

  it.each(['', 'abc', '12a', '12345678901'])(
    'rejects the id %j',
    async (id) => {
      const response = await call(getFood, `/api/food?id=${id}`);
      expect(response.status).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );
});

describe('nutrients passed on by the API', () => {
  it('are exactly the ones the app shows', () => {
    expect([...USED_NUTRIENT_IDS].sort()).toEqual(
      NUTRIENTS.map(({ id }) => id).sort(),
    );
  });
});
