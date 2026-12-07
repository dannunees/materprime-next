import { html, raw, Raw, filled } from "@/lib/html";
import { imgUrl } from "@/lib/img";
import type { PostSummary } from "@/lib/types";
import { Ctx, CHEVRON_LEFT, CHEVRON_RIGHT, searchForm } from "./shared";
import {
  bannerInternas,
  bannerDestaque,
  bannerContent,
  sidebar,
  sidebarLinks,
  relacionadasCarousel,
  featuredFigure,
  entryMeta,
  cta2,
  contentBlogCard,
  contentNone,
} from "./parts";

/* page.php */
export function pageDefault(ctx: Ctx): Raw {
  const banner = ctx.acf?.banner_inicial;
  return html`
<main id="page-interna">
${!filled(banner?.imagem_desktop) ? bannerInternas(ctx) : bannerDestaque(ctx)}
    <section id="tratamentos-interno" class="pt-5 pb-mb-5">
        <div class="container-lg">
            <div class="row">
                <div class="col-12 col-md-8">
                ${featuredFigure(ctx)}
                    <div class="content-wrapper">
                        ${entryMeta(ctx, ctx.acf?.botao_data_da_postagem === "Ativado")}
                        ${raw(ctx.post?.content)}
                    </div>
                </div>
                <aside class="col-12 col-md-4 mt-5 mt-md-0 ps-md-5">
                    ${sidebar(ctx)}
                    ${sidebarLinks(ctx)}
                </aside>
            </div>
        </div>
    </section>
    ${relacionadasCarousel(ctx.blocks.relacionadas)}
    ${cta2(ctx, ctx.blocks.cta2)}
</main>`;
}

/* single.php */
export function singlePost(ctx: Ctx): Raw {
  const rel = ctx.blocks.relacionados || {};
  const items: PostSummary[] = rel.items || [];
  return html`
<main id="page-interna">
    ${bannerInternas(ctx)}
    <section id="conteudo-post" class="py-5">
        <div class="container-lg">
            <div class="row">
                <div class="col-12 col-md-8">
                ${featuredFigure(ctx)}
                    <div class="content-wrapper">
                        ${entryMeta(ctx, true)}
                        ${raw(ctx.post?.content)}
                    </div>
                    ${
                      items.length
                        ? html`
            <h2 class="text-center mb-3">
                Ultimos artigos sobre <strong style="font-weight: 700;">${rel.cat_name}</strong>
            </h2>
            <div class="position-relative js-slider-wrapper">
                <div class="d-flex gap-3 overflow-auto py-3 js-slider-track px-2" style="scroll-snap-type: x mandatory; scrollbar-width: none;">
                    ${items.map((it) => {
                      const img = it.thumb ? imgUrl(it.thumb, "medium") : "";
                      return html`
                        <div class="item-slider flex-shrink-0 card-relacionada-item" style="scroll-snap-align: start;">
                            <div class="card h-100 border-0 card-blog-list shadow-sm">
                                <a href="${it.link}" title="${it.title}">
                                    ${img ? html`<img src="${img}" alt="${it.title}" class="blog-list-img">` : raw('<div class="blog-list-img-placeholder">Sem imagem</div>')}
                                </a>
                                <div class="card-body d-flex flex-column p-4">
                                    <div class="blog-list-meta d-flex gap-4 mb-3">
                                        <span>${raw(it.date)}</span>
                                        <span><span id="tt-temp-estim">${it.reading_time}</span></span>
                                    </div>
                                    <h3 class="blog-list-title mb-3">
                                        <a href="${it.link}" title="${it.title}">
                                            ${raw(it.title)}
                                        </a>
                                    </h3>
                                    <div class="blog-list-excerpt flex-grow-1">
                                        ${raw(it.excerpt110)}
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
                    })}
                </div>
                <button class="nav-btn-custom prev-btn js-btn-prev btn-overlay-trat-left d-none d-xl-flex" aria-label="Anterior">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="2.5"><path d="M15 18l-6-6 6-6"/></svg>
                </button>
                <button class="nav-btn-custom next-btn js-btn-next btn-overlay-trat-right d-none d-xl-flex" aria-label="Próximo">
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
            </div>`
                        : ""
                    }
                </div>
                <aside class="col-12 col-md-4 mt-5 mt-md-0 ps-md-5">
                    ${sidebar(ctx)}
                    ${sidebarLinks(ctx)}
                </aside>
            </div>
        </div>
    </section>
    ${cta2(ctx, ctx.blocks.cta2)}
</main>`;
}

/* index.php e search.php (listagens) */
export function listing(ctx: Ctx, kind: "index" | "search"): Raw {
  const loop = ctx.blocks.loop || {};
  const posts: PostSummary[] = loop.items || [];
  // index.php usa get_field('banner_inicial') do primeiro post do loop (comportamento do tema)
  const firstAcf = loop.first_acf || {};
  let banner: Raw;
  if (kind === "search" || !filled(firstAcf.banner_inicial?.imagem_desktop)) {
    banner = bannerContent(ctx, firstAcf.title_banner_interns);
  } else {
    banner = bannerDestaque({ ...ctx, title: loop.first_title || ctx.title } as Ctx, firstAcf);
  }
  return html`
<main id="${kind === "search" ? "blog-search" : "blog-listagem"}" class="posts-blog">
    ${banner}
    <div class="container-lg py-5">
        <div class="row row-cols-1 row-cols-md-2">
            <div class="col col-md-8">
                <div class="row">
                    ${posts.length ? posts.map((p, i) => contentBlogCard(ctx, p, i)) : contentNone(ctx, searchForm(ctx))}
                </div>
                ${raw(loop.pagination || "")}
            </div>
            <aside class="col-12 col-md-4 mt-5 mt-md-0${kind === "index" ? " ps-md-5" : ""}">
                    ${sidebar(ctx)}
                    ${sidebarLinks(ctx)}
                </aside>
        </div>
    </div>
    ${cta2(ctx, ctx.blocks.cta2)}
</main>`;
}

/* 404.php */
export function notFound(ctx: Ctx): Raw {
  const o = ctx.opt;
  return html`
<main id="pagina_erro" class="posts-blog">
    ${bannerContent(ctx)}
    <div class="container-lg py-5 text-center">
        <div class="row justify-content-center">
            <div class="col-12 col-lg-8 py-5">
                <div class="error-code mb-4" style="font-size: clamp(6rem, 15vw, 9rem); font-weight: 700; line-height: 1; color: var(--color-primary); opacity: 0.15; font-family: var(--font-family-secondary);">
                    404
                </div>
                <h1 class="mb-3 mt-n5" style="color: var(--color-primary); font-size: 2.2rem; font-weight: 500; position: relative; margin-top: -3rem !important;">
                    ${o.error_text1 || "Página não encontrada"}
                </h1>
                <p class="text-muted mb-4 mx-auto" style="font-size: 1.05rem; line-height: 1.6; max-width: 600px;">
                    ${o.error_text2 || "A página que você está procurando pode ter sido removida, alterada ou está temporariamente indisponível."}
                </p>
                <div class="mt-4">
                    <a href="${ctx.home("/")}" class="btn-agendar-header text-decoration-none">
                        ${o.error_buttontext || "Voltar para a Página Inicial"}
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                    </a>
                </div>
            </div>
        </div>
    </div>
    ${cta2(ctx, ctx.blocks.cta2)}
</main>`;
}

/* page-politica-de-privacidade.php */
export function politica(ctx: Ctx): Raw {
  return html`
<main class="pb-5">
    ${bannerContent(ctx)}
    <section class="container-md my-5">
        <div class="entry-content">
                            ${raw(ctx.post?.content)}
        </div>
    </section>
</main>`;
}
