import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const WP_URL = (process.env.WP_URL || "").replace(/\/$/, "");

/**
 * Roteamento antes da renderização:
 *  1. Busca do WordPress (?s=termo) → página de busca cacheável (/_mp-search/termo/página/)
 *  2. Sitemaps e feeds do Yoast → proxy com as URLs reescritas para o domínio público
 *  3. Arquivos do WordPress (uploads, REST API, envio de formulários do tema, favicon etc.) → repassados ao CMS
 */
export function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  // 1. Busca
  const s = searchParams.get("s");
  if (s !== null && !pathname.startsWith("/wp-")) {
    const m = pathname.match(/^\/page\/(\d+)\/?$/);
    const paged = m ? m[1] : "1";
    const url = req.nextUrl.clone();
    url.pathname = `/_mp-search/${encodeURIComponent(s)}/${paged}/`;
    url.search = "";
    return NextResponse.rewrite(url);
  }

  if (!WP_URL) return NextResponse.next();

  // REST API chamada no formato /?rest_route=/... (ex.: calculadora do período fértil)
  if (searchParams.has("rest_route")) {
    return NextResponse.rewrite(new URL(pathname + req.nextUrl.search, WP_URL));
  }

  // 2. Sitemaps / XSL / feeds
  if (/sitemap[^/]*\.xml$|sitemap\.xsl$|^\/feed\/?$|\/feed\/$/.test(pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = "/api/cms-proxy/";
    url.search = `?path=${encodeURIComponent(pathname + req.nextUrl.search)}`;
    return NextResponse.rewrite(url);
  }

  // 3. Conteúdo servido pelo WordPress
  if (
    pathname.startsWith("/wp-content/") ||
    pathname.startsWith("/wp-includes/") ||
    pathname.startsWith("/wp-json/") ||
    pathname === "/xmlrpc.php" ||
    (/\.[a-z0-9]{2,5}$/i.test(pathname) && !pathname.startsWith("/assets/") && !pathname.startsWith("/_next/") && pathname !== "/manifest.json" && pathname !== "/robots.txt")
  ) {
    return NextResponse.rewrite(new URL(pathname + req.nextUrl.search, WP_URL));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|assets/).*)"],
};
