import { attrs, esc, html, raw, Raw } from "./html";

/** Formato de imagem normalizado pelo plugin materprime-headless. */
export type WPImageSize = { url: string; width: number; height: number; srcset?: string };
export type WPImage = {
  __img: true;
  ID: number;
  url: string;
  alt: string;
  title?: string;
  width: number;
  height: number;
  sizes: Record<string, WPImageSize>;
};

export function isImg(v: unknown): v is WPImage {
  return !!v && typeof v === "object" && (v as WPImage).__img === true;
}

/** URL de qualquer valor de imagem (objeto normalizado, array do Redux, ID não resolvido ou string). */
export function imgUrl(v: unknown, size = "full"): string {
  if (!v) return "";
  if (isImg(v)) return v.sizes?.[size]?.url || v.url || "";
  if (typeof v === "string") return v;
  if (typeof v === "object" && "url" in (v as object)) return String((v as { url: string }).url || "");
  return "";
}

function pickSize(img: WPImage, size: string): WPImageSize {
  return img.sizes?.[size] || img.sizes?.full || { url: img.url, width: img.width, height: img.height };
}

type Attrs = Record<string, string | number | boolean | null | undefined>;

/**
 * Réplica do wp_get_attachment_image() + filtro custom_image_alt_fallback do tema
 * (o alt sempre vem da mídia ou, se vazio, do título do post corrente).
 */
export function wpImage(img: WPImage, size = "full", extra: Attrs = {}, ctxTitle = ""): Raw {
  const s = pickSize(img, size);
  const base: Attrs = {
    width: s.width || undefined,
    height: s.height || undefined,
    src: s.url,
    class: `attachment-${size} size-${size}`,
    alt: "",
  };
  const merged: Attrs = { ...base, ...extra };
  if (!("decoding" in extra)) merged.decoding = "async";
  if (!("loading" in extra)) merged.loading = "lazy";
  if (s.srcset && !("srcset" in extra)) merged.srcset = s.srcset;
  if (s.srcset && !("sizes" in extra) && s.width) {
    merged.sizes = `${merged.loading === "lazy" ? "auto, " : ""}(max-width: ${s.width}px) 100vw, ${s.width}px`;
  }
  // filtro do tema: alt = alt da mídia || título do post atual
  merged.alt = img.alt ? img.alt : ctxTitle;
  // ordem de atributos parecida com a do WP
  const { width, height, ...rest } = merged;
  return html`<img${attrs({ width, height, ...rest })} />`;
}

/** Réplica de materprime_img_tag(). */
export function imgTag(v: unknown, size = "large", extra: Attrs = {}, ctxTitle = ""): Raw {
  if (isImg(v)) return wpImage(v, size, extra, ctxTitle);
  const url = imgUrl(v);
  if (!url) return raw("");
  let dims = "";
  if (v && typeof v === "object") {
    const o = v as { width?: number; height?: number };
    if (o.width && o.height) dims = ` width="${o.width}" height="${o.height}"`;
  }
  return raw(`<img src="${esc(url)}"${dims}${attrs(extra).value}>`);
}

/** Réplica de materprime_logo_img(). */
export function logoImg(logo: WPImage | null | undefined, maxH: number, extra: Attrs = {}, siteName = "Mater Prime"): Raw {
  if (!logo || !isImg(logo)) return raw("");
  const w0 = logo.width || 500;
  const h0 = logo.height || 136;
  const w = Math.round((maxH * w0) / h0);
  return wpImage(
    logo,
    "full",
    {
      class: "img-fluid",
      width: w,
      height: maxH,
      style: `max-height: ${maxH}px; width: auto;`,
      sizes: `${w}px`,
      "data-no-lazy": "1",
      loading: "eager",
      decoding: "async",
      alt: siteName,
      ...extra,
    },
    siteName
  );
}

/** Equivalente a materprime_hero_img_attrs() */
export const HERO_ATTRS = raw('data-no-lazy="1" loading="eager" fetchpriority="high"');

/** width/height de uma imagem do WordPress (para <source> de <picture> com proporção diferente no celular). */
export function dimsAttr(v: unknown): Raw {
  if (isImg(v) && v.width && v.height) return raw(` width="${v.width}" height="${v.height}"`);
  if (v && typeof v === "object") {
    const o = v as { width?: number; height?: number };
    if (o.width && o.height) return raw(` width="${o.width}" height="${o.height}"`);
  }
  return raw("");
}
