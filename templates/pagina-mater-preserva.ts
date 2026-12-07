import { html, raw, Raw, filled, stripTags } from "@/lib/html";
import { imgUrl, isImg } from "@/lib/img";
import type { PostSummary } from "@/lib/types";
import { Ctx, HERO } from "./shared";

const ARROW_L = (s: number) => raw(`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>`);
const ARROW_R = (s: number) => raw(`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`);

const mobileNav = html`<div class="d-flex justify-content-between align-items-center mt-3 px-2 d-md-none">
                        <div class="unidades-pagination d-flex flex-wrap gap-2"></div> 
                        <div class="d-flex gap-3">
                            <button class="nav-btn-custom prev-btn js-btn-prev position-static p-0 border-0 bg-transparent color-primary" aria-label="Anterior">
                                ${ARROW_L(30)}
                            </button>
                            <button class="nav-btn-custom next-btn js-btn-next position-static p-0 border-0 bg-transparent color-primary" aria-label="Próximo">
                                ${ARROW_R(30)}
                            </button>
                        </div>
                    </div>`;

/* pagina-mater-preserva.php */
export function paginaMaterPreserva(ctx: Ctx): Raw {
  const a = ctx.acf || {};
  const bgDesk = imgUrl(a.mp_hero_bg_desktop);
  const bgMob = imgUrl(a.mp_hero_bg_mobile) || bgDesk;
  const logoV = a.mp_hero_logo;
  const logoDims = isImg(logoV) && logoV.width && logoV.height ? raw(`width="${logoV.width}" height="${logoV.height}"`) : raw('width="632" height="239"');
  const estImgs = [1, 2, 3, 4, 5].map((i) => a[`mp_est_img_${i}`]).filter((x) => filled(x));
  const medicos: PostSummary[] = ctx.blocks.medicos_mp?.items || [];
  const iconesBen = ["", "https://materprime.com.br/wp-content/uploads/2026/08/beneficios-1.webp", "https://materprime.com.br/wp-content/uploads/2026/08/beneficios-2.webp", "https://materprime.com.br/wp-content/uploads/2026/08/beneficios-3.webp"];
  return html`
<main id="page-mater-preserva">
    <section class="hero-mp">
        <picture class="hero-mp__bg">
            ${bgMob ? html`<source media="(max-width: 991px)" srcset="${bgMob}">` : ""}
            ${bgDesk ? html`<img src="${bgDesk}" alt="Banner Mater Preserva" width="1920" height="1080" ${HERO}>` : ""}
        </picture>
        <div class="container-lg hero-mp__content">
            <div class="row">
                <div class="col-12 col-lg-6 hero-mp__col-text hero-mp__text ps-md-5">
                    ${filled(a.mp_hero_titulo) ? html`<h1 class="hero-mp__title text-white">
                            ${raw(a.mp_hero_titulo)}
                        </h1>` : ""}
                    ${filled(a.mp_hero_subtitulo) ? html`<div class="hero-mp__subtitle text-white">
                            ${raw(a.mp_hero_subtitulo)}
                        </div>` : ""}
                </div>
                <div class="col-12 col-lg-6 hero-mp__col-logo">
                    ${filled(logoV) ? html`<img src="${imgUrl(logoV)}" alt="Mater Preserva" class="hero-mp__logo-img" data-no-lazy="1" loading="eager" decoding="async" ${logoDims}>` : ""}
                </div>
            </div>
        </div>
    </section>
    <section class="decisao-mp">
        <div class="container-lg">
            <div class="decisao-mp__header">
                ${filled(a.mp_decisao_titulo) ? html`<h2 class="decisao-mp__title">${a.mp_decisao_titulo}</h2>` : ""}
                ${filled(a.mp_decisao_texto) ? html`<div class="decisao-mp__text">
                        ${raw(a.mp_decisao_texto)}
                    </div>` : ""}
            </div>
            <div class="row align-items-stretch">
                <div class="col-12 col-lg-6 mb-4 mb-lg-0">
                    <div class="decisao-mp__list-box">
                        <ul class="decisao-list">
                            ${[1, 2, 3, 4, 5, 6].map((i) =>
                              filled(a[`mp_decisao_item_${i}`])
                                ? html`
                                <li class="decisao-list__item">
                                    <div class="decisao-list__icon">
                                        <img src="https://materprime.com.br/wp-content/uploads/2026/08/icone-folha.svg" alt="Motivo" width="20" height="20" loading="lazy">
                                    </div>
                                    <p class="decisao-list__text">${raw(a[`mp_decisao_item_${i}`])}</p>
                                </li>`
                                : ""
                            )}
                        </ul>
                    </div>
                </div>
                <div class="col-12 col-lg-6">
                    <div class="decisao-mp__img-box">
                        ${filled(a.mp_decisao_imagem) ? html`<img src="${imgUrl(a.mp_decisao_imagem)}" alt="Decisão Mater Preserva" class="decisao-mp__img-main" loading="lazy" width="600" height="750">` : ""}
                        <img src="https://materprime.com.br/wp-content/uploads/2026/08/bg-icone-folha.svg" alt="" class="decisao-mp__bg-leaf" loading="lazy" aria-hidden="true" width="250" height="250">
                    </div>
                </div>
            </div>
        </div>
    </section>
    <section class="cta-preserva">
        <div class="container-lg">
            <div class="cta-preserva__wrapper shadow-sm">
                <picture class="cta-preserva__bg">
                    <source media="(max-width: 991px)" srcset="${imgUrl(a.mp_banner_img_mobile)}">
                    <img src="${imgUrl(a.mp_banner_img_desk)}" alt="Mater Preserva" loading="lazy" decoding="async" width="1200" height="400">
                </picture>
                <div class="cta-preserva__content container-fluid">
                    <div class="row m-0">
                        <div class="col-12 col-lg-6 offset-lg-6 px-4">
                            ${filled(a.mp_banner_titulo) ? html`<h2 class="cta-preserva__title">
                                    ${a.mp_banner_titulo}
                                </h2>` : ""}
                            ${filled(a.mp_banner_texto) ? html`<div class="cta-preserva__text">
                                    ${raw(a.mp_banner_texto)}
                                </div>` : ""}
                            ${filled(a.mp_banner_btn_url) && filled(a.mp_banner_btn_txt) ? html`<a href="${a.mp_banner_btn_url}" class="btn-preserva-green">
                                    ${a.mp_banner_btn_txt}
                                </a>` : ""}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
    <section class="estrutura-mp">
        <div class="container-lg">
            ${filled(a.mp_estrutura_texto) ? html`<div class="estrutura-mp__text">
                    ${raw(a.mp_estrutura_texto)}
                </div>` : ""}
            ${
              estImgs.length
                ? html`<div class="position-relative px-md-4 js-slider-wrapper" id="galeria-mp">
                    <div class="d-flex gap-4 overflow-auto py-3 js-slider-track" style="scroll-snap-type: x mandatory; scrollbar-width: none;">
                        ${estImgs.map((img) => html`
                            <div class="item-slider flex-shrink-0 estrutura-mp__item" style="scroll-snap-align: start;">
                                <img src="${imgUrl(img)}" alt="Estrutura Mater Preserva" loading="lazy" width="320" height="320" style="object-fit: cover; border-radius: 12px;">
                            </div>`)}
                    </div>
                    <button class="position-absolute top-50 start-0 translate-middle-y btn p-0 border-0 js-btn-prev d-none d-md-block color-primary" aria-label="Anterior">
                        ${ARROW_L(35)}
                    </button>
                    <button class="position-absolute top-50 end-0 translate-middle-y btn p-0 border-0 js-btn-next d-none d-md-block color-primary" aria-label="Próximo">
                        ${ARROW_R(35)}
                    </button>
                    ${mobileNav}
                </div>`
                : ""
            }
        </div>
    </section>
    <section class="sobre-projeto-mp">
        <img src="https://materprime.com.br/wp-content/uploads/2026/08/bg-icone-folha-2.svg" alt="" class="sobre-projeto-mp__leaf" loading="lazy" aria-hidden="true" width="280" height="280">
        <div class="container-lg position-relative">
            <div class="sobre-projeto-mp__content">
                ${filled(a.mp_projeto_titulo) ? html`<h2 class="sobre-projeto-mp__title">
                        ${a.mp_projeto_titulo}
                    </h2>` : ""}
                ${filled(a.mp_projeto_texto) ? html`<div class="sobre-projeto-mp__text">
                        ${raw(a.mp_projeto_texto)}
                    </div>` : ""}
            </div>
        </div>
    </section>
    <section class="medicos-mp py-5">
        <div class="container-lg">
            ${filled(a.mp_projeto_titulo) ? html`<h2 class="medicos-mp__title mb-4">
                    ${a.mp_projeto_medicos_titulo || "Quem está a frente desse projeto?"}
                </h2>` : ""}
            <div class="position-relative px-md-4 js-slider-wrapper">
                <div class="d-flex gap-4 overflow-auto py-3 js-slider-track" style="scroll-snap-type: x mandatory; scrollbar-width: none;">
                    ${medicos.map((m) => {
                      const desc = m.acf?.texto_mater_preserva;
                      return html`
                        <div class="item-slider flex-shrink-0 card-medico-mp" style="scroll-snap-align: start; cursor: pointer;" onclick="window.location.href='${m.link}'">
                            ${m.thumb ? html`<img src="${imgUrl(m.thumb, "medium_large")}" alt="${m.title}" class="card-medico-mp__img" loading="lazy" width="280" height="373">` : ""}
                            <div class="card-medico-mp__overlay">
                                <div class="card-medico-mp__name">${m.title}</div>
                                <div class="card-medico-mp__crm">${m.acf?.crm_medico}</div>
                            </div>
                            <div class="card-medico-mp__hover">
                                <div class="card-medico-mp__name">${m.title}</div>
                                <div class="card-medico-mp__crm">${m.acf?.crm_medico}</div>
                                ${filled(desc) ? html`<div class="card-medico-mp__desc">
                                        ${raw(stripTags(desc))}
                                    </div>` : ""}
                            </div>
                        </div>`;
                    })}
                </div>
                <button class="position-absolute top-50 start-0 translate-middle-y btn p-0 border-0 js-btn-prev d-none d-md-block color-primary" aria-label="Anterior" style="z-index: 10; margin-left: -15px;">
                    ${ARROW_L(35)}
                </button>
                <button class="position-absolute top-50 end-0 translate-middle-y btn p-0 border-0 js-btn-next d-none d-md-block color-primary" aria-label="Próximo" style="z-index: 10; margin-right: -15px;">
                    ${ARROW_R(35)}
                </button>
                ${mobileNav}
            </div>
        </div>
    </section>
    <section class="beneficios-mp">
        <div class="container-lg">
            ${filled(a.mp_beneficios_titulo) ? html`<h2 class="beneficios-mp__title">${a.mp_beneficios_titulo}</h2>` : ""}
            <div class="ben-mp-list">
                ${[1, 2, 3].map((i) => {
                  const t = a[`mp_ben_${i}_titulo`];
                  const x = a[`mp_ben_${i}_texto`];
                  return filled(t) && filled(x)
                    ? html`
                    <div class="ben-mp-item">
                        <div class="ben-mp-icon">
                            <img src="${iconesBen[i]}" alt="Benefício" loading="lazy" width="50" height="50">
                        </div>
                        <p class="ben-mp-text">
                            <strong>${t}:</strong> ${x}
                        </p>
                    </div>`
                    : "";
                })}
            </div>
            <div class="cta-final-mp">
                ${filled(a.mp_cta_texto) ? html`<p class="cta-final-mp__text">
                        ${raw(a.mp_cta_texto)}
                    </p>` : ""}
                ${filled(a.mp_cta_btn_txt) && filled(a.mp_cta_btn_url) ? html`<a href="${a.mp_cta_btn_url}" class="btn-preserva-green px-5 py-3 fs-6">
                        ${a.mp_cta_btn_txt}
                    </a>` : ""}
            </div>
        </div>
    </section>
</main>`;
}
