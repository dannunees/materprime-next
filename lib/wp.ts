import "server-only";
import { cache } from "react";
import type { RouteData } from "./types";

const WP_URL = (process.env.WP_URL || "").replace(/\/$/, "");
export const SITE_URL = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://materprime.com.br").replace(/\/$/, "");
/** Tempo máximo (s) que uma página fica em cache antes de ser regenerada em segundo plano. */
export const REVALIDATE_SECONDS = Number(process.env.REVALIDATE_SECONDS || 3600);

if (!WP_URL && process.env.NODE_ENV !== "test") {
  console.warn("[materprime] Variável WP_URL não definida. Configure o endereço do WordPress no .env.local");
}

/**
 * O WordPress fica num subdomínio (ex.: cms.materprime.com.br). Todo link que o CMS devolve
 * é reescrito para o domínio público. /wp-content e /wp-json são repassados ao CMS pelo next.config.
 */
function rewriteUrls(json: string): string {
  if (!WP_URL) return json;
  const variants = new Set<string>();
  const u = new URL(WP_URL);
  for (const proto of ["https:", "http:"]) {
    variants.add(`${proto}//${u.host}`);
  }
  let out = json;
  for (const v of variants) {
    out = out.split(v).join(SITE_URL);
    out = out.split(v.replace(/\//g, "\\/")).join(SITE_URL.replace(/\//g, "\\/"));
  }
  return out;
}

async function wpFetch(endpoint: string, tags: string[] = ["wp"]): Promise<unknown> {
  // User-Agent de navegador: plugins como o Cookie Notice escondem o aviso de cookies para "robôs"
  const headers: Record<string, string> = {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 MaterPrimeNext/1.0",
  };
  if (process.env.WP_API_KEY) headers["X-MPH-Key"] = process.env.WP_API_KEY;
  // POST: o servidor do WordPress (LiteSpeed) guarda respostas GET da REST API mesmo com "no-cache",
  // e entregaria conteúdo antigo. O cache das páginas fica no Next (ISR), limpo pela revalidação.
  const res = await fetch(`${WP_URL}/wp-json${endpoint}`, {
    method: "POST",
    headers,
    next: { revalidate: REVALIDATE_SECONDS, tags },
  });
  if (!res.ok) {
    throw new Error(`[materprime] WordPress respondeu ${res.status} para ${endpoint}`);
  }
  const text = await res.text();
  return JSON.parse(rewriteUrls(text));
}

/** Tag de cache de uma URL (usada pela revalidação seletiva). */
export function pathTag(path: string): string {
  return ("path:" + path).slice(0, 250);
}

export function normalizePath(slug?: string[]): string {
  if (!slug || slug.length === 0) return "/";
  return "/" + slug.map((s) => decodeURIComponent(s)).join("/") + "/";
}

/** Dados completos de uma rota (deduplicado entre generateMetadata e a página). */
export const getRoute = cache(async (path: string, search?: string, paged?: string): Promise<RouteData> => {
  const qs = new URLSearchParams({ path });
  if (search) qs.set("s", search);
  if (paged) qs.set("paged", paged);
  // tag por URL: permite revalidar só a página editada, de forma imediata
  return (await wpFetch(`/materprime/v1/route?${qs.toString()}`, ["wp", pathTag(path)])) as RouteData;
});

export async function getAllPaths(): Promise<{ path: string; type: string; modified: string }[]> {
  try {
    const data = (await wpFetch(`/materprime/v1/paths`)) as { paths: { path: string; type: string; modified: string }[] };
    return data.paths || [];
  } catch (e) {
    console.warn("[materprime] não foi possível listar as URLs do WordPress:", (e as Error).message);
    return [];
  }
}

export { WP_URL };
