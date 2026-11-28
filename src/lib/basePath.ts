/**
 * Adds the base path (used for GitHub Pages project sites) to a URL for fetch().
 * Next.js <Link> adds it by itself, but fetch() does not.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function withBase(path: string): string {
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}
