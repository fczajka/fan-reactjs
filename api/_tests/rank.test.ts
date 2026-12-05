// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { rankFoods, scoreDescription } from '../_lib/rank.ts';
import { GET as search } from '../search.ts';

// Real FNDDS names, in the order FoodData Central returned them (abridged).
const RESULTS: Record<string, string[]> = {
  milk: [
    'Coconut milk',
    'Crackers, milk',
    'Goat milk',
    'Milk, human',
    'Almond milk, NFS',
    'Chocolate milk, NFS',
    'Milk, whole',
    'Milk, NFS',
    'Milk, low fat (1%)',
  ],
  rice: [
    'Dirty rice',
    'Rice dressing',
    'Crackers, rice',
    'Rice paper',
    'Rice cake',
    'Rice, fried, NFS',
    'Rice, white, cooked, glutinous',
    'Rice, cooked, NFS',
  ],
  egg: [
    'Egg, Benedict',
    'Egg, creamed',
    'Egg, deviled',
    'Congee, with egg',
    'Egg burrito',
    'Egg, whole, raw',
    'Egg foo yung, NFS',
  ],
  salmon: ['Salmon salad', 'Salmon cake sandwich', 'Fish, salmon, NFS'],
  tomatoes: [
    'Tomatoes as ingredient in omelet',
    'Tomatoes, for use on a sandwich',
    'Tomatoes, scalloped',
    'Tomatoes, raw',
    'Tomatoes, cooked, as ingredient',
  ],
  banana: [
    'Banana, baked',
    'Banana, raw',
    'Banana chips',
    'Baby Toddler bananas, Stage 1',
  ],
  cheese: [
    'Cheese, processed cheese food',
    'Cheese spread, cream cheese',
    'Cheese, Brie',
    'Cheese, NFS',
  ],
  'peanut butter': [
    'Peanut butter and jelly sandwich, NFS',
    'Peanut butter, reduced fat',
    'Peanut butter',
    'Peanuts, NFS',
  ],
};

function ranked(query: string) {
  return rankFoods(
    query,
    RESULTS[query].map((description) => ({ description })),
  ).map((food) => food.description);
}

describe('rankFoods', () => {
  it.each([
    ['milk', 'Milk, NFS'],
    ['rice', 'Rice, cooked, NFS'],
    ['egg', 'Egg, whole, raw'],
    ['salmon', 'Fish, salmon, NFS'],
    ['tomatoes', 'Tomatoes, raw'],
    ['banana', 'Banana, raw'],
    ['cheese', 'Cheese, NFS'],
    ['peanut butter', 'Peanut butter'],
  ])('puts the basic food first for %j', (query, expected) => {
    expect(ranked(query)[0]).toBe(expected);
  });

  it('keeps plain variants ahead of dishes that mention the food', () => {
    const milk = ranked('milk');
    expect(milk.indexOf('Milk, whole')).toBeLessThan(
      milk.indexOf('Coconut milk'),
    );
    expect(milk.indexOf('Milk, low fat (1%)')).toBeLessThan(
      milk.indexOf('Crackers, milk'),
    );
  });

  it('ranks ingredient-only and baby food variants last', () => {
    expect(ranked('tomatoes').slice(0, 2)).toEqual([
      'Tomatoes, raw',
      'Tomatoes, scalloped',
    ]);
    expect(ranked('tomatoes').at(-1)).toBe('Tomatoes as ingredient in omelet');
    expect(ranked('banana').at(-1)).toBe('Baby Toddler bananas, Stage 1');
  });

  it("keeps FoodData Central's order for equal scores", () => {
    const foods = [{ description: 'Kiwi, raw' }, { description: 'Kiwi, raw' }];
    expect(rankFoods('kiwi', foods)).toEqual(foods);
    expect(rankFoods('kiwi', foods)[0]).toBe(foods[0]);
  });

  it('does not count "pre-cooked" as plain cooked', () => {
    expect(
      scoreDescription('chicken breast', 'Chicken breast, from pre-cooked'),
    ).toBeLessThan(
      scoreDescription('chicken breast', 'Chicken breast, cooked'),
    );
  });

  it('does not treat "from raw" (cooked from raw) as a raw food', () => {
    expect(
      scoreDescription(
        'chicken breast',
        'Chicken breast, fried, coated, skin / coating eaten, from raw',
      ),
    ).toBeLessThan(
      scoreDescription(
        'chicken breast',
        'Chicken breast, rotisserie, skin not eaten',
      ),
    );
  });

  it('matches singular and plural forms', () => {
    expect(scoreDescription('tomatoes', 'Tomato, raw')).toBe(
      scoreDescription('tomato', 'Tomatoes, raw'),
    );
  });
});

describe('GET /api/search ranking', () => {
  it('returns the 10 best of the candidates, best first', async () => {
    vi.stubEnv('FDC_API_KEY', 'test-key');
    const candidates = [
      ...Array.from({ length: 30 }, (_, i) => `Milk dessert ${i}`),
      'Milk, NFS',
    ].map((description, i) => ({
      fdcId: i,
      description,
      foodNutrients: [],
    }));
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>(() =>
        Promise.resolve(new Response(JSON.stringify({ foods: candidates }))),
      ),
    );

    const response = await search(
      new Request('https://example.test/api/search?query=milk'),
    );
    const { foods } = (await response.json()) as {
      foods: { description: string }[];
    };

    expect(foods).toHaveLength(10);
    expect(foods[0].description).toBe('Milk, NFS');
  });
});
