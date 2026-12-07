import "server-only";
import { SITE_URL, WP_URL } from "@/lib/wp";

/**
 * Os plugins do WordPress (Cookie Notice, CleanTalk...) colocam <link rel="stylesheet"> no <head>.
 * Cada um seria uma requisição que bloqueia a primeira pintura da página (e passaria pelo WordPress).
 * Aqui o CSS desses arquivos é buscado no servidor (com cache) e colocado inline em <style>.
 */
const MAX_INLINE = 60 * 1024;

export async function inlinePluginStyles(headHtml: string | undefined): Promise<string> {
  if (!headHtml) return "";
  const links = [...headHtml.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]).filter((tag) => /rel=["']?stylesheet/i.test(tag));
  if (!links.length) return headHtml;

  let out = headHtml;
  await Promise.all(
    links.map(async (tag) => {
      const href = (tag.match(/href=["']([^"']+)["']/i) || [])[1];
      if (!href) return;
      const path = toLocalPath(href);
      if (!path) {
        out = out.replace(tag, nonBlocking(tag));
        return;
      }
      try {
        const res = await fetch(`${WP_URL}${path}`, { next: { revalidate: 86400, tags: ["wp", "wp-assets"] } });
        const css = res.ok ? await res.text() : "";
        if (!css || css.length > MAX_INLINE || /<\/?(html|body)\b/i.test(css)) throw new Error("css inválido");
        const id = (tag.match(/\bid=["']([^"']+)["']/i) || [])[1];
        const media = (tag.match(/\bmedia=["']([^"']+)["']/i) || [])[1];
        const dir = path.replace(/[?#].*$/, "").replace(/[^/]*$/, "");
        out = out.replace(
          tag,
          `<style${id ? ` id="${id}"` : ""}${media && media !== "all" ? ` media="${media}"` : ""}>${absolutizeUrls(css, dir).replace(/<\/style/gi, "<\\/style")}</style>`,
        );
      } catch {
        out = out.replace(tag, nonBlocking(tag));
      }
    }),
  );
  return out;
}

/** "https://site/wp-content/x.css?ver=1" ou "/wp-content/x.css" -> "/wp-content/x.css?ver=1" (só arquivos do próprio site). */
function toLocalPath(href: string): string | null {
  let h = href.replace(/&amp;/g, "&");
  for (const base of [SITE_URL, WP_URL]) {
    if (base && h.startsWith(base)) h = h.slice(base.length);
  }
  if (!h.startsWith("/wp-content/") && !h.startsWith("/wp-includes/")) return null;
  return h;
}

/** url(../img/x.png) relativo ao arquivo CSS -> caminho absoluto no site. */
function absolutizeUrls(css: string, dir: string): string {
  return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (all, q: string, u: string) => {
    if (/^(data:|https?:|\/\/|\/|#)/i.test(u)) return all;
    const parts = (dir + u).split("/");
    const stack: string[] = [];
    for (const p of parts) {
      if (p === "..") stack.pop();
      else if (p !== ".") stack.push(p);
    }
    return `url(${q}${stack.join("/")}${q})`;
  });
}

/** Mantém o arquivo, mas sem bloquear a renderização. */
function nonBlocking(tag: string): string {
  if (/\bmedia=/i.test(tag)) tag = tag.replace(/\bmedia=["'][^"']*["']/i, "");
  return tag.replace(/<link\b/i, `<link media="print" onload="this.media='all'"`);
}
