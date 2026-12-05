import type { FoodResponse } from '@interfaces';

/** A food in the shape /api/search and /api/food return. Values per 100 g. */
export function makeFood(
  fdcId: number,
  description: string,
  values: Partial<Record<number, number>> = {},
): FoodResponse {
  const defaults: Record<number, [string, string, number]> = {
    1003: ['Protein', 'G', 0.74],
    1004: ['Total lipid (fat)', 'G', 0.28],
    1005: ['Carbohydrate, by difference', 'G', 22.71],
    1008: ['Energy', 'KCAL', 97],
    2000: ['Total Sugars', 'G', 15.8],
    1079: ['Fiber, total dietary', 'G', 1.7],
  };
  return {
    fdcId,
    description,
    foodNutrients: Object.entries(defaults).map(
      ([id, [name, unit, value]]) => ({
        nutrientId: Number(id),
        nutrientName: name,
        unitName: unit,
        value: values[Number(id)] ?? value,
      }),
    ),
  };
}

export const banana = {
  ...makeFood(2709224, 'Banana, raw'),
  portions: [
    { label: '1 banana', grams: 126 },
    { label: '1 cup', grams: 150 },
  ],
};
export const bananaChips = makeFood(2709200, 'Banana chips', {
  1008: 519,
  1004: 33.6,
});

/** The URL a fetch() call was made with, whatever form it was passed in. */
export function requestUrl(input: RequestInfo | URL) {
  return input instanceof Request ? input.url : input.toString();
}

export function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
