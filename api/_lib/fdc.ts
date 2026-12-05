// Shared helpers for the FoodData Central proxy functions.
// Folders starting with "_" are not turned into Vercel Functions.

export const FDC_API_URL = 'https://api.nal.usda.gov/fdc/v1';

export interface FoodNutrient {
  nutrientId: number;
  nutrientName: string;
  unitName: string;
  value: number;
}

export interface Food {
  fdcId: number;
  description: string;
  foodNutrients: FoodNutrient[];
}

// Cache successful responses on Vercel's CDN for a day; the data changes rarely.
const CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=3600',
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
