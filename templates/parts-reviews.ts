import { html, raw, Raw, filled } from "@/lib/html";
import type { Dict } from "@/lib/types";
import { Ctx, CHEVRON_LEFT, CHEVRON_RIGHT } from "./shared";

const STAR = raw('<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="#Facc15"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>');

export function reviewCards(reviews: Dict[]): Raw[] {
  return reviews.map(
    (rev) => html`
                        <div class="item-slider flex-shrink-0 text-start js-depoimento-item" style="width: 380px; max-width: 85vw; scroll-snap-align: center;">
                            <div class="card-depoimento h-100">
                                <div class="d-flex justify-content-between align-items-center mb-1">
                                    <h3 class="nome-paciente m-0">${rev.author_name}</h3>
                                    <div class="stars d-flex gap-1">
                                        ${Array.from({ length: Number(rev.rating) || 0 }, () => STAR)}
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
  );
}

const mobileControls = (xlNone: boolean) => html`
            <div class="d-flex align-items-center justify-content-center gap-4 mt-2 mb-4 position-relative mx-auto px-4">
                <div class="depoimentos-pagination d-flex gap-2 me-auto me-xl-0"></div>
                <div class="d-flex gap-3${xlNone ? " d-xl-none" : ""}">
                    <button class="nav-btn-custom prev-btn js-btn-prev position-static" aria-label="Anterior">
                        ${CHEVRON_LEFT(30)}
                    </button>
                    <button class="nav-btn-custom next-btn js-btn-next position-static" aria-label="Próximo">
                        ${CHEVRON_RIGHT(30)}
                    </button>
                </div>
            </div>`;

const TRACK_STYLE = "scroll-behavior: smooth; scrollbar-width: none; scroll-snap-type: x mandatory;";

/** componentes/avaliacoes-sidebar.php */
export function avaliacoesSidebar(ctx: Ctx, b: Dict): Raw {
  const reviews: Dict[] = b?.reviews || [];
  let titulo = ctx.acf?.titulo_avaliacoes;
  if (!filled(titulo) && filled(b?.depoimentos?.titulo)) titulo = b.depoimentos.titulo;
  return html`
<div class="position-relative py-5 js-slider-wrapper">
    <div class="container-lg position-relative z-1">
        ${filled(titulo) ? html`<h2 class="titulo-depoimentos text-center mb-4">${raw(titulo)}</h2>` : ""}
<div class="position-relative">
            ${
              reviews.length
                ? html`
        <div class="d-flex align-items-center justify-content-between mb-4">
            <div class="d-flex flex-nowrap overflow-auto js-slider-track gap-4 px-2 w-100 align-items-center" style="${TRACK_STYLE}">
                ${reviewCards(reviews)}
            </div>
        </div>
        ${mobileControls(false)}`
                : ""
            }
        </div>
    </div>
</div>`;
}

/** componentes/avaliacoes-unidades.php */
export function avaliacoesUnidades(b: Dict): Raw {
  const reviews: Dict[] = b?.reviews || [];
  return html`
<div class="position-relative js-slider-wrapper">
    <div class="container-lg position-relative z-1">
        ${
          reviews.length
            ? html`
            <div class="d-flex align-items-center justify-content-between">
                <button class="nav-btn-custom prev-btn js-btn-prev btn-overlay-trat-left d-none d-xl-flex" aria-label="Anterior">
                    ${CHEVRON_LEFT(40)}
                </button>
                <div class="d-flex flex-nowrap overflow-auto js-slider-track gap-4 px-2 w-100 align-items-center" style="${TRACK_STYLE}">
                    ${reviewCards(reviews)}
                </div>
                <button class="nav-btn-custom next-btn js-btn-next btn-overlay-trat-right d-none d-xl-flex" aria-label="Próximo">
                    ${CHEVRON_RIGHT(40)}
                </button>
            </div>
            ${mobileControls(true)}`
            : ""
        }
    </div>
</div>`;
}

/** componentes/avaliacoes-regiao.php */
export function avaliacoesRegiao(b: Dict): Raw {
  const reviews: Dict[] = b?.reviews || [];
  return html`
<div class="position-relative py-5 js-slider-wrapper">
    <div class="container-lg position-relative z-1">
            <h2 class="titulo-depoimentos text-center mb-4">O que falam sobre a Mater</h2>
<div class="position-relative">
            ${
              reviews.length
                ? html`
        <div class="d-flex align-items-center justify-content-between mb-4">
                <button class="nav-btn-custom prev-btn js-btn-prev d-none d-xl-flex position-static mx-2 flex-shrink-0" aria-label="Anterior">
                    ${CHEVRON_LEFT(40)}
                </button>
                <div class="d-flex flex-nowrap overflow-auto js-slider-track gap-4 px-2 w-100 align-items-center" style="${TRACK_STYLE}">
                    ${reviewCards(reviews)}
                </div>
                <button class="nav-btn-custom next-btn js-btn-next d-none d-xl-flex position-static mx-2 flex-shrink-0" aria-label="Próximo">
                    ${CHEVRON_RIGHT(40)}
                </button>
            </div>
            ${mobileControls(true)}`
                : ""
            }
        </div>
    </div>
</div>`;
}

/* componentes/playlist-youtube.php */
export function playlistYoutube(b: Dict): Raw {
  if (!b || !filled(b.playlist_id)) return raw("");
  const videos: Dict[] = b.videos || [];
  return html`
<section id="secao-canal-youtube" class="py-5 overflow-hidden">
    <div class="container-lg">
        <div class="text-center mb-4 mb-md-5 mx-auto" style="max-width: 780px;">
            <h2 class="mb-2">
                ${b.titulo}
            </h2>
            ${filled(b.subtitulo) ? html`<p class="text-muted fs-6 m-0" style="line-height: 1.6;">
                    ${b.subtitulo}
                </p>` : ""}
        </div>
        <div class="position-relative js-slider-wrapper">
            <div class="d-flex flex-nowrap overflow-auto js-slider-track gap-3 gap-md-4 align-items-center py-2 px-1 custom-scrollbar" style="scroll-behavior: smooth; scroll-snap-type: x mandatory;">
                ${videos.map((v, i) => html`
                    <div class="item-yt-card item-slider flex-shrink-0 ${i === 0 ? "active" : ""}" style="width: 380px; max-width: 82vw; scroll-snap-align: center;">
                        <div class="card-yt-inner">
                            <a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" class="yt-thumb-wrapper d-block position-relative rounded-4 overflow-hidden shadow-sm">
                                <img src="${v.thumb}" alt="${v.title}" class="w-100 object-fit-cover" style="aspect-ratio: 16/9;">
                                <div class="yt-play-overlay position-absolute top-50 start-50 translate-middle">
                                    <svg width="64" height="64" viewBox="0 0 68 48" fill="none">
                                        <path d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79 0 34 0 34 0S12.21 0 6.9 1.55c-2.93.78-4.63 3.26-5.42 6.19C0 13.05 0 24 0 24s0 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 48 34 48 34 48s21.79 0 27.1-1.55c2.93-.78 4.64-3.26 5.42-6.19C68 34.95 68 24 68 24s0-10.95-1.48-16.26z" fill="#ffffff" fill-opacity="0.95"/>
                                        <path d="M45 24L27 14v20l18-10z" fill="var(--color-primary)"/>
                                    </svg>
                                </div>
                            </a>
                            <div class="pt-3">
                                <a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" class="text-decoration-none">
                                    <h3 class="yt-video-title fs-6 fw-medium m-0 text-truncate-2">
                                        ${v.title}
                                    </h3>
                                </a>
                            </div>
                        </div>
                    </div>`)}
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
</section>`;
}
