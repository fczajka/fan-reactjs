/**
 * Makes FoodData Central (FNDDS) names readable. FNDDS uses "NFS" for
 * "not further specified" and "NS as to …" for "not specified as to …":
 *
 * - "Yogurt, NFS" -> "Yogurt (unspecified)"
 * - "Yogurt, NS as to type of milk, plain" -> "Yogurt, any type of milk, plain"
 * - "Coffee, NS as to brewed or instant" -> "Coffee, brewed or instant"
 */
export function displayFoodName(description: string) {
  return description
    .replace(/,\s*NFS\b/g, ' (unspecified)')
    .replace(/\bNFS\b/g, 'unspecified')
    .replace(/\bNS as to ([^,]+)/g, (_, what: string) =>
      what.includes(' or ') ? what : `any ${what}`,
    );
}
