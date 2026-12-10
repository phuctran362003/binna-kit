/** Tiny classname merge helper (keeps JSX readable without extra deps). */
export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}
