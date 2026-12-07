import { html, raw, Raw, filled } from "@/lib/html";
import { imgTag, imgUrl } from "@/lib/img";
import type { Dict } from "@/lib/types";
import { Ctx, CHEVRON_LEFT, CHEVRON_RIGHT } from "./shared";
import { bannerInternas, cta2 } from "./parts";

const NAV = html`<button class="position-absolute top-50 start-0 translate-middle-y btn p-0 border-0 js-btn-prev d-none d-md-block color-primary" aria-label="Anterior">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M15 18l-6-6 6-6"/></svg>
                </button>
                <button class="position-absolute top-50 end-0 translate-middle-y btn p-0 border-0 js-btn-next d-none d-md-block color-primary"  aria-label="Próximo">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 18l6-6-6-6"/></svg>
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
                </div>`;

function mediaCards(items: Dict[], icon: Raw): Raw[] {
  return items.map((item) => html`
                        <div class="item-slider flex-shrink-0" style="scroll-snap-align: start;">
                            <div class="card-media">
                                ${icon}
                                <div class="card-media-img-wrapper">
                                    <div class="card-media-bg-circle"></div>
                                    ${imgTag(item.imagem, "medium", { alt: item.titulo_link, loading: "lazy", decoding: "async", sizes: "220px" }, "")}
                                </div>
                                <a href="${item.link}" class="btn-material" target="_blank">
                                    ${item.titulo_link}
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                                </a>
                            </div>
                        </div>`);
}

const titulo = (intro: Dict, center = false) => html`<h2 class="titulo-secao-materiais${center ? " text-center" : ""}">
                ${filled(intro.icone) ? html`<img src="${imgUrl(intro.icone)}" alt="Ícone">` : ""}
                ${intro.titulo}
            </h2>`;

/* page-materiais-gratuitos.php */
export function pageMateriais(ctx: Ctx): Raw {
  const a = ctx.acf || {};
  const m: Dict = ctx.blocks.materiais || {};
  const ebookIntro = a.materiais_ebook_introducao;
  const podcastIntro = a.materiais_podcast_introducao;
  const webinarIntro = a.materiais_webinar_introducao;
  const ebooks: Dict[] = m.ebooks || [];
  const videos: Dict[] = ctx.blocks.yt_canal || [];
  // o título do banner é aplicado para esse template ("E-books")
  return html`
<main id="page-materiais">
    ${bannerInternas(ctx)}
    <section class="pt-5">
        <div class="container-lg text-center">
            <div class="row justify-content-center">
                <div class="col-12 col-md-10 col-lg-8">
                    <div class="conteudo-interno fs-5">
                        ${raw(ctx.post?.content)}
                    </div>
                </div>
            </div>
        </div>
    </section>
    ${
      ebookIntro && filled(ebookIntro.titulo)
        ? html`<section class="secao-materiais bg-light">
        <div class="container-lg">
            ${titulo(ebookIntro, true)}
            ${
              ebooks.length
                ? html`<ul class="nav-tabs-materiais" id="tab-ebooks" role="tablist">
                ${ebooks.map((g, i) => html`
                    <li class="nav-item" role="presentation">
                        <button class="nav-link ${i === 0 ? "active" : ""}" 
                                id="tab-${raw(g.slug)}" 
                                data-bs-toggle="tab" 
                                data-bs-target="#pane-${raw(g.slug)}" 
                                type="button"
                                role="tab" 
                                aria-selected="${i === 0 ? "true" : "false"}">
                            ${g.nome}
                        </button>
                    </li>`)}
            </ul>
            <div class="tab-content" id="myTabContent">
                ${ebooks.map((g, i) => html`
                    <div class="tab-pane fade ${i === 0 ? "show active" : ""}" id="pane-${raw(g.slug)}" role="tabpanel" tabindex="0">
                        <div class="row row-cols-1 row-cols-md-2 row-cols-lg-4 gy-4 justify-content-center">
                            ${(g.itens || []).map((doc: Dict) => html`
                                <figure class="col text-center d-flex justify-content-center">
                                    <div class="card-ebook">
                                        <div class="card-ebook-img-wrapper">
                                            <a href="${doc.link}" target="_blank" title="${doc.titulo_link}">
                                                ${imgTag(doc.imagem, "medium_large", { alt: doc.titulo_link, loading: "lazy", decoding: "async", sizes: "(max-width: 767px) 70vw, 260px" }, ctx.title)}
                                            </a>
                                            <div class="card-ebook-icon">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                                            </div>
                                        </div>
                                        <a href="${doc.link}" target="_blank" class="btn-material mt-auto">
                                            ${doc.titulo_link}
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                                        </a>
                                    </div>
                                </figure>`)}
                        </div>
                    </div>`)}
            </div>`
                : ""
            }
        </div>
    </section>`
        : ""
    }
    ${
      podcastIntro && filled(podcastIntro.titulo)
        ? html`<section class="secao-materiais">
        <div class="container-lg">
            ${titulo(podcastIntro)}
            <div class="position-relative px-md-5 js-slider-wrapper">
                <div class="d-flex gap-4 overflow-auto py-3 js-slider-track px-2" style="scroll-snap-type: x mandatory; scrollbar-width: none;">
                    ${mediaCards(m.podcasts || [], raw('<svg class="card-media-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>'))}
                </div>
                ${NAV}
            </div>
        </div>
    </section>`
        : ""
    }
<section id="secao-canal-youtube" class="py-5 overflow-hidden">
    <div class="container-lg">
        <div class="text-center mb-4 mb-md-5 mx-auto" style="max-width: 780px;">
            <h2 class="fw-bold mb-2" style="font-size: 2.1rem; color: var(--color-primary);">
                Nossos últimos vídeos
            </h2>
                <p class="text-muted fs-6 m-0" style="line-height: 1.6;">
                    Acompanhe as novidades e informações no nosso canal do YouTube.
                </p>
        </div>
        <div class="position-relative px-md-5 js-slider-wrapper">
                <div class="d-flex gap-4 overflow-auto py-3 js-slider-track px-2" style="scroll-snap-type: x mandatory; scrollbar-width: none;">
                ${videos.map((v, i) => html`
                    <div class="item-slider item-yt-card flex-shrink-0 js-yt-item ${i === 0 ? "active" : ""}" style="width: 380px; max-width: 82vw; scroll-snap-align: start;">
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
                                    <h3 class="yt-video-title fs-6 fw-medium m-0 text-truncate-2" style="color: var(--color-text); line-height: 1.45;">
                                        ${v.title}
                                    </h3>
                                </a>
                            </div>
                        </div>
                    </div>`)}
                <div style="flex: 0 0 20px;"></div>
            </div>
           ${NAV}
        </div>
    </div>
</section>
    ${
      webinarIntro && filled(webinarIntro.titulo)
        ? html`<section class="secao-materiais">
        <div class="container-lg">
            ${titulo(webinarIntro)}
            <div class="position-relative px-md-5 js-slider-wrapper">
                <div class="d-flex gap-4 overflow-auto py-3 js-slider-track px-2" style="scroll-snap-type: x mandatory; scrollbar-width: none;">
                    ${mediaCards(m.webinars || [], raw('<svg class="card-media-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>'))}
                </div>
                ${NAV}
            </div>
        </div>
    </section>`
        : ""
    }
    ${cta2(ctx, ctx.blocks.cta2)}
</main>`;
}
