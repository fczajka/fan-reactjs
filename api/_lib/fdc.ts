// Shared helpers for the FoodData Central proxy functions.
// Folders starting with "_" are not turned into Vercel Functions.

export const FDC_API_URL = 'https://api.nal.usda.gov/fdc/v1';

export interface FoodNutrient {
  nutrientId: number;
  nutrientName: string;
  unitName: string;
  value: number;
}

/** A household measure, such as "1 cup" = 245 g. */
export interface Portion {
  label: string;
  grams: number;
}

export interface Food {
  fdcId: number;
  description: string;
  foodNutrients: FoodNutrient[];
  portions: Portion[];
}

/**
 * The nutrients the app shows (src/data/Nutrients.ts): energy, carbohydrate,
 * sugars, protein, fat and fiber. FoodData Central sends about 65 per food;
 * only these are passed on, which makes responses and the browser's saved
 * searches about 8 times smaller. Showing another nutrient means adding its
 * id here and bumping the search cache version in src/helpers/searchCache.ts.
 */
export const USED_NUTRIENT_IDS: ReadonlySet<number> = new Set([
  1008, 1005, 2000, 1003, 1004, 1079,
]);

const MAX_PORTIONS = 6;
// Entries that are not measures a person would pick.
const NOT_A_PORTION = /^(quantity not specified|guideline amount)/i;

/**
 * Turns FoodData Central measures into portions: real measures only, in
 * FoodData Central's order, without duplicate labels.
 */
export function toPortions(
  measures: { label?: string; grams?: number; order?: number }[],
): Portion[] {
  const seen = new Set<string>();
  return measures
    .filter(
      (measure): measure is { label: string; grams: number; order?: number } =>
        typeof measure.label === 'string' &&
        typeof measure.grams === 'number' &&
        measure.grams > 0 &&
        !NOT_A_PORTION.test(measure.label),
    )
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .filter(({ label }) => !seen.has(label) && Boolean(seen.add(label)))
    .slice(0, MAX_PORTIONS)
    .map(({ label, grams }) => ({ label, grams }));
}

// Cache successful responses on Vercel's CDN for a day (the data changes
// rarely, and each deploy clears it), but only briefly in browsers, so a new
// release reaches everyone within minutes.
const CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=300',
  'CDN-Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
};

export function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: status === 200 ? CACHE_HEADERS : {},
  });
}

export function errorResponse(error: string, status: number) {
  return json({ error }, status);
}

/** Calls FoodData Central, or returns an error Response to send as is. */
export async function fetchFdc(
  path: string,
  init: RequestInit = {},
): Promise<Response | { error: Response }> {
  const apiKey = process.env.FDC_API_KEY;
  if (!apiKey) {
    return {
      error: errorResponse('Server is missing the FDC_API_KEY variable', 500),
    };
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${FDC_API_URL}${path}`, {
      ...init,
      headers: { ...init.headers, 'X-Api-Key': apiKey },
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return { error: errorResponse('FoodData Central did not respond', 504) };
  }

  if (upstream.status === 404) {
    return { error: errorResponse('Food not found', 404) };
  }
  if (!upstream.ok) {
    const message =
      upstream.status === 429
        ? 'FoodData Central rate limit reached, try again later'
        : `FoodData Central responded with ${upstream.status}`;
    return { error: errorResponse(message, 502) };
  }
  return upstream;
}
