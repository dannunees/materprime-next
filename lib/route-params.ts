import { normalizePath } from "./wp";

/**
 * Converte os segmentos da URL no caminho + parâmetros de busca do WordPress.
 * A busca (?s=termo) é reescrita pelo middleware para /_mp-search/<termo>/<página>/,
 * assim a Home continua 100% estática e cada busca vira uma página cacheável.
 */
export function routeFromSlug(slug?: string[]): { path: string; search?: string; paged?: string } {
  if (slug && slug[0] === "_mp-search") {
    const term = decodeURIComponent(slug[1] || "");
    const paged = slug[2] && /^\d+$/.test(slug[2]) ? slug[2] : undefined;
    return { path: "/", search: term, paged };
  }
  return { path: normalizePath(slug) };
}
