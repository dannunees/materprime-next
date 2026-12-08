import { SITE_URL, WP_URL } from "./wp";

/**
 * Imagens principais da página (LCP): as que têm fetchpriority="high" e os <link rel="preload" as="image">.
 * Elas passam pelo otimizador de imagens da Vercel (/_next/image): redimensionadas para a largura exata
 * da tela e entregues em AVIF/WebP. As fotos originais do WordPress chegam a ter 70–90 KB; otimizadas
 * ficam com uma fração disso, o que reduz o LCP no celular. As demais imagens continuam como estão.
 *
 * As larguras precisam estar em images.deviceSizes / images.imageSizes do next.config.ts.
 */
export const OPT_WIDTHS = [384, 480, 640, 750, 828, 1080, 1200, 1440, 1920, 2560];
const QUALITY = 75;

const UPLOADS = /^(?:https?:\/\/[^/]+)?(\/wp-content\/uploads\/[^\s"'?#]+\.(?:jpe?g|png|webp))$/i;

function sourcePath(u: string): string | null {
  let url = u.trim().replace(/&amp;/g, "&");
  if (SITE_URL && url.startsWith(SITE_URL)) url = url.slice(SITE_URL.length);
  if (WP_URL && url.startsWith(WP_URL)) url = url.slice(WP_URL.length);
  const m = url.match(UPLOADS);
  return m ? m[1] : null;
}

function optUrl(path: string, w: number): string {
  return `/_next/image?url=${encodeURIComponent(WP_URL + path)}&w=${w}&q=${QUALITY}`;
}

/** Converte "a.webp 600w, b.webp 1200w" (ou só um src) em srcset otimizado, a partir da maior versão. */
type Opt = { srcset: string; src: string; paths: string[] };
function optimizeSrcset(srcset: string | undefined, src: string | undefined, maxW: number | undefined): Opt | null {
  const cands: { path: string; w: number }[] = [];
  for (const part of (srcset || "").split(",")) {
    const [u, d] = part.trim().split(/\s+/);
    if (!u) continue;
    const p = sourcePath(u);
    if (!p) return null; // srcset com algo fora de /uploads: deixa como está
    cands.push({ path: p, w: d && d.endsWith("w") ? parseInt(d, 10) : 0 });
  }
  if (!cands.length && src) {
    const p = sourcePath(src);
    if (!p) return null;
    cands.push({ path: p, w: maxW || 0 });
  }
  if (!cands.length) return null;
  const biggest = cands.reduce((a, b) => (b.w > a.w ? b : a));
  const limit = biggest.w || maxW || 1920;
  const widths = OPT_WIDTHS.filter((w) => w <= limit);
  if (!widths.length || widths[widths.length - 1] < limit) {
    const up = OPT_WIDTHS.find((w) => w >= limit);
    if (up) widths.push(up);
  }
  const fallbackW = widths.find((w) => w >= Math.min(limit, 828)) || widths[widths.length - 1];
  const paths = cands.map((c) => c.path);
  const sp = src ? sourcePath(src) : null;
  if (sp) paths.push(sp);
  return {
    srcset: widths.map((w) => `${optUrl(biggest.path, w)} ${w}w`).join(", "),
    src: optUrl(biggest.path, fallbackW),
    paths,
  };
}

function getAttr(tag: string, name: string): string | undefined {
  const m = tag.match(new RegExp(`\\s${name}=(["'])([\\s\\S]*?)\\1`, "i"));
  return m ? m[2] : undefined;
}

function setAttr(tag: string, name: string, value: string): string {
  const re = new RegExp(`(\\s${name}=)(["'])[\\s\\S]*?\\2`, "i");
  if (re.test(tag)) return tag.replace(re, (_m, p1) => `${p1}"${value}"`);
  return tag.replace(/\s*\/?>$/, (end) => ` ${name}="${value}"${end}`);
}

type Done = Map<string, { srcset: string; src: string; sizes: string }>;

function remember(done: Done, r: Opt, sizes: string) {
  for (const p of r.paths) if (!done.has(p)) done.set(p, { srcset: r.srcset, src: r.src, sizes });
}

function optimizeImgTag(tag: string, done: Done): string {
  const width = parseInt(getAttr(tag, "width") || "0", 10) || undefined;
  const r = optimizeSrcset(getAttr(tag, "srcset"), getAttr(tag, "src"), width);
  if (!r) return tag;
  let t = setAttr(tag, "src", r.src);
  t = setAttr(t, "srcset", r.srcset);
  if (!getAttr(t, "sizes")) t = setAttr(t, "sizes", width ? `(max-width: ${width}px) 100vw, ${width}px` : "100vw");
  remember(done, r, getAttr(t, "sizes") || "100vw");
  return t;
}

function optimizeSourceTag(tag: string, done: Done): string {
  const ss = getAttr(tag, "srcset");
  if (!ss) return tag;
  const r = optimizeSrcset(ss, undefined, parseInt(getAttr(tag, "width") || "0", 10) || undefined);
  if (!r) return tag;
  let t = setAttr(tag, "srcset", r.srcset);
  if (!getAttr(t, "sizes")) t = setAttr(t, "sizes", "100vw");
  t = t.replace(/\stype=(["'])image\/[a-z]+\1/i, ""); // o otimizador escolhe o formato
  remember(done, r, getAttr(t, "sizes") || "100vw");
  return t;
}

/** O preload precisa pedir exatamente a mesma URL que o <img>/<source>, senão a imagem baixa duas vezes. */
function optimizePreload(tag: string, done: Done): string {
  const href = getAttr(tag, "href");
  const keys = [href, ...(getAttr(tag, "imagesrcset") || "").split(",").map((p) => p.trim().split(/\s+/)[0])]
    .filter(Boolean)
    .map((u) => sourcePath(u as string))
    .filter(Boolean) as string[];
  const hit = keys.map((k) => done.get(k)).find(Boolean);
  if (!hit) return tag;
  let t = setAttr(tag, "href", hit.src);
  t = setAttr(t, "imagesrcset", hit.srcset);
  t = setAttr(t, "imagesizes", hit.sizes);
  return t;
}

export function optimizeLcpImages(doc: string): string {
  if (!WP_URL) return doc;
  const done: Done = new Map();
  const head = doc.indexOf("</head>");
  if (head < 0) return doc;
  let body = doc.slice(head);
  // <picture> cujo <img> é o LCP: troca também os <source>
  body = body.replace(/<picture\b[\s\S]*?<\/picture>/gi, (pic) => {
    if (!/fetchpriority=["']high["']/i.test(pic)) return pic;
    return pic.replace(/<source\b[^>]*>/gi, (t) => optimizeSourceTag(t, done)).replace(/<img\b[^>]*>/gi, (t) => optimizeImgTag(t, done));
  });
  body = body.replace(/<img\b[^>]*fetchpriority=["']high["'][^>]*>/gi, (tag) => (tag.includes("/_next/image") ? tag : optimizeImgTag(tag, done)));
  const headPart = doc
    .slice(0, head)
    .replace(/<link\b[^>]*rel=["']preload["'][^>]*as=["']image["'][^>]*>/gi, (t) => optimizePreload(t, done));
  return headPart + body;
}
