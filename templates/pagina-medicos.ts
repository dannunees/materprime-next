import { html, raw, Raw, filled } from "@/lib/html";
import { wpImage, isImg, imgUrl } from "@/lib/img";
import type { Dict, PostSummary } from "@/lib/types";
import { Ctx, WA_PATH } from "./shared";
import { bannerInternas, bannerDestaque, cta2, relCard } from "./parts";
import { avaliacoesUnidades, playlistYoutube } from "./parts-reviews";
import { CHEVRON_LEFT, CHEVRON_RIGHT } from "./shared";

/* pagina-medicos.php */
export function paginaMedicos(ctx: Ctx): Raw {
  const a = ctx.acf || {};
  const B = ctx.blocks;
  const nome = ctx.title;
  const cargo = a.especialidade_cargo || "Reprodução Humana";
  const crm = a.crm_medico || "CRM 119789/SP";
  const categoria = a.categoria;
  const thumb = ctx.post?.thumb;
  const diferenciais = [1, 2, 3, 4, 5].map((i) => a[`diferenciais_${i}`]).filter((x) => filled(x));
  const banner = a.banner_inicial;
  const reviews: Dict[] = B.reviews?.reviews || [];
  const preposicao = nome.trim().toLowerCase().startsWith("dra") ? "da" : "do";
  const pronome = nome.trim().toLowerCase().startsWith("dra") ? "a" : "o";
  const trat: PostSummary[] = B.tratamentos?.items || [];

  const foto = thumb && isImg(thumb)
    ? thumb.ID
      ? wpImage(thumb, "large", { alt: nome, class: "w-100 h-100 object-fit-cover", "data-no-lazy": "1", loading: "eager", decoding: "async", fetchpriority: "high" }, nome)
      : html`<img src="${imgUrl(thumb)}" alt="${nome}" class="w-100 h-100 object-fit-cover" data-no-lazy="1" loading="eager" fetchpriority="high">`
    : raw("");

  return html`
<main id="page-medico-single">
${!filled(banner?.imagem_desktop) ? bannerInternas(ctx) : bannerDestaque(ctx)}
    <section class="section-medico-hero my-5">
        <div class="container-lg">
                    <div class="row g-4 align-items-center">
                        <div class="col-12 col-md-4">
                            <div class="card-medico-foto position-relative overflow-hidden shadow-sm">
                                ${foto}
                                <div class="position-absolute bottom-0 start-0 w-100 p-3 text-white box">
                                    <h2 class="fs-5 fw-bold m-0 color-white">${nome}</h2>
                                    <p class="small m-0 opacity-75">${cargo}</p>
                                    <p class="small m-0 opacity-75">${crm}</p>
                                        <p class="small m-0 opacity-75">${B.medico_unidade || ""}</p>
                                </div>
                            </div>
                        </div>
                        <div class="col-12 col-md-8">
                            <div class="content-bio text-secondary lh-lg" style="font-size: 0.95rem;">
                                ${raw(ctx.post?.content)}
                                ${
                                  categoria === "reproducao_humana" || categoria === "Especialistas em reprodução humana"
                                    ? html`<div class="mt-4 pt-2">
                                        <a href="#" data-bs-toggle="modal" data-bs-target="#modal_whatsapp" class="btn-agendar-header d-inline-flex align-items-center px-4 py-3 text-center text-decoration-none">
                                            Agende uma consulta com ${pronome} ${nome}
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="white" class="ms-2">
                                                <path d="${WA_PATH}"/>
                                            </svg>
                                        </a>
                                    </div>`
                                    : ""
                                }
                            </div>
                        </div>
                    </div>
            </div>
        </section>   
${
  reviews.length
    ? html`<section class="sessao-avaliacoes-unidade py-5 position-relative overflow-hidden js-slider-wrapper">
        <div class="container-lg position-relative z-1">
            <h2 class="titulo-depoimentos text-center">
                Avaliações dos pacientes ${preposicao} ${nome}
            </h2>
            <div class="position-relative" id="depoimentos-home">
                ${avaliacoesUnidades(B.reviews)}
                <p class="text-center">
                    <a href="${ctx.home("/agendar-primeira-consulta/")}" class="btn-agendar-header position-relative z-2 d-inline-flex text-center">
                        Dê o primeiro passo rumo ao seu sonho
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"> 
                            <line x1="7" y1="17" x2="17" y2="7"></line> 
                            <polyline points="7 7 17 7 17 17"></polyline> 
                        </svg>
                    </a>
                </p>
            </div>
        </div>
    </section>`
    : ""
}
     ${playlistYoutube(B.playlist_youtube)}
    ${
      diferenciais.length
        ? html`<section class="section-diferenciais py-5" style="background-color: #FAF6FB;">
    <div class="container-lg">
        <h2 class="text-center fw-bold">Diferenciais</h2>
        <div class="position-relative js-slider-wrapper">
            <div class="d-flex gap-4 overflow-auto pb-4 js-slider-track custom-scrollbar" style="scroll-snap-type: x mandatory;">
                ${diferenciais.map((item, idx) => {
                  const count = idx + 1;
                  const n = count > 5 ? 5 : count;
                  return html`
                    <div class="card-diferencial-wrap item-slider flex-shrink-0" style="scroll-snap-align: center;">
                        <div class="card-diferencial">
                            <div class="card-diferencial__icon">
                                <img src="https://materprime.com.br/wp-content/uploads/2026/08/diferenciais-${n}.webp" alt="Diferencial ${count}" width="40" height="40" loading="lazy">
                            </div>
                            <div class="card-diferencial__body">
                                <p class="m-0">${item}</p>
                            </div>
                        </div>
                    </div>`;
                })}
            </div>
            <button class="nav-btn-custom prev-btn js-btn-prev btn-overlay-trat-left d-none d-xl-flex" aria-label="Anterior">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="2.5"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
            <button class="nav-btn-custom next-btn js-btn-next btn-overlay-trat-right d-none d-xl-flex" aria-label="Próximo">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="2.5"><path d="M9 18l6-6-6-6"/></svg>
            </button>
            <div class="d-flex justify-content-center gap-2 mt-4 unidades-pagination"></div>
        </div>
    </div>
</section>`
        : ""
    }
${
  trat.length
    ? html`<section class="pt-5 section-carrossel-relacionadas">
    <div class="container-lg">
        <h2 class="text-center style-titulo-carrossel">
            Tratamentos realizados pela Unidade <strong style="font-weight: 700;">${B.tratamentos?.nome_unidade}</strong>
        </h2>
        <div class="position-relative js-slider-wrapper">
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
${
  String(B.instagram_feed || "").trim()
    ? html`<section class="pt-5">
        <div class="container-lg">
            <h2 class="mt-5 text-center">${nome} no Instagram</h2>
            ${raw(B.instagram_feed)}
        </div>
    </section>`
    : ""
}
    ${cta2(ctx, B.cta2)}
</main>`;
}
