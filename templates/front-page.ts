import { html, raw, Raw, filled, stripTags, nl2br, onlyDigits } from "@/lib/html";
import { imgUrl, wpImage, isImg } from "@/lib/img";
import type { Dict, PostSummary } from "@/lib/types";
import { Ctx, ARROW_NE, WA_ICON_24, CHEVRON_LEFT, CHEVRON_RIGHT, waLink } from "./shared";
import { avaliacoes, galeria, ctaHome, equipe, cta2 } from "./parts";

/* front-page.php */
export function frontPage(ctx: Ctx): Raw {
  const a = ctx.acf || {};
  const opt = ctx.opt;
  const B = ctx.blocks;

  // ---------- Banner ----------
  const banners: Raw[] = [];
  let count = 0;
  for (const slug of ["banner_1"]) {
    const banner = a[slug];
    if (banner && filled(banner.imagem)) {
      count++;
      const titulo = banner.titulo ?? "";
      banners.push(html`
        <div class="banner-item position-relative w-100" style="height: 600px; min-height: 600px;">
            <div class="banner-bg-wrapper position-absolute w-100 h-100 top-0 start-0 z-0">
                <picture style="display: block; width: 100%; height: 100%;">
                    ${filled(banner.imagem_mobile) ? html`<source media="(max-width: 768px)" srcset="${imgUrl(banner.imagem_mobile)}">` : ""}
                    <img src="${imgUrl(banner.imagem)}" alt="${stripTags(titulo)}" class="w-100 h-100 object-fit-cover banner-img"
                        data-no-lazy="1"
                        fetchpriority="high"
                        loading="eager"
                        width="1905" height="600"
                        style="display: block; width: 100%; height: 100%; object-fit: cover;">
                </picture>
            </div>
            <div class="container-lg h-100 position-relative z-1">
                <div class="row h-100 align-items-md-center align-items-start pt-5 pt-md-0">
                    <div class="col-12 col-md-6 text-center text-md-start">
                        ${filled(titulo) ? html`<h1 class="banner-title mb-3">${raw(titulo)}</h1>` : ""}
                        ${filled(banner.textos) ? html`<div class="banner-text mb-4">${raw(banner.textos)}</div>` : ""}
                        ${
                          filled(banner.link) && filled(banner.titulo_link)
                            ? html`<a href="${banner.link}" class="btn-agendar-header d-inline-flex mt-2">
                                ${banner.titulo_link}
                                ${ARROW_NE}
                            </a>`
                            : ""
                        }
                    </div>
                </div>
            </div>
        </div>`);
    }
  }
  void count;

  // ---------- Sobre a clínica ----------
  const clinica = a.clinica_home;

  // ---------- Tratamentos ----------
  const trat = a.tratamentos;
  const tratItems: PostSummary[] = B.tratamentos_home?.items || [];

  // ---------- Blog ----------
  const blog = a.blog_home;
  const blogItems: PostSummary[] = B.blog_home?.items || [];

  return html`
<main>
    <section id="banner-home" class="position-relative overflow-hidden" style="min-height: 600px;">
        ${banners}
    </section>

    ${unidadesSection(ctx, a.unidades_home, true)}

    <section id="depoimentos-home" class="py-5 position-relative overflow-hidden">
        ${avaliacoes(ctx, B.avaliacoes)}
    </section>

    <section id="sobre-clinica-home" class="py-5 my-md-5 overflow-hidden">
        <div class="container-lg">
            <div class="row align-items-center">
                <div class="col-12 col-lg-6 pe-lg-4 mb-5 mb-lg-0 text-start order-2 order-md-1">
                    ${
                      filled(clinica)
                        ? html`<h2 class="titulo-clinica mb-4">${raw(clinica.titulo)}</h2>
                        <div class="texto-clinica mb-4">
                            ${raw(clinica.texto)}
                        </div>
                        <a href="${ctx.home("/sobre-mater-prime/")}" class="btn-agendar-header d-inline-flex mt-2">
                            Conheça a Mater Prime
                            ${ARROW_NE}
                        </a>`
                        : ""
                    }
                </div>
                ${galeria(ctx, B.galeria)}
            </div>
        </div>
    </section>

    ${ctaHome(ctx, B.cta_home)}
    ${equipe(ctx, B.equipe)}

    <section id="tratamentos-home" class="py-5">
        <div class="container-lg position-relative js-slider-wrapper">
            ${
              trat && filled(trat.titulo)
                ? html`<div class="text-center mb-5">
                    <h2 class="titulo-secao-trat mb-3">${raw(trat.titulo)}</h2>
                    ${filled(trat.subtitulo) ? html`<p class="texto-secao-trat">${raw(trat.subtitulo)}</p>` : ""}
                </div>`
                : ""
            }
            <div class="position-relative">
                <button class="nav-btn-custom prev-btn js-btn-prev btn-overlay-trat-left d-none d-xl-flex" aria-label="Anterior">
                    ${CHEVRON_LEFT(40)}
                </button>
                <div class="d-flex flex-nowrap overflow-auto py-3 js-slider-track gap-4 px-md-2" style="scroll-behavior: smooth; scrollbar-width: none; scroll-snap-type: x mandatory;">
                    ${tratItems.map((it) => {
                      const alt = it.acf?.titulo_alternativo_tratamentos_home;
                      const titulo = filled(alt) ? alt : it.title;
                      const img = it.thumb ? imgUrl(it.thumb, "medium_large") : "";
                      return html`
                            <div class="item-slider flex-shrink-0 card-trat-responsivo" style="scroll-snap-align: start;">
                                <a href="${it.link}" class="card-tratamento d-block text-decoration-none h-100">
                                    <div class="img-tratamento-wrapper overflow-hidden mb-3">
                                        ${img ? html`<img src="${img}" alt="${titulo}" width="390" height="260" class="w-100 h-100 object-fit-cover transition-transform" loading="lazy">` : ""}
                                    </div>
                                    <div class="d-flex justify-content-between align-items-center">
                                        <h3 class="titulo-card-tratamento m-0 pe-2">${titulo}</h3>
                                        <div class="icon-circle-tratamento flex-shrink-0">
                                             ${ARROW_NE}
                                        </div>
                                    </div>
                                </a>
                            </div>`;
                    })}
                </div>
                <button class="nav-btn-custom next-btn js-btn-next btn-overlay-trat-right d-none d-xl-flex" aria-label="Próximo">
                    ${CHEVRON_RIGHT(40)}
                </button>
            </div>
            <div class="mt-4 text-center">
                <div class="d-flex justify-content-between align-items-center d-xl-none mb-4 px-2">
                    <div class="unidades-pagination d-flex flex-wrap gap-2 pe-3"></div>
                    <div class="d-flex gap-3">
                        <button class="nav-btn-custom prev-btn js-btn-prev position-static" aria-label="Anterior">
                            ${CHEVRON_LEFT(35)}
                        </button>
                        <button class="nav-btn-custom next-btn js-btn-next position-static" aria-label="Próximo">
                            ${CHEVRON_RIGHT(35)}
                        </button>
                    </div>
                </div>
                ${
                  trat && filled(trat.link) && filled(trat.titulo_link)
                    ? html`<a href="${trat.link}" class="btn-agendar-header d-inline-flex px-4 py-3 text-center">
                        ${trat.titulo_link}
                        ${ARROW_NE}
                    </a>`
                    : ""
                }
            </div>
        </div>
    </section>

    <section id="blog-home" class="py-5">
        <div class="container-lg position-relative js-slider-wrapper">
            ${
              blog && filled(blog.titulo)
                ? html`<div class="text-center mb-5">
                    <h2 class="titulo-secao-blog mb-3">${raw(blog.titulo)}</h2>
                    ${filled(blog.subtitulo) ? html`<p class="texto-secao-blog">${raw(blog.subtitulo)}</p>` : ""}
                </div>`
                : ""
            }
            <div class="position-relative">
                <div class="d-flex flex-nowrap overflow-auto py-3 js-slider-track gap-4 px-md-2" style="scroll-behavior: smooth; scrollbar-width: none; scroll-snap-type: x mandatory;">
                    ${blogItems.map((it) => blogCard(ctx, it))}
                </div>
            </div>
            <div class="d-flex justify-content-between align-items-center mt-4 px-2 d-md-none">
                <div class="unidades-pagination d-flex flex-wrap gap-2 pe-3"></div>
                <div class="d-flex gap-3">
                    <button class="nav-btn-custom prev-btn js-btn-prev position-static" aria-label="Anterior">
                        ${CHEVRON_LEFT(35)}
                    </button>
                    <button class="nav-btn-custom next-btn js-btn-next position-static" aria-label="Próximo">
                        ${CHEVRON_RIGHT(35)}
                    </button>
                </div>
            </div>
        </div>
    </section>

    ${cta2(ctx, B.cta2)}
</main>`;
}

function blogCard(ctx: Ctx, it: PostSummary): Raw {
  const thumb = it.thumb && isImg(it.thumb)
    ? wpImage(it.thumb, "medium_large", { class: "w-100 h-100 object-fit-cover transition-transform", loading: "lazy" }, it.title)
    : html`<img src="/assets/img/noimage_390_260.jpg" alt="Sem imagem" width="390" height="260" class="w-100 h-100 object-fit-cover transition-transform" loading="lazy">`;
  return html`
                            <div class="item-slider flex-shrink-0 card-blog-responsivo" style="scroll-snap-align: start;">
                                <div class="card-blog bg-white d-flex flex-column rounded-3 overflow-hidden" style="border: 1px solid #f0f0f0;box-shadow: 0px 0px 20px 0px rgb(0 0 0 / 23%);height:100%">
                                    <figure class="m-0 position-relative" style="height: 200px;">
                                        <a href="${it.link}" class="d-block w-100 h-100">
                                            ${thumb}
                                        </a>
                                    </figure>
                                    <div class="p-4 pb-3 d-flex flex-column flex-grow-1">
                                        <div class="post-meta d-flex justify-content-between align-items-center mb-3" style="font-size: 0.75rem;font-weight:600">
                                            <span class="data text-uppercase">${it.date}</span>
                                            <span class="tempo-leitura">${it.reading_time}</span>
                                        </div>
                                        <h3 class="mb-3" style="font-size: 1rem; font-weight: 700; line-height: 1.4;">
                                            <a href="${it.link}" class="text-decoration-none" style="color: var(--color-text);">
                                                ${it.title}
                                            </a>
                                        </h3>
                                        <p class="mb-0 clamped-text-blog" style="font-size: 0.85rem;line-height: 1.5">
                                            ${raw(it.excerpt20)}
                                        </p>
                                        <div class="text-end">
                                            <a href="${it.link}" class="btn-read-more" aria-label="Leia mais sobre ${it.title}">
                                                 ${ARROW_NE}
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>`;
}

export type { Dict };

/** Seção "Unidades" (front-page.php e page-agendar-primeira-consulta.php). dims = imagens com width/height. */
export function unidadesSection(ctx: Ctx, unidadesAcf: Dict | undefined, withDims: boolean): Raw {
  const opt = ctx.opt;
  const dims = withDims ? raw('width="400" height="550" ') : raw("");
  // ---------- Unidades ----------
  const unidades: Raw[] = [];
  for (let i = 1; i <= 3; i++) {
    if (!filled(opt[`titulo_unidade_${i}`])) continue;
    const imgBg = imgUrl(opt[`imagem_unidade_${i}`]);
    const cidade = opt[`cidade_${i}`];
    const nomeCidade = filled(cidade) ? cidade : "São Paulo";
    const num = filled(opt[`whatsapp_${i}`]) ? onlyDigits(opt[`whatsapp_${i}`]) : "";
    const linkWa = waLink(num, "Olá, gostaria de mais informações sobre os tratamentos da Clínica Mater Prime. Sou paciente da unidade " + nomeCidade);
    unidades.push(html`
                    <div class="item-slider flex-shrink-0">
                        <h3 class="text-center">Unidade ${cidade}</h3>
                        <div class="unidade-card">
                            ${imgBg ? html`<img src="${imgBg}" alt="${opt[`titulo_unidade_${i}`]}" ${dims}class="unidade-bg" loading="lazy">` : ""}
                            <div class="unidade-overlay">
                                <ul class="unidade-info-list">
                                    ${filled(opt[`endereco_${i}`]) ? html`<li>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                                        <span><strong>Endereço:</strong> ${raw(opt[`endereco_${i}`])}</span>
                                    </li>` : ""}
                                    ${filled(opt[`responsavel_${i}`]) ? html`<li>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                                        <span><strong>Responsável técnico:</strong> ${opt[`responsavel_${i}`]}</span>
                                    </li>` : ""}
                                    ${filled(opt[`horario_${i}`]) ? html`<li>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                                        <span><strong>Horário de atendimento:</strong> ${opt[`horario_${i}`]}</span>
                                    </li>` : ""}
                                    ${filled(opt[`telefone_${i}`]) ? html`<li style="align-items:center;line-height:1">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                                        <span style="margin-top:3px"><strong>Telefone:</strong> ${opt[`telefone_${i}`]}</span>
                                    </li>` : ""}
                                </ul>
                                <div class="unidade-buttons">
                                   ${filled(opt[`endereco_link_${i}`]) ? html`<a href="${opt[`pagina_link_${i}`]}" class="btn-unidade-solid">
                                            Conheça a unidade em ${cidade}
                                            ${ARROW_NE}
                                        </a>` : ""}
<a href="#" data-bs-toggle="modal" data-bs-target="#modal_whatsapp" class="btn-unidade-outline" data-cidade="${nomeCidade}" data-wadireto="${linkWa}">
    Fale pelo Whatsapp
                                       ${WA_ICON_24}
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>`);
  }
  const linkWaFiv = waLink(filled(opt.whatsapp_1) ? opt.whatsapp_1 : "", "Olá, gostaria de mais informações sobre a FIVirtual da Clínica Mater Prime. Sou paciente");

  return html`    <section id="unidades-home" class="py-5">
        <div class="container-lg position-relative js-slider-wrapper">
            ${filled(unidadesAcf?.titulo) ? html`<h2 class="text-center mb-5">${raw(unidadesAcf?.titulo)}</h2>` : ""}
            <div class="d-flex flex-nowrap flex-xl-wrap overflow-auto py-2 js-slider-track justify-content-xl-center" style="scroll-behavior: smooth; scrollbar-width: none;">
                ${unidades}
                <div class="item-slider flex-shrink-0">
                    <h3 class="text-center">${opt.fivirtual_titulo}</h3>
                    <div class="unidade-card">
                        ${imgUrl(opt.fivirtual_imagem) ? html`<img src="${imgUrl(opt.fivirtual_imagem)}" alt="${opt.fivirtual_titulo}" ${dims}class="unidade-bg" loading="lazy">` : ""}
                        <div class="unidade-overlay">
                            <div class="unidade-info">
                                <p class="text-white mb-3" style="font-size: 0.85rem; line-height: 1.3; opacity: 0.9;">
                                    ${raw(nl2br(opt.fivirtual_subtitulo))}
                                </p>
                                <div class="unidade-info-list mb-4">
                                    <span class="d-block text-white" style="font-size: 0.75rem;">
                                        <strong>Responsável técnico:</strong><br>
                                        ${raw(nl2br(opt.fivirtual_responsavel))}
                                    </span>
                                </div>
                            </div>
                           <div class="unidade-buttons">
                                ${filled(opt.fivirtual_link_botao) ? html`<a href="${opt.fivirtual_link_botao}" class="btn-unidade-solid w-100">
                                        ${opt.fivirtual_texto_botao}
                                        ${ARROW_NE}
                                    </a>` : ""}
<a href="#" data-bs-toggle="modal" data-bs-target="#modal_whatsapp" class="btn-unidade-outline w-100" data-cidade="FIVirtual" data-wadireto="${linkWaFiv}">
    Fale pelo Whatsapp
                                    ${WA_ICON_24}
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="unidades-mobile-controls d-flex d-xl-none align-items-center justify-content-between">
                <div class="unidades-pagination"></div>
                <div class="unidades-navigation d-flex align-items-center">
                    <button class="unidades-nav-btn js-btn-prev" type="button" aria-label="Unidade anterior">
                        ${CHEVRON_LEFT(28, "currentColor")}
                    </button>
                    <button class="unidades-nav-btn js-btn-next" type="button" aria-label="Próxima unidade">
                        ${CHEVRON_RIGHT(28, "currentColor")}
                    </button>
                </div>
            </div>
        </div>
    </section>`;
}
