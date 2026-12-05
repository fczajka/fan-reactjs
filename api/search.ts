// Vercel Function: GET /api/search?query=apple
// Proxies the FoodData Central search so the API key stays on the server.
// Also served by the Vite dev/preview server (see vite.config.ts).
import {
  errorResponse,
  fetchFdc,
  json,
  toPortions,
  USED_NUTRIENT_IDS,
  type Food,
} from './_lib/fdc.js';
import { rankFoods } from './_lib/rank.js';

/** FoodData Central's maximum page size. Basic foods can rank past #100. */
const CANDIDATES = 200;
const RESULTS = 10;

const QUERY_PATTERN = /^[A-Za-z\s]{3,64}$/;

interface FdcSearchFood {
  fdcId: number;
  description: string;
  foodNutrients?: Food['foodNutrients'];
  foodMeasures?: {
    disseminationText?: string;
    gramWeight?: number;
    rank?: number;
  }[];
}

export async function GET(request: Request): Promise<Response> {
  const query =
    new URL(request.url).searchParams.get('query')?.trim().toLowerCase() ?? '';
  if (!QUERY_PATTERN.test(query)) {
    return errorResponse(
      'Query must be 3-64 characters: letters and spaces only',
      400,
    );
  }

  // POST with a JSON body: as a GET query parameter, the "Survey (FNDDS)"
  // data type makes FoodData Central answer with a random 400 about half the time.
  const upstream = await fetchFdc('/foods/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query,
      dataType: ['Survey (FNDDS)'],
      pageSize: CANDIDATES,
      pageNumber: 1,
    }),
  });
  if ('error' in upstream) return upstream.error;

  const data = (await upstream.json()) as { foods?: FdcSearchFood[] };
  const ranked = rankFoods(query, data.foods ?? []).slice(0, RESULTS);
  const foods: Food[] = ranked.map((food) => ({
    fdcId: food.fdcId,
    description: food.description,
    foodNutrients: (food.foodNutrients ?? [])
      .filter((nutrient) => USED_NUTRIENT_IDS.has(nutrient.nutrientId))
      .map((nutrient) => ({
        nutrientId: nutrient.nutrientId,
        nutrientName: nutrient.nutrientName,
        unitName: nutrient.unitName,
        value: nutrient.value,
      })),
    portions: toPortions(
      (food.foodMeasures ?? []).map((measure) => ({
        label: measure.disseminationText,
        grams: measure.gramWeight,
        order: measure.rank,
      })),
    ),
  }));

  return json({ foods });
}
