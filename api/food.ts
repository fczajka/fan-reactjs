// Vercel Function: GET /api/food?id=2709215
// Returns one food in the same shape as the foods from /api/search.
import {
  errorResponse,
  fetchFdc,
  json,
  toPortions,
  USED_NUTRIENT_IDS,
  type Food,
} from './_lib/fdc.js';

const ID_PATTERN = /^\d{1,10}$/;

interface FdcFoodDetails {
  fdcId: number;
  description: string;
  foodNutrients?: {
    nutrient?: { id: number; name: string; unitName: string };
    amount?: number;
  }[];
  foodPortions?: {
    portionDescription?: string;
    gramWeight?: number;
    sequenceNumber?: number;
  }[];
}

export async function GET(request: Request): Promise<Response> {
  const id = new URL(request.url).searchParams.get('id') ?? '';
  if (!ID_PATTERN.test(id)) {
    return errorResponse('Food id must be a number', 400);
  }

  const upstream = await fetchFdc(`/food/${id}`);
  if ('error' in upstream) return upstream.error;

  const data = (await upstream.json()) as FdcFoodDetails;
  const food: Food = {
    fdcId: data.fdcId,
    description: data.description,
    foodNutrients: (data.foodNutrients ?? []).flatMap(({ nutrient, amount }) =>
      nutrient && amount !== undefined && USED_NUTRIENT_IDS.has(nutrient.id)
        ? [
            {
              nutrientId: nutrient.id,
              nutrientName: nutrient.name,
              // Match the upper-case units that /foods/search returns.
              unitName: nutrient.unitName.toUpperCase(),
              value: amount,
            },
          ]
        : [],
    ),
    portions: toPortions(
      (data.foodPortions ?? []).map((portion) => ({
        label: portion.portionDescription,
        grams: portion.gramWeight,
        order: portion.sequenceNumber,
      })),
    ),
  };

  return json({ food });
}
