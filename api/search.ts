// Vercel Function: GET /api/search?query=apple
// Proxies FoodData Central so the API key stays on the server.
// Also served by the Vite dev/preview server (see vite.config.ts).

const FDC_SEARCH_URL = 'https://api.nal.usda.gov/fdc/v1/foods/search';
const QUERY_PATTERN = /^[A-Za-z\s]{3,64}$/;

interface FdcNutrient {
  nutrientId: number;
  nutrientName: string;
  unitName: string;
  value: number;
}

interface FdcFood {
  fdcId: number;
  description: string;
  foodNutrients?: FdcNutrient[];
}

function json(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
) {
  return Response.json(body, { status, headers });
}

export async function GET(request: Request): Promise<Response> {
  const apiKey = process.env.FDC_API_KEY;
  if (!apiKey) {
    return json({ error: 'Server is missing the FDC_API_KEY variable' }, 500);
  }

  const query =
    new URL(request.url).searchParams.get('query')?.trim().toLowerCase() ?? '';
  if (!QUERY_PATTERN.test(query)) {
    return json(
      { error: 'Query must be 3-64 characters: letters and spaces only' },
      400,
    );
  }

  // POST with a JSON body: as a GET query parameter, the "Survey (FNDDS)"
  // data type makes FoodData Central answer with a random 400 about half the time.
  let upstream: Response;
  try {
    upstream = await fetch(FDC_SEARCH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Api-Key': apiKey },
      body: JSON.stringify({
        query,
        dataType: ['Survey (FNDDS)'],
        pageSize: 10,
        pageNumber: 1,
        sortBy: 'dataType.keyword',
      }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return json({ error: 'FoodData Central did not respond' }, 504);
  }

  if (!upstream.ok) {
    const error =
      upstream.status === 429
        ? 'FoodData Central rate limit reached, try again later'
        : `FoodData Central responded with ${upstream.status}`;
    return json({ error }, 502);
  }

  const data = (await upstream.json()) as { foods?: FdcFood[] };
  const foods = (data.foods ?? []).map((food) => ({
    fdcId: food.fdcId,
    description: food.description,
    foodNutrients: (food.foodNutrients ?? []).map((nutrient) => ({
      nutrientId: nutrient.nutrientId,
      nutrientName: nutrient.nutrientName,
      unitName: nutrient.unitName,
      value: nutrient.value,
    })),
  }));

  return json({ foods }, 200, {
    // Cache on Vercel's CDN for a day; the data changes rarely.
    'Cache-Control': 'public, max-age=3600',
    'CDN-Cache-Control':
      'public, s-maxage=86400, stale-while-revalidate=604800',
  });
}
