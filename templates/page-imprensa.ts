import { html, raw, Raw, filled } from "@/lib/html";
import { imgUrl } from "@/lib/img";
import type { Dict } from "@/lib/types";
import { Ctx, breadcrumb } from "./shared";
import { sidebarLinks, cta2 } from "./parts";
import { INLINE_SCRIPTS } from "./inline-scripts";

/* page-imprensa.php */
export function pageImprensa(ctx: Ctx): Raw {
  const a = ctx.acf || {};
  const b: Dict = ctx.blocks.imprensa || {};
  const destaques: Dict[] = b.destaques || [];
  const todas: Dict[] = b.todas || [];
  const filtros: Dict = b.filtros || { anos: [], meses: [], veiculos: [] };
  return html`
<section id="banner-pages" class="position-relative">
    <div class="container-lg position-relative z-2">
        <h1 class="text-white mb-3">Na Mídia</h1>
        ${breadcrumb(ctx, '<p id="breadcrumbs" class="m-0">')}
    </div>
</section>
<main class="page-imprensa pt-5">
    <div class="container-lg">
        <div class="row justify-content-center">
                <div class="col-12 col-md-10 col-lg-8"> 
        ${
          destaques.length
            ? html`<div class="imp-destaques">
            <div class="imp-slider-wrapper">
                <button class="imp-nav-btn imp-nav-btn--prev" id="imp-prev" aria-label="Anterior">
                    <svg width="35" height="35" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
                </button>
                <button class="imp-nav-btn imp-nav-btn--next" id="imp-next" aria-label="Próximo">
                    <svg width="35" height="35" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </button>
                <div class="imp-track" id="imp-track">
                    ${destaques.map((d) => html`
                        <a href="${d.link}" target="_blank" class="imp-card imp-slide-item">
                            ${d.imagem ? html`<img src="${d.imagem}" class="imp-card__img" alt="Capa" loading="lazy">` : raw('<div class="imp-card__img" style="background:#eee;"></div>')}
                            <div class="imp-card__body">
                                <div class="imp-card__meta">
                                    <span>${d.veiculo_nome}</span>
                                    <span>${d.data}</span>
                                </div>
                                <h3 class="imp-card__title">${d.titulo}</h3>
                                <div class="imp-card__arrow">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                                </div>
                            </div>
                        </a>`)}
                </div>
            </div>
        </div>`
            : ""
        }
        ${
          filled(a.coluna_titulo) || filled(a.coluna_texto)
            ? html`<div class="imp-coluna shadow-sm">
            ${filled(a.coluna_foto) ? html`<img src="${imgUrl(a.coluna_foto)}" alt="Coluna" class="imp-coluna__img" loading="lazy">` : ""}
            <div class="imp-coluna__content">
                <h2 class="imp-coluna__title">${a.coluna_titulo}</h2>
                <div class="imp-coluna__text">
                    ${raw(a.coluna_texto)}
                </div>
                ${
                  filled(a.coluna_btn_url)
                    ? html`<a href="${a.coluna_btn_url}" target="_blank" class="btn-roxo">
                        ${a.coluna_btn_txt}
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                    </a>`
                    : ""
                }
            </div>
        </div>`
            : ""
        }
        <div class="imp-grid">
            <aside class="imp-sidebar">
                <div class="imp-sidebar__title">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
                    Filtrar por período
                </div>
                <div class="imp-filter-group">
                    <h4 class="fs-6 mb-3 color-primary d-flex align-items-center gap-2">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                        Ano
                    </h4>
                    <label class="imp-filter-label">
                        <input type="radio" name="filter_ano" value="todos" checked>
                        <span class="imp-checkmark"></span> Todos
                    </label>
                    ${(filtros.anos || []).map((ano: string) => html`
                        <label class="imp-filter-label">
                            <input type="radio" name="filter_ano" value="${ano}">
                            <span class="imp-checkmark"></span> ${ano}
                        </label>`)}
                </div>
                <div class="imp-filter-group">
                    <h4 class="fs-6 mb-3 color-primary d-flex align-items-center gap-2">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                        Mês
                    </h4>
                    <label class="imp-filter-label">
                        <input type="radio" name="filter_mes" value="todos" checked>
                        <span class="imp-checkmark"></span> Todos
                    </label>
                    ${(filtros.meses || []).map((m: { num: string; nome: string }) => html`
                        <label class="imp-filter-label">
                            <input type="radio" name="filter_mes" value="${m.num}">
                            <span class="imp-checkmark"></span> ${m.nome}
                        </label>`)}
                </div>
                <div class="imp-sidebar__title mt-5">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                    Filtrar por veículo
                </div>
                <div class="imp-filter-group">
                    <select id="filter_veiculo" class="imp-select">
                        <option value="todos">Selecione o veículo</option>
                        ${(filtros.veiculos || []).map((v: { slug: string; nome: string }) => html`
                            <option value="${v.slug}">${v.nome}</option>`)}
                    </select>
                </div>
            </aside>
            <div class="imp-list-box">
                <h3 class="imp-list__header" id="dynamic-list-title">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line><path d="M9 16l2 2 4-4"></path></svg>
                    Artigos e matérias sobre a Mater Prime
                </h3>
                <div id="imp-articles-container">
                    ${
                      todas.length
                        ? todas.map((m) => html`
                            <a href="${m.link}" target="_blank" class="imp-item js-article-item" data-ano="${m.ano}" data-mes="${m.mes}" data-veiculo="${m.veiculo_slug}">
                                <div class="imp-item__left">
                                    <span class="imp-item__veiculo">${m.veiculo_nome}</span>
                                    <span class="imp-item__title">${m.titulo}</span>
                                </div>
                                <div class="imp-item__right">
                                    <span class="imp-item__date">${m.data}</span>
                                    <span class="imp-item__icon">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                                    </span>
                                </div>
                            </a>`)
                        : raw('<p class="text-center py-5 text-muted">Nenhuma matéria cadastrada.</p>')
                    }
                </div>
                <div id="imp-empty-msg" class="imp-empty">
                    Nenhuma matéria encontrada com os filtros selecionados.
                </div>
            </div>
        </div></div>
        <aside class="col-12 col-md-4 mt-5 mt-md-0">
           ${sidebarLinks(ctx)}
        </aside>
    </div>
    </div>
    </div>
</main>
    ${cta2(ctx, ctx.blocks.cta2)}
<script>${raw(INLINE_SCRIPTS.imprensa)}</script>`;
}
