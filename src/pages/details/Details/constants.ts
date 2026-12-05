export const addToCalculatorText = 'Add to calculator';

export const goBackText = 'Back to search';

export const nameText = 'Nutrient';

export const amountText = (grams: number) =>
  `In ${Number.isInteger(grams) ? grams : grams.toFixed(1)} g`;

export const unitText = 'Unit';
