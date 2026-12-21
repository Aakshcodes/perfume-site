/**
 * Resolves public/ asset paths reliably on both root domains ("/")
 * and GitHub Pages project subpaths ("/perfume-site/").
 */
export function asset(path) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}
