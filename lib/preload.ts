import type { RouteData } from "./types";
import { imgUrl, isImg } from "./img";
import { filled } from "./html";

export type Preload = {
  href: string;
  media?: string;
  imageSrcSet?: string;
  imageSizes?: string;
  fetchPriority?: "high" | "auto";
};

/** Réplica de add_lcp_preload_header() (inc/custom/performance.php). */
export function lcpPreloads(d: RouteData): Preload[] {
  const out: Preload[] = [];
  const t = d.template;
  const acf = d.acf || {};
  const linktree = (d.post?.template || "").includes("linktree");

  // contexto do banner (materprime_banner_context)
  let ctx: string;
  if (d.flags.is_front_page) ctx = "home";
  else if (d.post?.type === "regiao") ctx = "proprio";
  else if (d.flags.is_404 || d.flags.is_search || d.flags.is_home || d.flags.is_archive) ctx = "interno";
  else if (d.post?.type === "post") ctx = "interno";
  else if (d.flags.is_page) {
    const proprios = [
      "page-telemedicina.php", "page-agendar-primeira-consulta.php", "pagina-mater-preserva.php", "page-fertilizando-sonhos.php",
      "page-sitemap.php", "page-imprensa.php", "page-calendario.php", "template-regionais-v2.php",
    ];
    const tpl = d.post?.template || "";
    if (linktree) ctx = "nenhum";
    else if (proprios.includes(tpl)) ctx = "proprio";
    else if (tpl === "page-unidades.php") ctx = "unidades";
    else if (["page-sobre.php", "page-politica-de-privacidade.php", "page-materiais-gratuitos.php"].includes(tpl)) ctx = "interno";
    else ctx = filled(acf.banner_inicial?.imagem_desktop) ? "destaque" : "interno";
  } else ctx = "nenhum";

  // Regionais V2 (mpv2_hero_imgs)
  if (t === "template-regionais-v2.php") {
    const hi = d.blocks?.rv2?.hero?.imgs;
    if (hi) {
      for (const [k, media] of [["mob", "(max-width: 991.98px)"], ["desk", "(min-width: 992px)"]] as const) {
        const im = hi[k];
        if (im?.src) out.push({ href: im.src, media, imageSrcSet: im.srcset || undefined, imageSizes: im.srcset ? im.sizes : undefined, fetchPriority: "high" });
      }
    }
    return out;
  }

  if (ctx === "home") {
    const b = acf.banner_1;
    if (b) {
      if (filled(b.imagem_mobile)) out.push({ href: imgUrl(b.imagem_mobile), media: "(max-width: 768px)", fetchPriority: "high" });
      if (filled(b.imagem)) out.push({ href: imgUrl(b.imagem), media: "(min-width: 768.02px)", fetchPriority: "high" });
    }
    return out;
  }

  const featured = !!d.blocks?.banner_interno?.featured_is_lcp;
  if (featured && d.post?.thumb && isImg(d.post.thumb)) {
    const s = d.post.thumb.sizes?.large || d.post.thumb.sizes?.full;
    if (s) {
      out.push({
        href: s.url,
        imageSrcSet: s.srcset || undefined,
        imageSizes: s.srcset && s.width ? `(max-width: ${s.width}px) 100vw, ${s.width}px` : undefined,
        fetchPriority: "high",
      });
    }
  }

  if (ctx === "interno") {
    const bg = d.blocks?.banner_interno?.bg;
    if (bg) {
      out.push({ href: bg.mobile, media: "(max-width: 767px)", fetchPriority: "high" });
      out.push({
        href: bg.url,
        media: "(min-width: 768px)",
        imageSrcSet: bg.srcset || undefined,
        imageSizes: bg.srcset ? bg.sizes : undefined,
        fetchPriority: featured ? undefined : "high",
      });
    }
    return out;
  }

  if (ctx === "destaque" || ctx === "unidades") {
    const banner = acf[ctx === "destaque" ? "banner_inicial" : "banner_unidades"] || {};
    const desk = filled(banner.imagem_desktop) ? imgUrl(banner.imagem_desktop) : "";
    const mob = filled(banner.imagem_mobile) ? imgUrl(banner.imagem_mobile) : desk;
    if (mob && !featured) out.push({ href: mob, media: "(max-width: 767px)", fetchPriority: "high" });
    if (desk) out.push({ href: desk, media: "(min-width: 767.02px)", fetchPriority: "high" });
  }

  if (d.post?.type === "regiao" && d.post.template !== "template-regionais-v2.php") {
    const desk = imgUrl(acf.hero_bg_desk);
    const mob = imgUrl(acf.hero_bg_mob) || desk;
    if (mob) out.push({ href: mob, media: "(max-width: 767px)", fetchPriority: "high" });
    if (desk) out.push({ href: desk, media: "(min-width: 767.02px)", fetchPriority: "high" });
  }
  return out;
}
