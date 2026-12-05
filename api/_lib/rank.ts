// Re-ranks FoodData Central search results so basic foods come first.
//
// FNDDS names foods as "Head, qualifier, qualifier": "Milk, whole",
// "Rice, cooked, NFS", "Fish, salmon, NFS". FoodData Central's own ranking
// often puts dishes first ("milk" -> "Coconut milk", "Crackers, milk"), so we
// score names by how directly they match the query and keep FoodData
// Central's order only as a tie-breaker.

/** Simple singular form, so "tomatoes" matches "Tomato" and "oats" "Oat". */
function singular(word: string) {
  if (word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (word.endsWith('oes')) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map(singular)
    .join(' ');
}

const QUALIFIER_SCORES: [RegExp, number][] = [
  // "NS as to type" and the like: a not-specified, generic variant.
  [/\bNS as to\b/, 5],
  // "Egg, whole, raw", but not "fried, from raw" (cooked starting raw).
  [/(?<!\bfrom )\braw\b/i, 15],
  [/\bplain\b/i, 10],
  [/(?<!pre-)\bcooked\b/i, 8],
  // "Milk, whole", but not "whole grain" or "whole wheat".
  [/\bwhole\b(?! (grain|wheat))/i, 5],
  [/\bboiled\b/i, 5],
  // Variants people rarely mean when they type a plain food name.
  [/\bas (an )?ingredient\b/i, -20],
  [/\bfor use on a sandwich\b/i, -20],
  [/\b(baby|toddler)\b/i, -30],
  [/\bmeatless\b/i, -40],
];

export function scoreDescription(query: string, description: string) {
  const wanted = normalize(query);
  const segments = description.split(',').map((part) => normalize(part));
  const [head, ...rest] = segments;

  let score = 0;
  if (head === wanted) score += 100;
  else if (rest.includes(wanted)) score += 60;
  else if (head.startsWith(`${wanted} `)) score += 40;
  else if (head.includes(wanted)) score += 10;

  // "NFS" (not further specified) marks the generic version: "Milk, NFS" is
  // milk in general, "Orange, canned, NFS" only says which canned orange.
  // (normalize() turns "NFS" into "nf".)
  if (rest.includes('nf')) score += rest.length === 1 ? 25 : 8;

  for (const [pattern, points] of QUALIFIER_SCORES) {
    if (pattern.test(description)) score += points;
  }

  // Prefer simpler foods: every extra qualifier and word costs a little.
  const extraWords = rest.join(' ').split(' ').filter(Boolean).length;
  score -= 2 * rest.length + extraWords;
  return score;
}

/** Sorts by score; FoodData Central's order breaks ties. */
export function rankFoods<T extends { description: string }>(
  query: string,
  foods: T[],
): T[] {
  return foods
    .map((food, index) => ({
      food,
      index,
      score: scoreDescription(query, food.description),
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ food }) => food);
}
