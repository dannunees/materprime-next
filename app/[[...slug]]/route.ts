import { getRoute, getAllPaths, SITE_URL } from "@/lib/wp";
import { routeFromSlug } from "@/lib/route-params";
import { renderDocument } from "@/lib/document";
import { inlinePluginStyles } from "@/lib/plugin-css";

/**
 * Todas as páginas do site.
 * O HTML é gerado no servidor a partir dos dados do WordPress e guardado em cache (ISR):
 * o visitante recebe a página pronta do cache/CDN, sem consultar o WordPress.
 * Quando algo é salvo no painel, o plugin chama /api/revalidate e as páginas são regeneradas.
 */
export const dynamic = "force-static";
export const dynamicParams = true;
export const revalidate = 3600;

export async function generateStaticParams() {
  // Padrão: só a Home no build; as demais páginas são geradas na primeira visita e ficam em cache.
  // PREBUILD=all gera todas as URLs do WordPress já no build.
  if (process.env.PREBUILD !== "all") return [{ slug: [] }];
  const paths = await getAllPaths();
  return [{ slug: [] }, ...paths.filter((p) => p.path !== "/").map((p) => ({ slug: p.path.split("/").filter(Boolean) }))];
}

const HTML_HEADERS = { "Content-Type": "text/html; charset=utf-8" };

export async function GET(_req: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  const r = routeFromSlug(slug);

  let data;
  try {
    data = await getRoute(r.path, r.search, r.paged);
  } catch (e) {
    console.error("[materprime] erro ao buscar", r.path, e);
    return new Response("<!DOCTYPE html><html lang=\"pt-BR\"><body><h1>Site temporariamente indisponível</h1></body></html>", {
      status: 503,
      headers: { ...HTML_HEADERS, "Retry-After": "60", "Cache-Control": "no-store" },
    });
  }

  // CSS dos plugins (Cookie Notice, CleanTalk) inline: nenhum arquivo bloqueando a primeira pintura
  if (data.plugin_head) data = { ...data, plugin_head: await inlinePluginStyles(data.plugin_head) };

  if (data.status === 301 && data.redirect) {
    const to = data.redirect.startsWith(SITE_URL) ? data.redirect.slice(SITE_URL.length) || "/" : data.redirect;
    return new Response(null, { status: 301, headers: { Location: to } });
  }

  if (data.status === 404) {
    return new Response(renderDocument({ ...data, template: "404.php" }), { status: 404, headers: HTML_HEADERS });
  }

  return new Response(renderDocument(data), { status: 200, headers: HTML_HEADERS });
}
