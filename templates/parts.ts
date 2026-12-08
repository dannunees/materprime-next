import { html, raw, Raw, esc, filled, stripTags, nl2br } from "@/lib/html";
import { dimsAttr, imgTag, imgUrl, isImg, HERO_ATTRS } from "@/lib/img";
import type { Dict, PostSummary } from "@/lib/types";
import { Ctx, ARROW_NE, WA_ICON_24, CHEVRON_LEFT, CHEVRON_RIGHT, socialIcons, breadcrumb } from "./shared";

/* =========================================================
   componentes/avaliacoes.php
   ========================================================= */
export function avaliacoes(ctx: Ctx, b: Dict): Raw {
  const reviews: Dict[] = b?.reviews || [];
  const dep = b?.depoimentos || {};
  return html`
${imgTag(b?.bg || "https://materprime.com.br/wp-content/uploads/2026/08/bg-avaliacoes.webp", "full", { alt: "", class: "bg-avaliacoes-icon", loading: "lazy", decoding: "async", "aria-hidden": "true", sizes: "(max-width: 768px) 200px, 320px" }, "")}
<div class="container-lg position-relative z-1 text-center js-slider-wrapper">
    ${filled(dep.titulo) ? html`<h2 class="titulo-depoimentos">${raw(dep.titulo)}</h2>` : ""}
    ${
      reviews.length
        ? html`
        <div class="d-flex align-items-center justify-content-between mb-4">
            <button class="nav-btn-custom prev-btn js-btn-prev btn-overlay-trat-left d-none d-xl-flex" aria-label="Anterior">
                ${CHEVRON_LEFT(35)}
            </button>
            <div class="d-flex flex-nowrap overflow-auto py-4 js-slider-track gap-4 px-2 w-100 align-items-center" style="scroll-behavior: smooth; scrollbar-width: none; scroll-snap-type: x mandatory;">
                ${reviews.map(
                  (rev) => html`
                    <div class="item-slider flex-shrink-0 text-start js-depoimento-item" style="width: 380px; max-width: 85vw; scroll-snap-align: center;">
                        <div class="card-depoimento h-100">
                            <div class="d-flex justify-content-between align-items-center mb-1">
                                <h3 class="nome-paciente m-0">${rev.author_name}</h3>
                                <div class="stars d-flex gap-1">
                                    ${Array.from({ length: Number(rev.rating) || 0 }, () => raw('<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="#Facc15"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>'))}
                                </div>
                            </div>
                            <span class="data-depoimento d-block mb-3">${rev.date}</span>
                            <div class="texto-wrapper">
                                <div class="texto-depoimento clamped-text">
                                    <p>${rev.text}</p>
                                </div>
                                <button class="btn-leia-mais" onclick="toggleLeiaMais(this)" aria-label="Expandir depoimento">Leia mais</button>
                            </div>
                        </div>
                    </div>`
                )}
            </div>
            <button class="nav-btn-custom next-btn js-btn-next btn-overlay-trat-right d-none d-xl-flex" aria-label="Próximo">
                ${CHEVRON_RIGHT(35)}
            </button>
        </div>
        <div class="d-flex align-items-center justify-content-center gap-4 mt-2 mb-4 position-relative mx-auto px-4">
            <div class="depoimentos-pagination d-flex gap-2 me-auto me-xl-0"></div>
            <div class="d-flex d-xl-none">
                <button class="nav-btn-custom prev-btn js-btn-prev position-static" aria-label="Anterior">
                    ${CHEVRON_LEFT(30)}
                </button>
                <button class="nav-btn-custom next-btn js-btn-next position-static" aria-label="Próximo">
                    ${CHEVRON_RIGHT(30)}
                </button>
            </div>
        </div>`
        : ""
    }
    ${
      ctx.flags.is_front_page
        ? html`<a href="${ctx.home("/agendar-primeira-consulta/")}" class="btn-agendar-header position-relative z-2 d-inline-flex">
            Dê o primeiro passo rumo ao seu sonho
            ${ARROW_NE}
        </a>`
        : ""
    }
</div>`;
}

/* =========================================================
   componentes/galeria.php
   ========================================================= */
export function galeria(_ctx: Ctx, b: Dict): Raw {
  const c = b?.clinica || {};
  const imgs: Raw[] = [];
  for (let i = 1; i <= 21; i++) {
    if (filled(c[`imagem_${i}`])) {
      imgs.push(html`
                            <div class="item-slider-clinica flex-shrink-0" style="scroll-snap-align: start;">
                                ${imgTag(c[`imagem_${i}`], "medium_large", { alt: "Instalações da Clínica Mater Prime", class: "img-fluid w-100 object-fit-cover", loading: "lazy", decoding: "async", sizes: "(max-width: 767px) 85vw, 400px" }, "Instalações da Clínica Mater Prime")}
                            </div>`);
    }
  }
  return html`<div class="col-12 col-lg-6 position-relative js-slider-wrapper order-1 order-md-2">
                <div class="slider-bleed-right position-relative">
                    <div class="d-flex flex-nowrap overflow-auto js-slider-track gap-3" style="scroll-behavior: smooth; scrollbar-width: none; scroll-snap-type: x mandatory;">
                        ${imgs}
                    </div>
                </div>
<div class="d-flex flex-column flex-md-row justify-content-between align-items-center mt-4 mb-2 pe-lg-4 gap-3">
    <div class="unidades-pagination d-flex flex-wrap justify-content-center gap-2"></div>
    <div class="d-flex gap-3 flex-shrink-0">
        <button class="nav-btn-custom prev-btn js-btn-prev position-static" aria-label="Anterior">
            ${CHEVRON_LEFT(35)}
        </button>
        <button class="nav-btn-custom next-btn js-btn-next position-static" aria-label="Próximo">
            ${CHEVRON_RIGHT(35)}
        </button>
    </div>
</div>
            </div>`;
}

/* =========================================================
   componentes/cta-home.php / cta-2-home.php / cta-3.php
   ========================================================= */
function ctaBox(opts: { id: string; sectionClass?: string; img: unknown; imgMob: unknown; mobDims?: boolean; alt: string; titulo: unknown; link: unknown; tituloLink: unknown }): Raw {
  return html`
<section id="${opts.id}"${opts.sectionClass ? raw(` class="${opts.sectionClass}"`) : ""}>
    <div class="container-lg">
        <div class="cta-wrapper position-relative overflow-hidden shadow-sm">
            <picture class="position-absolute w-100 h-100 top-0 start-0 z-0">
                ${filled(opts.imgMob) ? html`<source media="(max-width: 768px)" srcset="${imgUrl(opts.imgMob)}"${opts.mobDims ? raw(' width="768" height="400"') : ""}>` : ""}
                ${filled(opts.img) ? imgTag(opts.img, "full", { class: "cta-bg-img w-100 h-100 object-fit-cover", alt: opts.alt, loading: "lazy", decoding: "async", sizes: "100vw" }, opts.alt) : ""}
            </picture>
            <div class="cta-content position-relative z-1 d-flex flex-column justify-content-center ms-md-5 h-100 px-4 px-md-5 py-5 text-center text-md-start">
                <div class="row">
                    <div class="col-12 col-md-7 col-lg-5">
                        <h2 class="text-white mb-4 cta-title">
                            ${raw(opts.titulo)}
                        </h2>
                        ${
                          filled(opts.link) && filled(opts.tituloLink)
                            ? html`<a href="${opts.link}" class="btn-agendar-header d-inline-flex mt-2">
                                ${opts.tituloLink}
                                ${ARROW_NE}
                            </a>`
                            : ""
                        }
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>`;
}

export function ctaHome(_ctx: Ctx, b: Dict): Raw {
  const cta = b?.cta;
  if (!filled(cta)) return html`<section id="cta-home"><div class="container-lg"></div></section>`;
  return ctaBox({ id: "cta-home", img: cta.imagem, imgMob: cta.imagem_mobile, mobDims: true, alt: "Agende sua consulta", titulo: cta.titulo, link: cta.link, tituloLink: cta.titulo_link });
}

export function cta2(_ctx: Ctx, b: Dict): Raw {
  const h = b?.home;
  const l = b?.local || {};
  if (!filled(h)) return html`<section id="cta-home-2" class="py-5 mb-md-4"><div class="container-lg"></div></section>`;
  return ctaBox({
    id: "cta-home-2",
    sectionClass: "py-5 mb-md-4",
    img: h.imagem,
    imgMob: h.imagem_mobile,
    alt: "Bebê na incubadora",
    titulo: filled(l.titulo) ? l.titulo : h.titulo,
    tituloLink: filled(l.titulo_link) ? l.titulo_link : h.titulo_link,
    link: filled(l.link) ? l.link : h.link,
  });
}

export function cta3(ctx: Ctx): Raw {
  const a = ctx.acf || {};
  return ctaBox({
    id: "cta-intermediario",
    sectionClass: "py-5",
    img: a.sobre_cta_imagem_fundo,
    imgMob: a.imagem_de_fundo_mobile,
    mobDims: true,
    alt: "Bebê na incubadora",
    titulo: a.sobre_cta_titulo || "Agende sua consulta",
    link: a.sobre_cta_link_botao || "#",
    tituloLink: a.sobre_cta_texto_botao || "Clique Aqui",
  });
}

/* =========================================================
   componentes/equipe.php
   ========================================================= */
export function equipe(_ctx: Ctx, b: Dict): Raw {
  const esp = b?.esp_home;
  const medicos: Dict[] = b?.medicos || [];
  const cats: string[] = b?.categorias || [];
  return html`
<section id="especialistas-home" class="pt-5">
    <div class="container-lg">
        ${
          filled(esp)
            ? html`<div class="text-center mb-5 px-md-5">
                <h2 class="titulo-secao-esp mb-3">${raw(esp.titulo)}</h2>
                <p class="texto-secao-esp">${raw(esp.titulo_link)}</p>
            </div>`
            : ""
        }
        ${
          cats.length
            ? html`<div class="filtros-especialistas js-filtros-esp d-md-flex d-grid gap-md-5 justify-content-center" style="scrollbar-width: none;">
                ${cats.map((cat, i) => html`<button class="btn-filtro-esp flex-shrink-0 ${i === 0 ? "active" : ""}" data-filter="${cat}">
                        ${cat}
                    </button>`)}
            </div>`
            : ""
        }
        <div class="position-relative" id="wrapper-especialistas">
            <div id="track-especialistas" class="d-flex flex-nowrap overflow-auto py-3 gap-3 px-md-2" style="scroll-behavior: smooth; scrollbar-width: none;">
                ${medicos.map((doc) => especialistaCard(doc, { jamilly: true, alwaysAgende: false }))}
            </div>
            <button class="action-prev-esp position-absolute top-50 start-0 translate-middle-y btn p-0 border-0 bg-transparent d-none d-md-block nav-btn-custom prev-btn" aria-label="Anterior" style="z-index: 10; margin-left: -50px;">
                ${CHEVRON_LEFT(35)}
            </button>
            <button class="action-next-esp position-absolute top-50 end-0 translate-middle-y btn p-0 border-0 bg-transparent d-none d-md-block nav-btn-custom next-btn" aria-label="Próximo" style="z-index: 10; margin-right: -50px;">
                ${CHEVRON_RIGHT(35)}
            </button>
            <div class="d-flex justify-content-end align-items-center mt-3 px-2 d-md-none">
                <div class="d-flex gap-3">
                    <button class="action-prev-esp nav-btn-custom prev-btn position-static p-0 border-0 bg-transparent" aria-label="Anterior">
                        ${CHEVRON_LEFT(30)}
                    </button>
                    <button class="action-next-esp nav-btn-custom next-btn position-static p-0 border-0 bg-transparent" aria-label="Próximo">
                        ${CHEVRON_RIGHT(30)}
                    </button>
                </div>
            </div>
        </div>
    </div>
</section>`;
}


/** Card de especialista (componentes/equipe.php e equipe-unidades.php) */
export function especialistaCard(doc: Dict, o: { jamilly: boolean; alwaysAgende: boolean }): Raw {
  const map: Record<string, string> = { sao_paulo: "São Paulo", moema: "Moema", paulista: "Paulista", nordeste: "Natal/RN", padrao: "Mater Prime" };

                  const nome = String(doc.titulo_especialista || "");
                  const partes = nome.split(" ");
                  const nomeCurto = partes[0] ? partes[0] + (partes[1] !== undefined ? " " + partes[1] : "") : "o(a) Especialista";
                  let tituloCurto: string;
                  if (o.jamilly && nome.toLowerCase().includes("jamilly")) tituloCurto = "Dra. Jamilly Dantas";
                  else {
                    const p = [...partes];
                    if (p.length > 3) p.pop();
                    tituloCurto = p.join(" ");
                  }
                  let unidades = Array.isArray(doc.unidade_atuacao) ? doc.unidade_atuacao.join(", ") : "";
                  for (const [k, v] of Object.entries(map)) unidades = unidades.split(k).join(v);
                  return html`
                    <div class="item-slider flex-shrink-0 card-esp-filtro card-esp-responsivo" data-category="${String(doc.categoria_filtro || "").trim()}">
                        <div class="card-especialista-home position-relative overflow-hidden">
                            ${filled(doc.imagem) ? imgTag(doc.imagem, "medium_large", { alt: nome, class: "w-100 h-100 object-fit-cover position-absolute top-0 start-0 z-0", loading: "lazy", decoding: "async", sizes: "(max-width: 767px) 80vw, 300px" }, nome) : ""}
                            <div class="card-esp-overlay position-absolute bottom-0 start-0 w-100 z-1 p-3 d-flex flex-column justify-content-end">
                                <h3 class="text-white mb-1" style="font-size: 1.25rem; font-weight: 700;">${tituloCurto}</h3>
                                <p class="text-white mb-2" style="font-size: 0.85rem; font-weight: 600;">${doc.subtitulo_especialista}</p>
                                <p class="text-white mb-3" style="font-size: 0.75rem; line-height: 1.3; opacity: 0.85;">
                                    ${unidades ? raw(`Unidade ${unidades}<br>`) : ""}
                                    ${filled(doc.crm) ? doc.crm : ""}
                                </p>
                                <div class="d-grid gap-2">
                                    ${
                                      o.alwaysAgende || doc.categoria_filtro === "Especialistas em reprodução humana"
                                        ? html`<a href="#" data-bs-toggle="modal" data-bs-target="#modal_whatsapp" class="btn-esp-solid flex-fill">
                                        Agende com ${nomeCurto}
                                        ${WA_ICON_24}
                                    </a>`
                                        : ""
                                    }
                                    ${
                                      filled(doc.link)
                                        ? html`<a href="${doc.link}" class="btn-esp-outline flex-fill">
                                            Conheça ${nomeCurto}
                                             ${ARROW_NE}
                                        </a>`
                                        : ""
                                    }
                                </div>
                            </div>
                        </div>
                    </div>`;
}

/* =========================================================
   componentes/programas.php
   ========================================================= */
export function programas(_ctx: Ctx, b: Dict): Raw {
  const progs: Dict[] = b?.programas || [];
  if (!progs.length) return raw("");
  return html`
<section class="programas-mater-section js-programas-wrapper pt-5">
    <div class="container-lg">
        <h2 class="titulo-programas text-center mb-4 mb-md-5">
            ${b.titulo}
        </h2>
        <ul class="nav nav-pills d-none d-md-flex justify-content-center gap-3 mb-4 border-0" id="programasTab" role="tablist">
            ${progs.map((p, i) => html`
                <li class="nav-item" role="presentation">
                    <button class="nav-link btn-prog-tab ${i === 0 ? "active" : ""}"
                            id="${p.id}-tab"
                            data-bs-toggle="pill"
                            data-bs-target="#${p.id}"
                            type="button"
                            role="tab"
                            aria-controls="${p.id}"
                            aria-selected="${i === 0 ? "true" : "false"}">
                        ${p.titulo}
                    </button>
                </li>`)}
        </ul>
        <div class="d-flex d-md-none justify-content-between align-items-center mb-4 px-2">
            <button class="btn-nav-mobile prev js-prog-mobile-prev" aria-label="Programa Anterior">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6a446e" stroke-width="2.5"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
            <div class="btn-prog-tab active text-center px-4 py-2 rounded-pill fw-medium text-white shadow-sm" id="js-prog-mobile-title" style="background-color: #6c52a1; min-width: 200px;">
                ${progs[0].titulo}
            </div>
            <button class="btn-nav-mobile next js-prog-mobile-next" aria-label="Próximo Programa">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6a446e" stroke-width="2.5"><path d="M9 18l6-6-6-6"/></svg>
            </button>
        </div>
        <hr class="divisor-programas mb-4 mb-md-5 d-none d-md-block" style="border-color: #e3d3e5; opacity: 0.6;">
        <div class="tab-content" id="programasTabContent">
            ${progs.map((p, i) => html`
                <div class="tab-pane fade ${i === 0 ? "show active" : ""}"
                     id="${p.id}"
                     role="tabpanel"
                     aria-labelledby="${p.id}-tab">
                    <div class="row align-items-center gy-4">
                        <div class="col-12 col-md-6 order-1">
                            <div class="prog-texto-wrapper pe-md-4" style="color: #555; line-height: 1.7;">
                                ${raw(p.texto)}
                            </div>
                            ${filled(p.link) ? html`<div class="mt-4">
                                    <a href="${p.link}" class="btn-saiba-mais-prog d-inline-block px-4 py-2 text-white text-decoration-none rounded-4">
                                        ${p.titulo_link}
                                    </a>
                                </div>` : ""}
                        </div>
                        <div class="col-12 col-md-6 order-2">
                            ${filled(p.imagem) ? html`<div class="prog-img-wrapper rounded-4 overflow-hidden shadow-sm">
                                    ${imgTag(p.imagem, "medium_large", { alt: p.titulo, class: "w-100 object-fit-cover d-block", style: "aspect-ratio: 16/10; max-height: 400px;", loading: "lazy", decoding: "async", sizes: "(max-width: 767px) 90vw, 420px" }, p.titulo)}
                                </div>` : ""}
                        </div>
                    </div>
                </div>`)}
        </div>
        <div class="d-flex d-md-none justify-content-between align-items-center mt-4 pt-2">
            <div class="prog-dots-mobile d-flex gap-2">
                ${progs.map((_p, i) => html`<span class="prog-dot ${i === 0 ? "active" : ""}" data-index="${i}"></span>`)}
            </div>
            <div class="d-flex gap-3">
                <button class="btn-nav-mobile prev js-prog-mobile-prev" aria-label="Anterior">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6a446e" stroke-width="2.5"><path d="M15 18l-6-6 6-6"/></svg>
                </button>
                <button class="btn-nav-mobile next js-prog-mobile-next" aria-label="Próximo">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6a446e" stroke-width="2.5"><path d="M9 18l6-6-6-6"/></svg>
                </button>
            </div>
        </div>
    </div>
</section>`;
}

/* =========================================================
   banner/*.php
   ========================================================= */
/** materprime_bg_interno_img($priority) */
export function bgInternoImg(b: Dict | undefined, priority: boolean): Raw {
  const d = b?.bg;
  if (!d) return raw("");
  const a = priority ? HERO_ATTRS.value : 'data-no-lazy="1" loading="eager" decoding="async"';
  return raw(
    `<picture style="display:block;width:100%;height:100%"><source media="(max-width: 767px)" srcset="${esc(d.mobile)}" width="600" height="142">` +
      `<img src="${esc(d.url)}"${d.srcset ? ` srcset="${esc(d.srcset)}"` : ""} sizes="${esc(d.sizes)}" alt="" width="${Number(d.width)}" height="${Number(d.height)}" class="w-100 h-100 object-fit-cover" ${a}></picture>`
  );
}

/** template-parts/banner/content-internas.php */
export function bannerInternas(ctx: Ctx): Raw {
  const custom = ctx.acf?.titulo_da_pagina_persoanlizado;
  let titulo: string;
  if (filled(custom)) titulo = custom;
  else if (ctx.flags.is_404) titulo = ctx.opt.error_title ?? "Página não encontrada";
  else if (ctx.flags.is_search) titulo = "Resultados da busca por : " + ctx.search_query;
  else if (ctx.flags.is_home) titulo = ctx.site.page_for_posts_title || "Blog";
  else if (ctx.flags.is_blog_page) titulo = "Artigos sobre Reprodução Humana e Fertilidade";
  else titulo = ctx.title;
  const bi = ctx.blocks.banner_interno;
  return html`
<section id="banner-pages" class="position-relative overflow-hidden">
    <div class="banner-bg-wrapper position-absolute w-100 h-100 top-0 start-0 z-0">
        ${bgInternoImg(bi, !bi?.featured_is_lcp)}
    </div>
    <div class="container-lg position-relative" style="z-index: 2;">
        <div class="row align-items-center justify-content-center h-100">
            <div class="col-12 col-md-12 text-center">
                <h1 class="text-white fw-bold">${titulo}</h1>
                ${breadcrumb(ctx)}
            </div>
        </div>
    </div>
</section>`;
}

/** template-parts/banner/content.php (listagens, busca, 404, políticas) */
export function bannerContent(ctx: Ctx, titleOverride?: unknown): Raw {
  // get_field('title_banner_interns') do post global (singular) ou do 1º post do loop (listagens)
  let titulo: string = (titleOverride as string) || (ctx.flags.is_singular ? ctx.acf?.title_banner_interns : "") || "";
  const f = ctx.flags;
  if (!titulo) {
    if (f.is_404) titulo = ctx.opt.error_title;
    else if (f.is_search) titulo = "Resultados da busca por : " + ctx.search_query;
    else if (f.is_category_blog || f.is_page_blog || ctx.path === "/blog/") titulo = "Artigos sobre Reprodução Humana e Fertilidade";
    else if (f.is_category) titulo = ctx.queried?.name || "";
    else if (f.is_tag) titulo = ctx.queried?.name || "";
    else if (f.is_home) titulo = ctx.site.page_for_posts_title || "";
    else if (f.is_blog_page) titulo = "Artigos sobre Reprodução Humana e Fertilidade";
    else if (ctx.post?.slug === "materia-gratuitas" || ctx.pageTemplate === "page-materiais-gratuitos.php") titulo = "E-books";
    else titulo = ctx.title;
  }
  const bi = ctx.blocks.banner_interno;
  return html`
<section id="banner-pages" class="position-relative overflow-hidden">
    <div class="banner-bg-wrapper position-absolute w-100 h-100 top-0 start-0 z-0">
        ${bgInternoImg(bi, !bi?.featured_is_lcp)}
    </div>
    <div class="container-lg position-relative" style="z-index: 2;">
        <div class="row align-items-center justify-content-center h-100">
            <div class="col-12 col-md-12 text-center">
        <h1 class="text-white fw-bold">${titulo}</h1>
                 ${breadcrumb(ctx)}
   </div>
        </div>
    </div>
</section>`;
}

/** template-parts/banner/content-banner-destaque.php */
export function bannerDestaque(ctx: Ctx, acf: Dict = ctx.acf): Raw {
  const custom = acf?.titulo_da_pagina_persoanlizado;
  const banner = acf?.banner_inicial || {};
  const desk = filled(banner.imagem_desktop) ? banner.imagem_desktop : "";
  const mob = filled(banner.imagem_mobile) ? banner.imagem_mobile : desk;
  const titulo = filled(custom) ? custom : filled(banner.titulo) ? banner.titulo : ctx.title;
  const featuredLcp = !!ctx.blocks.banner_interno?.featured_is_lcp;
  return html`
<section class="banner-unidade position-relative d-flex flex-column-reverse flex-md-row align-items-center">
    ${
      desk
        ? html`<picture class="banner-unidade__bg">
            <source media="(max-width: 767px)" srcset="${imgUrl(mob)}"${dimsAttr(mob)}>
            <img src="${imgUrl(desk)}" alt="${stripTags(titulo)}" width="1920" height="400" class="w-100 h-100 object-fit-cover" data-no-lazy="1" fetchpriority="${featuredLcp ? "auto" : "high"}" loading="eager" decoding="async">
        </picture>`
        : ""
    }
    <div class="container position-relative z-index-2">
        <div class="row">
            <div class="col-12 col-md-8 col-lg-6">
                <h1 class="banner-unidade__title mb-3">
                    ${titulo}
                </h1>
                <div class="banner-unidade__breadcrumb">
                    ${breadcrumb(ctx, '<p id="breadcrumbs" class="m-0">')}
                </div>
            </div>
        </div>
    </div>
</section>`;
}

/** template-parts/banner/content-unidades.php */
export function bannerUnidades(ctx: Ctx): Raw {
  const banner = ctx.acf?.banner_unidades || {};
  const desk = filled(banner.imagem_desktop) ? banner.imagem_desktop : "";
  const mob = filled(banner.imagem_mobile) ? banner.imagem_mobile : desk;
  const titulo = filled(banner.titulo) ? banner.titulo : ctx.title;
  return html`
<section class="banner-unidade position-relative d-flex flex-column-reverse flex-md-row align-items-center">
    ${
      desk
        ? html`<picture class="banner-unidade__bg">
            <source media="(max-width: 767px)" srcset="${imgUrl(mob)}" width="453" height="604">
            <img src="${imgUrl(desk)}" alt="${stripTags(titulo)}" width="1920" height="400" class="w-100 h-100 object-fit-cover" data-no-lazy="1" fetchpriority="high" loading="eager" decoding="async">
        </picture>`
        : ""
    }
    <div class="container z-index-2">
        <div class="row">
            <div class="col-12 col-md-8 col-lg-6">
                <h1 class="banner-unidade__title  mb-3">
                    ${raw(titulo)}
                </h1>
                <div class="banner-unidade__breadcrumb">
                    ${breadcrumb(ctx, '<p id="breadcrumbs" class="m-0">')}
                </div>
            </div>
        </div>
    </div>
</section>`;
}

/* =========================================================
   sidebar.php + sidebar-links.php
   ========================================================= */
export function sidebar(ctx: Ctx): Raw {
  const opt = ctx.opt;
  const b = ctx.blocks.sidebar || {};
  const nome = filled(opt.medico_nome) ? opt.medico_nome : "Dr. Rodrigo Rosa";
  const crm = filled(opt.medico_crm) ? opt.medico_crm : "CRM 119789/SP";
  const bio = filled(opt.medico_bio) ? opt.medico_bio : "";
  const link = filled(opt.medico_link) ? opt.medico_link : "#";
  const btn = filled(opt.medico_texto_botao) ? opt.medico_texto_botao : "Conheça o Dr. Rodrigo";
  const items: Dict[] = b.items || [];
  let expandable = false;
  const lis = items.map((it, idx) => {
    const hidden = idx + 1 > 4;
    if (hidden) expandable = true;
    const active = !!it.active;
    const bgLi = active ? "background-color: var(--color-primary)" : "";
    const bgIcon = active ? "background:#fff;color:var(--color-primary)" : "background-color: #9C8DE6;color:#fff";
    const colorText = active ? "color:#fff!important;" : "";
    const display = hidden ? "display: none !important;" : "";
    return html`
                    <li class="sidebar-item-row ${hidden ? "extra-item" : ""}" style="border-color: #e6def0 !important; border-bottom: 1px solid; ${raw(bgLi)}; ${raw(display)}">
                        <a href="${it.link}" class="text-decoration-none d-flex align-items-center gap-3 py-3 px-2 color-primary" style="${raw(colorText)}">
                            <span class="flex-shrink-0 d-flex align-items-center justify-content-center rounded-circle" style="width: 26px; height: 26px; ${raw(bgIcon)}">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
                            </span>
                            <span class="fw-bold" style="font-size: 0.95rem;">${it.titulo}</span>
                        </a>
                    </li>`;
  });
  return html`
<aside class="sidebar-medico-wrapper d-flex flex-column gap-4 mb-4">
    <div class="card-medico-profile bg-white shadow-sm rounded-4">
        <div class="d-flex align-items-center gap-3 mb-3">
            <div class="medico-avatar flex-shrink-0">
                ${imgTag(b.foto, "medium", { alt: nome, class: "rounded-circle object-fit-cover shadow-sm", style: "width: 85px; height: 85px; object-position: 0 -5px;", width: "85", height: "85", sizes: "85px", loading: "lazy", decoding: "async" }, ctx.title)}
            </div>
            <div>
                <h3 class="m-0 fw-bold fs-5">${nome}</h3>
                <span class="text-muted small d-block mt-1">${crm}</span>
            </div>
        </div>
        ${bio ? html`<div class="medico-bio mb-4" style="line-height: 1.6; font-size: 0.95rem; color: #555555;">
                ${raw(nl2br(bio))}
            </div>` : ""}
        <a href="${link}" class="btn-agendar-header d-inline-flex">
            <span>${btn}</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
        </a>
    </div>
    ${
      items.length
        ? html`<div class="card-menu-paginas mt-2">
            <div class="py-2 px-4 text-center text-white fw-bold mb-0" style="background:linear-gradient(90deg, #6975DD 0%, #7355B0 100%); font-size: 1.1rem; border-radius: 20px 20px 0 0;">
                ${b.titulo}
            </div>
            <ul class="list-unstyled m-0 d-flex flex-column">
                ${lis}
                ${
                  expandable
                    ? html`<li style="border-color: #e6def0 !important; border-bottom: 1px solid;">
                        <a href="#" id="btn-carregar-mais-sidebar" class="text-decoration-none d-flex align-items-center gap-3 py-3 px-2 color-primary" onclick="event.preventDefault();">
                            <span class="flex-shrink-0 d-flex align-items-center justify-content-center rounded-circle text-white" style="width: 26px; height: 26px; background-color: #9C8DE6;">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                            </span>
                            <span class="fw-bold" style="font-size: 0.95rem;">${b.ver_mais}</span>
                        </a>
                    </li>`
                    : ""
                }
            </ul>
        </div>`
        : ""
    }
</aside>
<script>
document.addEventListener("DOMContentLoaded", function() {
    const btnVerMais = document.getElementById('btn-carregar-mais-sidebar');
    if (btnVerMais) {
        btnVerMais.addEventListener('click', function(e) {
            e.preventDefault();
            const itensExtras = document.querySelectorAll('.extra-item');
            itensExtras.forEach(item => {
                item.style.display = 'block';
            });
            this.parentElement.style.display = 'none';
        });
    }
});
</script>`;
}

export function sidebarLinks(ctx: Ctx): Raw {
  const opt = ctx.opt;
  const a = ctx.acf || {};
  const faqTitulo = a.sidebar_links_titulo || (filled(opt.sidebar_links_titulo) ? opt.sidebar_links_titulo : "Principais Dúvidas");
  void faqTitulo;
  const links: { texto: string; url: string }[] = [];
  for (let i = 1; i <= 5; i++) {
    let txt = a[`texto_link_${i}`];
    let url = a[`url_link_${i}`];
    if (!filled(txt)) {
      txt = filled(opt[`sidebar_link_${i}_texto`]) ? opt[`sidebar_link_${i}_texto`] : "";
      url = filled(opt[`sidebar_link_${i}_url`]) ? opt[`sidebar_link_${i}_url`] : "#";
    }
    if (filled(txt)) links.push({ texto: txt, url });
  }
  const btnTxt = filled(opt.sidebar_btn_texto) ? opt.sidebar_btn_texto : "Agende sua consulta";
  const btnUrl = filled(opt.sidebar_btn_url) ? opt.sidebar_btn_url : "#modal_whatsapp";
  const isModal = btnUrl === "#modal_whatsapp" || btnUrl === "#";
  return html`
<aside class="sidebar-custom-wrapper d-flex flex-column gap-4">
    ${
      links.length
        ? html`<div class="sidebar-card-top rounded-4 p-4 text-white position-relative overflow-hidden"
             style="background: url('https://materprime.com.br/wp-content/uploads/2026/08/bg-perguntas.webp') center/cover no-repeat;">
            <ul class="list-unstyled m-0 d-flex flex-column gap-3">
                ${links.map((it) => html`
                    <li class="sidebar-link-item">
                        <a href="${it.url}" class="text-white text-decoration-none d-flex align-items-center gap-3">
                            <span class="sidebar-arrow-icon flex-shrink-0 d-flex align-items-center justify-content-center rounded-circle">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                    <line x1="5" y1="12" x2="19" y2="12"></line>
                                    <polyline points="12 5 19 12 12 19"></polyline>
                                </svg>
                            </span>
                            <span class="fw-medium lh-sm fs-6">${it.texto}</span>
                        </a>
                    </li>`)}
            </ul>
            <div class="text-center my-4">
                <a href="${btnUrl}" ${isModal ? raw('data-bs-toggle="modal" data-bs-target="#modal_whatsapp"') : ""} class="btn btn-agende-sidebar rounded-pill text-white px-4 py-2 w-100 text-uppercase d-inline">
                    ${btnTxt}${ARROW_NE}
                </a>
            </div>
        </div>`
        : ""
    }
<div class="d-flex justify-content-center align-items-center gap-2 flex-wrap">
    ${socialIcons(opt, "social-circle-btn")}
</div>
</aside>`;
}


/** Card de página relacionada/tratamento (ícone ou imagem destacada) */
export function relCard(it: PostSummary): Raw | null {
      const alt = it.acf?.titulo_alternativo_tratamentos_home;
      const titulo = filled(alt) ? alt : it.title;
      const icone = it.acf?.imagem_tratamentos_home;
      let img = "";
      let isIcon = false;
      if (filled(icone)) {
        img = imgUrl(icone);
        isIcon = true;
      } else if (it.thumb) {
        img = imgUrl(it.thumb, "medium");
      }
      if (!img) return null;
      return html`
                        <div class="item-slider card-relacionada-item flex-shrink-0">
                            ${
                              isIcon
                                ? html`<div class="card-relacionada-icon-top">
                                    <div class="icon-relacionada-bg"></div>
                                    <a href="${it.link}" title="${titulo}"><img src="${img}" alt="${titulo}" class="icon-relacionada-img"></a>
                                </div>`
                                : html`<div class="card-relacionada-photo-top">
                                    <a href="${it.link}" title="${titulo}"> <img src="${img}" alt="${titulo}" class="thumb-relacionada-img"></a>
                                </div>`
                            }
                            <div class="card-relacionada-body">
                                <h3 class="card-relacionada-title mt-0 mb-3">
                                    <a href="${it.link}" title="${titulo}">${titulo}</a>
                                </h3>
                                <div class="card-relacionada-footer">
                                    <a href="${it.link}" class="btn-arrow-circle-custom" aria-label="${titulo}">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                            <line x1="7" y1="17" x2="17" y2="7"></line>
                                            <polyline points="7 7 17 7 17 17"></polyline>
                                        </svg>
                                    </a>
                                </div>
                            </div>
                        </div>`;
}

/* =========================================================
   Carrossel de páginas relacionadas (page.php)
   ========================================================= */
export function relacionadasCarousel(b: Dict | undefined, titleSuffix = true): Raw {
  if (!b) return raw("");
  const items: PostSummary[] = b.items || [];
  const cards = items.map(relCard).filter(Boolean);
  if (!items.length) return raw("");
  let parentTitle = String(b.parent_title || "");
  if (titleSuffix && parentTitle.includes("Tratamentos")) parentTitle = parentTitle + " realizados";
  return html`
    <section class="py-5 section-carrossel-relacionadas">
        <div class="container-lg">
            <h2 class="text-center mb-5 style-titulo-carrossel">
                ${parentTitle}
            </h2>
            <div class="position-relative px-md-5 js-slider-wrapper">
                <div class="d-flex gap-3 overflow-auto py-3 js-slider-track" style="scroll-snap-type: x mandatory; scrollbar-width: none;">
                    ${cards}
                </div>
                <button class="nav-btn-custom prev-btn js-btn-prev btn-overlay-trat-left d-none d-xl-flex" aria-label="Anterior" style="    background: transparent;border: none;">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="2.5"><path d="M15 18l-6-6 6-6"/></svg>
                </button>
                <button class="nav-btn-custom next-btn js-btn-next btn-overlay-trat-right d-none d-xl-flex"  aria-label="Próximo" style="    background: transparent;border: none;">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="2.5"><path d="M9 18l6-6-6-6"/></svg>
                </button>
                <div class="d-flex justify-content-end align-items-center mt-3 px-2">
                <div class="unidades-pagination d-flex flex-wrap justify-content-center gap-2"></div>
                <div class="d-flex gap-3  d-xl-none">
                    <button class="nav-btn-custom prev-btn js-btn-prev position-static" aria-label="Anterior">
                        ${CHEVRON_LEFT(35)}
                    </button>
                    <button class="nav-btn-custom next-btn js-btn-next position-static" aria-label="Próximo">
                        ${CHEVRON_RIGHT(35)}
                    </button>
                </div>
            </div>
            </div>
        </div>
    </section>`;
}

/** Imagem destacada no topo de page.php/single.php (LCP). */
export function featuredFigure(ctx: Ctx): Raw {
  const t = ctx.post?.thumb;
  if (!t || !isImg(t)) return raw("");
  const s = t.sizes?.large || t.sizes?.full || { url: t.url, width: t.width, height: t.height, srcset: "" };
  const alt = t.alt || ctx.post?.thumb_caption || ctx.title;
  // Celular: "80vw" faz telas de densidade média (ex.: 1,75x do teste do PageSpeed) usarem a versão de
  // 600px (~25 KB) em vez da original (~90 KB); telas 2x/3x continuam recebendo a imagem grande.
  const sizes = s.width ? `(max-width: ${s.width}px) 80vw, ${s.width}px` : "";
  return html`<figure class="mb-0">
                            <img
                                src="${s.url}"
                                srcset="${s.srcset || ""}"
                                sizes="${sizes}"
                                alt="${alt}"
                                width="${s.width}"
                                height="${s.height}"
                                class="img-fluid w-100 rounded"
                                data-no-lazy="1"
                                loading="eager"
                                fetchpriority="high"
                                decoding="async"
                            >
                    </figure>`;
}

/** Bloco de metadados (data/autor/tempo de leitura) de page.php e single.php */
export function entryMeta(ctx: Ctx, showDateCondition: boolean): Raw {
  const opt = ctx.opt;
  const p = ctx.post!;
  return html`<div class="entry-meta my-4">
                            <ul class="nav column-gap-4 row-gap-2 align-items-center">
                                ${
                                  showDateCondition && opt.post_date
                                    ? html`<li class="d-flex align-items-center gap-2">
                                            <span class="flex-shrink-0 d-flex align-items-center justify-content-center rounded-circle text-white entry-meta-icon-bg">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                                    <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zm-7 5h5v5h-5z"/>
                                                </svg>
                                            </span>
                                            <span class="entry-meta-text">
                                                Publicado em: ${raw(p.date)}
                                            </span>
                                        </li>`
                                    : ""
                                }
                                ${
                                  opt.post_author_name
                                    ? html`<li class="d-flex align-items-center gap-2">
                                        <span class="flex-shrink-0 d-flex align-items-center justify-content-center rounded-circle text-white entry-meta-icon-bg">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                                            </svg>
                                        </span>
                                        <span class="entry-meta-text">
                                            Por:
                                            <a href="${opt.medico_link}" class="fw-bold text-decoration-none entry-meta-link" title="Veja mais posts deste autor">
                                                ${p.author}
                                            </a>
                                        </span>
                                    </li>`
                                    : ""
                                }
                                <li class="d-flex align-items-center gap-2">
                                    <span class="flex-shrink-0 d-flex align-items-center justify-content-center rounded-circle text-white entry-meta-icon-bg">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                            <circle cx="12" cy="12" r="10"></circle>
                                            <polyline points="12 6 12 12 16 14"></polyline>
                                        </svg>
                                    </span>
                                    <span class="entry-meta-text">
                                        <span id="tt-temp-estim">${p.reading_time}</span>
                                    </span>
                                </li>
                            </ul>
                        </div>`;
}

/** Card de post usado nas listagens (template-parts/content-blog.php) */
export function contentBlogCard(ctx: Ctx, it: PostSummary, index: number): Raw {
  const extra = index < 2 ? "pt-md-0" : "";
  const img = it.thumb ? imgUrl(it.thumb, "medium") : "";
  return html`
<div class="col-12 col-md-6 px-3 pb-3 pt-3 ${extra}">
    <div class="card h-100 border-0 card-blog-list" style="border: 1px solid #f0f0f0;box-shadow: 0px 0px 20px 0px rgb(0 0 0 / 23%);">
        <a href="${it.link}" title="${it.title}">
            ${img ? html`<img src="${img}" alt="${it.title}" class="blog-list-img">` : raw('<div class="blog-list-img-placeholder">Sem imagem</div>')}
        </a>
        <div class="card-body d-flex flex-column p-4">
            <div class="blog-list-meta d-flex gap-4 mb-3">
                ${ctx.opt.post_date ? html`<span>${raw(it.date)}</span>` : ""}
                <span><span id="tt-temp-estim">${it.reading_time}</span></span>
            </div>
            <h2 class="blog-list-title mb-3">
                <a href="${it.link}" title="${it.title}">
                    ${raw(it.title)}
                </a>
            </h2>
            <div class="blog-list-excerpt flex-grow-1 mb-4">
                ${raw(it.excerpt130)}
            </div>
            <div class="mt-auto d-flex justify-content-end">
                <a href="${it.link}" class="btn-arrow-circle-custom flex-shrink-0" aria-label="Leia mais sobre ${it.title}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="7" y1="17" x2="17" y2="7"></line>
                        <polyline points="7 7 17 7 17 17"></polyline>
                    </svg>
                </a>
            </div>
        </div>
    </div>
</div>`;
}

/** template-parts/content-none.php */
export function contentNone(ctx: Ctx, searchFormHtml: Raw): Raw {
  return html`<section class="no-results not-found">
	<h2 class="page-title">Nada encontrado</h2>
	<div class="page-content">
		${
      ctx.flags.is_search
        ? raw("<p>Desculpe, mas nada corresponde aos seus termos de pesquisa. Por favor, tente novamente com algumas palavras-chave diferentes.</p>")
        : html`<p>Parece que não conseguimos encontrar o que você está procurando. Talvez pesquisar possa ajudar.</p>
		${searchFormHtml}`
    }
</div>
</section>`;
}

export { esc };
