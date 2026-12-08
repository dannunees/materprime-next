import { html, raw, Raw, filled, stripTags } from "@/lib/html";
import { dimsAttr, imgUrl, isImg } from "@/lib/img";
import type { Dict, PostSummary } from "@/lib/types";
import { Ctx, CHEVRON_LEFT, CHEVRON_RIGHT } from "./shared";
import { bannerInternas, bannerDestaque, bannerContent, sidebarLinks, cta2, ctaHome, cta3, galeria, equipe, programas } from "./parts";
import { avaliacoesSidebar, playlistYoutube } from "./parts-reviews";

/* page-tratamentos.php */
export function pageTratamentos(ctx: Ctx): Raw {
  const items: PostSummary[] = ctx.blocks.tratamentos_filhas?.items || [];
  const banner = ctx.acf?.banner_inicial;
  return html`
<main id="page-especialidades">
    ${!filled(banner?.imagem_desktop) ? bannerInternas(ctx) : bannerDestaque(ctx)}
    <section id="tratamentos-home" class="py-5">
        <div class="container-lg">
            <div class="row g-4 gy-5">
                <div class="col-12 col-lg-8">
                    <div class="conteudo-principal-tratamentos mb-5">
                        ${raw(ctx.post?.content)}
                    </div>
                    ${
                      items.length
                        ? html`<div class="row g-3 g-md-4">
                            ${items.map((it) => {
                              const alt = it.acf?.titulo_alternativo_tratamentos_home;
                              const titulo = filled(alt) ? alt : it.title;
                              const img = (it.thumb && imgUrl(it.thumb, "large")) || `${ctx.site.theme_uri}/assets/img/default-tratamento.jpg`;
                              return html`
                                <div class="col-12 col-md-6 col-xl-4">
                                    <div class="card-tratamento-grid bg-white d-flex flex-column rounded-3 overflow-hidden" style="border: 1px solid #f0f0f0;box-shadow: 0px 0px 20px 0px rgb(0 0 0 / 23%);height:100%;text-decoration: none">
                                        <div class="card-img-top-wrapper overflow-hidden" style="height: 170px;">
                                            <a href="${it.link}" title="${titulo}"><img src="${img}" alt="${titulo}" class="w-100 h-100 object-fit-cover"></a>
                                        </div>
                                        <div class="p-4 pb-3 d-flex flex-column flex-grow-1">
                                            <h3 class="mt-0 mb-3 fs-6 fw-bold lh-sm text-center">
                                                <a href="${it.link}" title="${titulo}"  style="text-decoration:none">${titulo}</a>
                                            </h3>
                                            <a href="${it.link}" title="${titulo}"><span class="btn-arrow-circle flex-shrink-0 d-flex align-items-center justify-content-center rounded-circle text-white ms-auto"
                                                  style="width: 32px; height: 32px;background: linear-gradient(90deg, #6975DD 0%, #7355B0 100%);" aria-hidden="true">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"> <line x1="7" y1="17" x2="17" y2="7"></line> <polyline points="7 7 17 7 17 17"></polyline> </svg>
                                            </span></a>
                                        </div>
                                    </div>
                                </div>`;
                            })}
                        </div>`
                        : ""
                    }
                </div>
                <div class="col-12 col-lg-4 ps-md-5">
                        ${sidebarLinks(ctx)}
                </div>
            </div>
        </div>
    </section>
    ${cta2(ctx, ctx.blocks.cta2)}
</main>`;
}

/* page-telemedicina.php */
const ESTADOS: [string, string][] = [
  ["AC", "Acre"], ["AL", "Alagoas"], ["AP", "Amapá"], ["AM", "Amazonas"], ["BA", "Bahia"], ["CE", "Ceará"], ["DF", "Distrito Federal"],
  ["ES", "Espírito Santo"], ["GO", "Goiás"], ["MA", "Maranhão"], ["MT", "Mato Grosso"], ["MS", "Mato Grosso do Sul"], ["MG", "Minas Gerais"],
  ["PA", "Pará"], ["PB", "Paraíba"], ["PR", "Paraná"], ["PE", "Pernambuco"], ["PI", "Piauí"], ["RJ", "Rio de Janeiro"], ["RN", "Rio Grande do Norte"],
  ["RS", "Rio Grande do Sul"], ["RO", "Rondônia"], ["RR", "Roraima"], ["SC", "Santa Catarina"], ["SP", "São Paulo"], ["SE", "Sergipe"], ["TO", "Tocantins"],
];

export function pageTelemedicina(ctx: Ctx): Raw {
  const a = ctx.acf || {};
  const titulo = a.telemedicina_hero_titulo || "Prime atende pacientes em todo o Brasil";
  const subtitulo = a.telemedicina_hero_subtitulo || "Por meio de Telemedicina e do programa FIVirtual atendemos paciente em todas as cidades do Brasil";
  const btnTxt = a.telemedicina_hero_btn_texto || "Agende sua consulta online";
  const btnUrl = a.telemedicina_hero_btn_url || "#";
  const deskImg = a.telemedicina_hero_imagem;
  const desk = imgUrl(deskImg);
  const mob = imgUrl(a.imagem_de_destaque_mobile); // no tema o fallback aponta para uma variável inexistente
  const dims = isImg(deskImg) && deskImg.width && deskImg.height ? raw(` width="${deskImg.width}" height="${deskImg.height}"`) : raw("");
  const videoTitulo = a.telemedicina_video_titulo || "Conheça o FIVirtual";
  const videoUrl = a.telemedicina_video_url;
  return html`
<main id="page-telemedicina">
    <section class="banner-unidade position-relative d-flex flex-column-reverse flex-md-row align-items-center">
    ${
      desk
        ? html`<picture class="banner-unidade__bg">
            <source media="(max-width: 767px)" srcset="${mob}"${dimsAttr(a.imagem_de_destaque_mobile)}>
            <img src="${desk}" alt="${stripTags(titulo)}" class="w-100 h-100 object-fit-cover" ${dims} data-no-lazy="1" loading="eager" fetchpriority="high">
        </picture>`
        : ""
    }
    <div class="container position-relative z-index-2">
        <div class="row">
            <div class="col-12 col-md-6 col-lg-5">
                <h1 class="banner-unidade__title  mb-3">
                    ${raw(titulo)}
                </h1>
                <p class="banner-unidade__title mb-3">${raw(subtitulo)}</p>
                <a href="${btnUrl}" class="btn-agendar-header">
                        ${raw(btnTxt)}
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </a>
            </div>
        </div>
    </div>
</section>
    <section class="section-regiao py-5">
        <div class="container-lg">
            <h2 class="text-center mb-4 fw-normal">
                Escolha sua <strong class="fw-bold">Região</strong>
            </h2>
            <div class="mb-5 px-5 px-md-0">
                <div class="grid-estados">
                    ${ESTADOS.map(([uf, nome]) => html`
                        <a href="${ctx.home("/regiao/" + uf.toLowerCase() + "/")}" class="btn-estado">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                            </svg>
                            <span>${nome} (${uf})</span>
                        </a>`)}
                </div>
            </div>
            <div class="section-video pt-4 text-center">
                <h2 class="mb-4 fw-normal">
                    Conheça o <strong class="fw-bold">FIVirtual</strong>
                </h2>
                <div class="row justify-content-center">
                    <div class="col-12 col-lg-9">
                        <div class="ratio ratio-16x9 rounded-4 overflow-hidden shadow-lg border">
                            ${
                              filled(videoUrl)
                                ? ytFacadeOrIframe(videoUrl, videoTitulo)
                                : raw('<div class="bg-dark d-flex align-items-center justify-content-center text-white"><p class="m-0">Insira a URL do vídeo no ACF (YouTube/Vimeo)</p></div>')
                            }
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
${cta2(ctx, ctx.blocks.cta2)}
</main>`;
}

/* page-sobre.php */
export function pageSobre(ctx: Ctx): Raw {
  const a = ctx.acf || {};
  const B = ctx.blocks;
  const conexTitulo = a.sobre_conexoes_titulo || "Conexões da Fertilidade";
  const conex: Dict = B.conexoes || {};
  const videos: Dict[] = conex.videos || [];
  return html`
<main id="page-sobre">
    ${bannerContent(ctx)}
    <section id="sobre-clinica-interna" class="py-5 overflow-hidden">
        <div class="container-lg">
            <div class="row align-items-center">
                <div class="col-12 col-lg-6 pe-lg-4 mb-3 mb-lg-0 text-start">
                        <div class="texto-clinica mb-4">
                            ${raw(ctx.post?.content)}
                        </div>
                </div>
                ${galeria(ctx, B.galeria)}
            </div>
        </div>
    </section>
    <section id="sobre-dr-rodrigo-rosa" class="py-5 overflow-hidden">
        <div class="container-lg">
            <div class="row align-items-center">
                <div class="col-12 col-lg-6 pe-lg-4 mb-5 mb-lg-0 text-start">
                    ${filled(a.sobre_medico_foto) ? html`<div class="mb-4 rounded-4 overflow-hidden">
                            <img src="${imgUrl(a.sobre_medico_foto)}" alt="${a.sobre_medico_nome}" class="img-fluid w-100 object-fit-cover">
                        </div>` : ""}
                    <h2 class="titulo-clinica mb-1">${a.sobre_medico_nome}</h2>
                    <p class="text-muted mb-4" style="font-size: 0.9rem">${a.sobre_medico_subtitulo}</p>
                    <div class="texto-clinica mb-4">
                        ${raw(a.sobre_medico_texto)}
                    </div>
                </div>
                <div class="col-12 col-lg-6 position-relative" id="depoimentos-home">
                    ${avaliacoesSidebar(ctx, B.avaliacoes_sidebar)}
                </div>
            </div>
        </div>
    </section>
    ${ctaHome(ctx, B.cta_home)}
    <section class="py-5">
        <div class="container-lg">
			<div class="row mb-4">
                <div class="col-12 col-lg-8">
                    <h2 class="titulo-clinica text-center m-0">${raw(conexTitulo)}</h2>
                </div>
            </div>
            <div class="row">
                <div class="col-12 col-lg-8">
                    <div id="conexoes-fertilidade">
                        <div class="row">
                            <div class="col-12 col-lg-6 pe-lg-5 mb-4 mb-lg-0 text-start">
                                <div class="texto-clinica">
                                    ${raw(a.sobre_conexoes_texto)}
                                </div>
                            </div>
                            <div class="col-12 col-lg-6 position-relative">
                                <div class="position-relative  js-slider-wrapper"  id="depoimentos-home">
                                    <div class="container-lg position-relative z-1 text-center">
                                        ${
                                          videos.length
                                            ? html`<div class="position-relative">
                                                <div class="d-flex flex-nowrap overflow-auto js-slider-track gap-4 align-items-center" style="scroll-behavior: smooth; scrollbar-width: none; scroll-snap-type: x mandatory;">
                                                    ${videos.map((v) => html`
                                                        <div class="item-slider flex-shrink-0 text-start js-depoimento-item" style="width: 420px; max-width: 85vw; scroll-snap-align: center;">
                                                            <div class="card-depoimento card-youtube h-100 p-0 border-0 bg-transparent">
                                                                <a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" class="video-thumb-wrapper d-block position-relative rounded-4 overflow-hidden">
                                                                    <img src="${v.thumb}" alt="${v.title}" class="w-100 object-fit-cover" style="aspect-ratio: 16/9;">
                                                                    <div class="play-btn-overlay position-absolute top-50 start-50 translate-middle d-flex align-items-center justify-content-center">
                                                                        <svg width="60" height="60" viewBox="0 0 68 48" fill="none">
                                                                            <path d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79 0 34 0 34 0S12.21 0 6.9 1.55c-2.93.78-4.63 3.26-5.42 6.19C0 13.05 0 24 0 24s0 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 48 34 48 34 48s21.79 0 27.1-1.55c2.93-.78 4.64-3.26 5.42-6.19C68 34.95 68 24 68 24s0-10.95-1.48-16.26z" fill="#ffffff" fill-opacity="0.9"/>
                                                                            <path d="M45 24L27 14v20l18-10z" fill="#794D74"/>
                                                                        </svg>
                                                                    </div>
                                                                </a>
                                                                <div class="pt-3">
                                                                    <h3 class="nome-paciente fs-6 m-0 text-truncate-2" style="color: #555;">${v.title}</h3>
                                                                </div>
                                                            </div>
                                                        </div>`)}
                                                </div>
                                            </div>
                                            <div class="d-flex justify-content-between align-items-center mt-3 pe-lg-4">
                                                <div class="unidades-pagination depoimentos-pagination d-flex gap-2"></div>
                                                <div class="d-flex gap-3">
                                                    <button class="nav-btn-custom prev-btn js-btn-prev position-static" aria-label="Anterior">
                                                        ${CHEVRON_LEFT(35)}
                                                    </button>
                                                    <button class="nav-btn-custom next-btn js-btn-next position-static" aria-label="Próximo">
                                                        ${CHEVRON_RIGHT(35)}
                                                    </button>
                                                </div>
                                            </div>`
                                            : ""
                                        }
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    ${cta3(ctx)}
                        ${equipe(ctx, B.equipe)}
    ${programas(ctx, B.programas)}
    <h2 class="mt-5 text-center">Mater Prime no Instagram</h2>
    ${raw(B.instagram_feed || "")}
    ${playlistYoutube(B.playlist_youtube)}
                </div>
                <div class="col-12 col-lg-4">
                    ${sidebarLinks(ctx)}
                </div>
            </div>
        </div>
    </section>
    ${cta2(ctx, B.cta2)}
</main>`;
}


/**
 * Vídeo do YouTube como "fachada": miniatura + botão de play. O player (≈1 MB de JS e cookies de
 * terceiros) só carrega no clique, como os outros vídeos do tema. Outros provedores: iframe normal.
 */
function ytFacadeOrIframe(url: string, title: string) {
  const m = String(url).match(/(?:youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (!m) return html`<iframe src="${url}" title="${title}" allowfullscreen></iframe>`;
  const id = m[1];
  const src = `https://www.youtube.com/embed/${id}?autoplay=1`;
  return html`<button type="button" class="mp-yt-facade" aria-label="${`Reproduzir vídeo: ${title || "YouTube"}`}" data-src="${src}" data-title="${title}" onclick="var f=document.createElement('iframe');f.src=this.dataset.src;f.title=this.dataset.title;f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';f.allowFullscreen=true;f.style.border='0';this.replaceWith(f)" style="display:block;border:0;padding:0;cursor:pointer;background:#000 url(https://i.ytimg.com/vi/${id}/hqdefault.jpg) center/cover no-repeat"><svg width="68" height="48" viewBox="0 0 68 48" aria-hidden="true" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)"><path d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79.13 34 0 34 0S12.21.13 6.9 1.55c-2.93.78-4.63 3.26-5.42 6.19C.06 13.05 0 24 0 24s.06 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 47.87 34 48 34 48s21.79-.13 27.1-1.55c2.93-.78 4.64-3.26 5.42-6.19C67.94 34.95 68 24 68 24s-.06-10.95-1.48-16.26z" fill="#f00"/><path d="M45 24 27 14v20" fill="#fff"/></svg></button>`;
}
