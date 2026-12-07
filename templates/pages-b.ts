import { html, raw, Raw, filled, esc, nl2br } from "@/lib/html";
import { imgTag } from "@/lib/img";
import type { Dict, PostSummary } from "@/lib/types";
import { Ctx, ARROW_NE, CHEVRON_LEFT, CHEVRON_RIGHT } from "./shared";
import { bannerUnidades, cta2, programas, especialistaCard, relCard } from "./parts";
import { avaliacoesUnidades, playlistYoutube } from "./parts-reviews";

/* page-unidades.php */
export function pageUnidades(ctx: Ctx): Raw {
  const opt = ctx.opt;
  const a = ctx.acf || {};
  const B = ctx.blocks;
  const slug = ctx.post?.slug || "";
  let uid = "1";
  let unidadeAtual = "";
  if (slug.includes("sp")) {
    uid = "1";
    unidadeAtual = "São Paulo";
  } else if (slug.includes("nordeste")) {
    uid = "2";
    unidadeAtual = "Nordeste";
  } else if (slug.includes("sorocaba")) {
    uid = "3";
    unidadeAtual = "Sorocaba";
  }
  const titulo = filled(opt[`titulo_unidade_${uid}`]) ? opt[`titulo_unidade_${uid}`] : ctx.title;
  const endereco = opt[`endereco_${uid}`] || "";
  const responsavel = opt[`responsavel_${uid}`] || "";
  const horario = opt[`horario_${uid}`] || "";
  const telefone = opt[`telefone_${uid}`] || "";
  const whatsapp = opt[`whatsapp_${uid}`] || "";
  let tituloAval = a.titulo_avaliacoes;
  if (!filled(tituloAval)) {
    tituloAval = filled(a.depoimentos_home?.titulo) ? a.depoimentos_home.titulo : "Avaliações dos <strong>nossos pacientes</strong>";
  }

  // Galeria (galeria_1..20 -> imagem ou 1º valor do grupo)
  const galeria: unknown[] = [];
  for (let i = 1; i <= 20; i++) {
    const g = a[`galeria_${i}`];
    if (g && filled(g.imagem)) galeria.push(g.imagem);
    else if (g && typeof g === "object") {
      const first = Object.values(g)[0] as unknown;
      if (first && typeof first === "object" && "url" in (first as object)) galeria.push(first);
      else if (first && typeof first === "string") galeria.push(first);
    }
  }

  const eq: Dict = B.equipe_unidades || {};
  const medicos: Dict[] = eq.medicos || [];
  const cats: string[] = eq.categorias || [];
  const tituloEquipe = a.titulo_equipe || `Nossa Equipe na <strong>Unidade ${ctx.title}</strong>`;

  const trat: PostSummary[] = B.tratamentos_unidade?.items || [];

  return html`
<main id="page-especialidades">
    ${bannerUnidades(ctx)}
<section class="sessao-avaliacoes-unidade py-5 position-relative overflow-hidden js-slider-wrapper">
    <div class="container-lg position-relative z-1">
        ${filled(tituloAval) ? html`<h2 class="titulo-depoimentos text-center" style="font-weight:100">
                ${raw(tituloAval)}
            </h2>` : ""}
        <div class="position-relative" id="depoimentos-home">
                ${avaliacoesUnidades(B.avaliacoes_unidades)}
                    <p class="text-center"><a href="${ctx.home("/agendar-primeira-consulta/")}" class="btn-agendar-header position-relative z-2 d-inline-flex text-center">
            Dê o primeiro passo rumo ao seu sonho
           ${ARROW_NE}
        </a></p>
                </div>
    </div>
</section>
<section id="especialistas-unidade" class="pt-5">
    <div class="container-lg" id="especialistas-unidade">
        <div class="text-center mb-5 max-w-800 mx-auto">
            <h2 class="titulo-secao-esp mb-3">${raw(tituloEquipe)}</h2>
        </div>
        ${
          cats.length
            ? html`<div class="filtros-especialistas js-filtros-esp d-md-flex d-grid gap-md-5 justify-content-center" style="scrollbar-width: none;">
                ${cats.map((cat, i) => html`<button class="btn-filtro-esp flex-shrink-0 ${i === 0 ? "active" : ""}" data-filter="${cat}">
                        ${cat}
                    </button>`)}
            </div>`
            : ""
        }
        ${
          medicos.length
            ? html`<div class="position-relative" id="wrapper-especialistas">
            <div id="track-especialistas" class="d-flex flex-nowrap overflow-auto py-3 gap-3 px-md-2" style="scroll-behavior: smooth; scrollbar-width: none;">
                ${medicos.map((doc) => especialistaCard(doc, { jamilly: false, alwaysAgende: true }))}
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
        </div>`
            : raw('<p class="text-center text-muted mt-4">Nenhum especialista cadastrado para esta unidade no momento.</p>')
        }
    </div>
</section>
<section class="pt-5">
    <div class="container-lg">
        <div class="bg-light rounded-4 p-4 p-md-5" style="background-color: #f8f9fc !important;">
            <h2 class="mb-4">
                <strong style="font-weight: 700;">${titulo}</strong>
            </h2>
            <div class="row gy-4 align-items-stretch">
                <div class="col-lg-6">
                    <div class="card-info-unidade h-100 p-4 p-xl-5 rounded-4 d-flex flex-column justify-content-center text-white"
                         style="background:linear-gradient(90deg, #6975DD 0%, #7355B0 100%)">
                        <ul class="list-unstyled mb-4 d-flex flex-column gap-3 gap-xl-4">
                            ${endereco ? html`<li class="d-flex align-items-start gap-3">
                                <div class="icon-wrapper mt-1 flex-shrink-0 bg-white rounded-circle d-flex align-items-center justify-content-center" style="width: 24px; height: 24px;">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--color-secondary)"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                                </div>
                                <div>
                                    <strong>Endereço:</strong> ${raw(endereco)}
                                </div>
                            </li>` : ""}
                            ${responsavel ? html`<li class="d-flex align-items-start gap-3">
                                <div class="icon-wrapper mt-1 flex-shrink-0 bg-white rounded-circle d-flex align-items-center justify-content-center" style="width: 24px; height: 24px;">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--color-secondary)"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                                </div>
                                <div>
                                    <strong>Responsável técnico:</strong><br>
                                    ${raw(nl2br(esc(responsavel)))}
                                </div>
                            </li>` : ""}
                            ${horario ? html`<li class="d-flex align-items-start gap-3">
                                <div class="icon-wrapper mt-1 flex-shrink-0 bg-white rounded-circle d-flex align-items-center justify-content-center" style="width: 24px; height: 24px;">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--color-secondary)"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
                                </div>
                                <div>
                                    <strong>Horário de atendimento:</strong> ${raw(horario)}
                                </div>
                            </li>` : ""}
                            ${telefone ? html`<li class="d-flex align-items-start gap-3">
                                <div class="icon-wrapper mt-1 flex-shrink-0 bg-white rounded-circle d-flex align-items-center justify-content-center" style="width: 24px; height: 24px;">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--color-secondary)"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
                                </div>
                                <div>
                                    <strong>Telefone:</strong> ${telefone}
                                </div>
                            </li>` : ""}
                        </ul>
                        ${whatsapp ? html`<div class="mt-auto pt-3 border-top" style="border-color: rgba(255,255,255,0.2) !important;">
                            <a href="#" data-bs-toggle="modal" data-bs-target="#modal_whatsapp" class="btn text-white rounded-pill px-4 py-2 d-inline-flex align-items-center gap-2 transition-all hover-opacity" style="border: 1px solid rgba(255,255,255,0.5); font-size: 0.9rem;">
                                Fale conosco pelo Whatsapp
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                            </a>
                        </div>` : ""}
                    </div>
                </div>
                <div class="col-lg-6">
                    ${
                      galeria.length
                        ? html`<div class="position-relative h-100 js-slider-wrapper overflow-hidden">
                            <div class="d-flex h-100 gap-3 js-slider-track overflow-auto" style="scroll-snap-type: x mandatory; scrollbar-width: none;">
                                ${galeria.map((img) => html`
                                    <div class="item-slider flex-shrink-0 h-100 rounded-4 overflow-hidden" style="scroll-snap-align: center; width: 85%; max-height: 400px;">
                                        ${imgTag(img, "large", { alt: "Galeria Unidade", class: "w-100 h-100 object-fit-cover", loading: "lazy", decoding: "async", sizes: "(max-width: 767px) 85vw, 520px" }, ctx.title)}
                                    </div>`)}
                            </div>
                            <button class="position-absolute top-50 start-0 translate-middle-y btn text-white border-0 bg-transparent js-btn-prev" aria-label="Anterior" style="background: rgba(0,0,0,0.2) !important; padding: 10px; border-radius: 0 10px 10px 0;">
                                ${CHEVRON_LEFT(24, "currentColor")}
                            </button>
                            <button class="position-absolute top-50 end-0 translate-middle-y btn text-white border-0 bg-transparent js-btn-next" aria-label="Próximo" style="background: rgba(0,0,0,0.2) !important; padding: 10px; border-radius: 10px 0 0 10px;">
                                ${CHEVRON_RIGHT(24, "currentColor")}
                            </button>
                            <div class="d-flex justify-content-center gap-2 position-absolute bottom-0 start-50 translate-middle-x mb-3 unidades-pagination"></div>
                        </div>`
                        : raw('<div class="h-100 bg-white rounded-4 d-flex align-items-center justify-content-center text-muted p-5 border">Nenhuma imagem cadastrada na galeria desta unidade.</div>')
                    }
                </div>
            </div>
        </div>
    </div>
</section>
${programas(ctx, B.programas)}
${playlistYoutube(B.playlist_youtube)}
${
  trat.length
    ? html`<section class="py-5 section-tratamentos-carrossel">
    <div class="container-lg">
        <h2 class="text-center mb-5 style-titulo-tratamentos">
            Tratamentos realizados pela <strong style="font-weight: 700;">Unidade ${unidadeAtual}</strong>
        </h2>
        <div class="position-relative px-md-5 js-slider-wrapper">
            <div class="d-flex gap-3 overflow-auto py-3 js-slider-track" style="scroll-snap-type: x mandatory; scrollbar-width: none;">
                ${trat.map(relCard).filter(Boolean)}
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
</section>`
    : ""
}
${cta2(ctx, B.cta2)}
</main>`;
}
