import { html, raw, Raw, filled, stripTags } from "@/lib/html";
import { dimsAttr, imgUrl, isImg } from "@/lib/img";
import type { Dict } from "@/lib/types";
import { Ctx, WA_PATH } from "./shared";
import { cta2 } from "./parts";
import { INLINE_SCRIPTS } from "./inline-scripts";

/* page-fertilizando-sonhos.php */
export function pageFertilizando(ctx: Ctx): Raw {
  const a = ctx.acf || {};
  const deskV = a.fs_hero_imagem;
  const desk = imgUrl(deskV);
  const mob = imgUrl(a.imagem_de_fundo_casal_mobile) || desk;
  const dims = isImg(deskV) && deskV.width && deskV.height ? raw(` width="${deskV.width}" height="${deskV.height}"`) : raw("");
  const videoUrl: string = a.fs_sobre_video_url || "";
  const ytId = (videoUrl.match(/[\?\&]v=([^\?\&]+)/) || [])[1] || "";
  const medicos: Dict[] = ctx.blocks.fs_medicos?.items || [];
  const first2 = (t: string) => {
    const p = t.split(" ");
    return `${p[0] ?? ""} ${p[1] ?? ""}`;
  };
  return html`
<main id="page-fiv-sonhos">
    <section class="banner-unidade position-relative d-flex flex-column-reverse flex-md-row align-items-center">
        ${
          desk
            ? html`<picture class="banner-unidade__bg">
                <source media="(max-width: 767px)" srcset="${mob}"${dimsAttr(a.imagem_de_fundo_casal_mobile || deskV)}>
                <img src="${desk}" alt="${stripTags(a.fs_hero_titulo)}" class="w-100 h-100 object-fit-cover" ${dims} data-no-lazy="1" loading="eager" fetchpriority="high">
            </picture>`
            : ""
        }
        <div class="container position-relative z-index-2 py-md-5 py-3">
            <div class="row">
                <div class="col-12 col-md-7">
                    <h1 class="banner-unidade__title mb-4 color-primary" style="font-weight: 600;">
                        ${raw(a.fs_hero_titulo)}
                    </h1>
                    <div class="mb-4 fs-6" style="color: var(--color-primary)">
                        ${raw(a.fs_hero_texto)}
                    </div>
                    ${
                      filled(a.fs_hero_btn_url)
                        ? html`<a href="${a.fs_hero_btn_url}" class="btn-agendar-header d-inline-flex px-4 py-3">
                            ${a.fs_hero_btn_texto}
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ms-2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                        </a>`
                        : ""
                    }
                </div>
            </div>
        </div>
    </section>
    <section class="py-5 mt-4">
        <div class="container-lg">
            <div class="row">
                <div class="col-12">
                    <h2 class="mb-4 fs-2">${raw(a.fs_sobre_titulo)}</h2>
                    <div class="mb-4">
                        ${raw(a.fs_sobre_texto)}
                    </div>
                    ${
                      filled(videoUrl)
                        ? html`<div class="mt-5 rounded-4 overflow-hidden position-relative shadow-sm bg-dark">
                            <a href="#" class="d-block position-relative js-open-yt-modal" data-bs-toggle="modal" data-bs-target="#modal_video_youtube" data-video-url="${videoUrl.replace("watch?v=", "embed/")}">
                                <img src="https://img.youtube.com/vi/${ytId}/maxresdefault.jpg" alt="Vídeo FIV" class="w-100 object-fit-cover" style="aspect-ratio: 16/9;" loading="lazy">
                                <div class="position-absolute top-50 start-50 translate-middle">
                                    <svg width="70" height="70" viewBox="0 0 68 48" fill="none">
                                        <path d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79 0 34 0 34 0S12.21 0 6.9 1.55c-2.93.78-4.63 3.26-5.42 6.19C0 13.05 0 24 0 24s0 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 48 34 48 34 48s21.79 0 27.1-1.55c2.93-.78 4.64-3.26 5.42-6.19C68 34.95 68 24 68 24s0-10.95-1.48-16.26z" fill="#ffffff" fill-opacity="0.95"/>
                                        <path d="M45 24L27 14v20l18-10z" fill="#794D74"/>
                                    </svg>
                                </div>
                            </a>
                        </div>`
                        : ""
                    }
            ${
              medicos.length
                ? html`<div class="position-relative js-slider-wrapper mt-5">
                <div class="d-flex flex-nowrap flex-lg-wrap gap-4 overflow-auto pb-4 js-slider-track" style="scroll-snap-type: x mandatory; scrollbar-width: none;">
                    ${medicos.map((m) => html`
                        <div class="item-slider flex-shrink-0 w-100" style="scroll-snap-align: start;">
                            <div class="row medico-card-fs align-items-stretch m-0">
                                <div class="col-12 col-lg-4 p-0 ps-lg-0 pe-lg-3">
                                    <div class="medico-fs-foto">
                                        ${m.thumb ? html`<img src="${imgUrl(m.thumb, "large")}" alt="${m.title}" loading="lazy">` : ""}
                                        <div class="medico-fs-overlay">
                                            <h3 class="fs-5 fw-bold text-white mb-0">${raw(m.title)}</h3>
                                            ${filled(m.acf?.crm_medico) ? html`<p class="mb-0" style="font-size: 0.8rem; opacity: 0.8;">${m.acf.crm_medico}</p>` : ""}
                                        </div>
                                    </div>
                                </div>
                                <div class="col-12 col-lg-8 p-3 p-md-4 d-flex flex-column justify-content-center">
                                    <h2 class="mb-4 color-primary">${m.titulo_formatado}</h2>
                                    <div class="mb-md-4" style="color: var(--color-text);">
                                        ${raw(m.acf?.texto)}
                                    </div>
                                    <div class="d-flex flex-wrap gap-md-3 mt-auto">
                                        <a href="#" data-bs-toggle="modal" data-bs-target="#modal_whatsapp" class="btn-agendar-header">
                                            Agende com ${raw(first2(m.title))}
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="white">
                                                <path d="${WA_PATH}"/>
                                            </svg>
                                        </a>
                                        <a href="${m.link}" class="btn-medico-outline">
                                            Conheça ${raw(first2(m.title))}
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>`)}
                </div>
                <div class="d-flex d-md-none align-items-center justify-content-center gap-4 mt-2 mb-4 position-relative mx-auto px-4">
            <div class="depoimentos-pagination d-flex gap-2 me-auto me-xl-0"><button class="unidades-dot active" aria-label="Slide 1"></button><button class="unidades-dot" aria-label="Slide 2"></button><button class="unidades-dot" aria-label="Slide 3"></button><button class="unidades-dot" aria-label="Slide 4"></button><button class="unidades-dot" aria-label="Slide 5"></button><button class="unidades-dot" aria-label="Slide 6"></button><button class="unidades-dot" aria-label="Slide 7"></button></div>
            <div class="d-flex gap-3">
                <button class="nav-btn-custom prev-btn js-btn-prev position-static" aria-label="Anterior">
                    <svg width="30" height="30" viewBox="0 0 24 24" fill="none"><path d="M15.41 7.41L14 6L8 12L14 18L15.41 16.59L10.83 12L15.41 7.41Z" fill="var(--color-primary)"></path></svg>
                </button>
                <button class="nav-btn-custom next-btn js-btn-next position-static" aria-label="Próximo">
                    <svg width="30" height="30" viewBox="0 0 24 24" fill="none"><path d="M10 6L8.59 7.41L13.17 12L8.59 16.59L10 18L16 12L10 6Z" fill="var(--color-primary)"></path></svg>
                </button>
            </div>
        </div>
            </div>`
                : ""
            }
                </div>
            </div>
        </div>
    </section>
    ${cta2(ctx, ctx.blocks.cta2)}
</main>
<div class="modal fade" id="modal_video_youtube" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content bg-dark border-0">
            <div class="modal-header border-0 pb-0">
                <button type="button" class="btn-close btn-close-white ms-auto" data-bs-dismiss="modal" aria-label="Fechar"></button>
            </div>
            <div class="modal-body p-3">
                <div class="ratio ratio-16x9">
                    <iframe id="iframe-youtube" src="" allow="autoplay; encrypted-media" allowfullscreen></iframe>
                </div>
            </div>
        </div>
    </div>
</div>
<script>${raw(INLINE_SCRIPTS.fertilizando)}</script>`;
}
