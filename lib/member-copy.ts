/**
 * Small text tidying for the member zone. The shop's short descriptions carry
 * "for kids ages 6-14" for search engines; members see it 120 times over, so
 * it is dropped for display here (the product data itself is never changed).
 */
export function memberExcerpt(text: string): string {
  return text.replace(/\s+for kids ages \d+\s*[-\u2013]\s*\d+/gi, '');
}
