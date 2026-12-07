import { NextRequest } from "next/server";
import { SITE_URL, WP_URL } from "@/lib/wp";

export const revalidate = 3600;

/** Sitemaps/feeds do WordPress com os links trocados para o domínio público. */
export async function GET(req: NextRequest) {
  const path = req.nextUrl.searchParams.get("path") || "/sitemap_index.xml";
  if (!path.startsWith("/")) return new Response("Bad request", { status: 400 });
  const res = await fetch(WP_URL + path, { next: { revalidate: 3600, tags: ["wp"] } });
  const body = (await res.text()).split(WP_URL).join(SITE_URL).split(WP_URL.replace("https://", "http://")).join(SITE_URL);
  return new Response(body, {
    status: res.status,
    headers: {
      "Content-Type": res.headers.get("content-type") || "application/xml; charset=UTF-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      "X-Robots-Tag": "noindex, follow",
    },
  });
}
