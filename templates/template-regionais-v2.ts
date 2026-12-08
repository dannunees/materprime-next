import { html, raw, Raw, filled, esc, nl2br, stripTags } from "@/lib/html";
import { wpImage, isImg } from "@/lib/img";
import type { Dict } from "@/lib/types";
import { Ctx } from "./shared";
import { equipe } from "./parts";
import { INLINE_SCRIPTS } from "./inline-scripts";

const SETA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 20.1a1.6 1.6 0 0 1 0-2.3l5.8-5.8-5.8-5.8a1.6 1.6 0 1 1 2.3-2.3l6.9 6.9a1.6 1.6 0 0 1 0 2.3l-6.9 6.9a1.6 1.6 0 0 1-2.3.1Z" fill="currentColor"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M8.5 6H18v9.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PLUS = '<svg class="mpv2-faq__plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path class="v" d="M12 5v14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const PLAY = '<svg class="mpv2-video__play" viewBox="0 0 83 92" aria-hidden="true"><path d="M78.5 38.2a9 9 0 0 1 0 15.6L13.5 91.3A9 9 0 0 1 0 83.5v-75A9 9 0 0 1 13.5.7l65 37.5Z" fill="#fff"/></svg>';
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>';

/** Classe inicial dos itens do carrossel central */
function ccClass(i: number, n: number): string {
  const act = n > 2 ? 1 : 0;
  let off = i - act;
  if (n > 2 && off > n / 2) off -= n;
  if (off === 0) return "is-active";
  if (off === -1) return "is-prev";
  if (off === 1) return "is-next";
  return off < 0 ? "is-far-prev" : "is-far-next";
}

function controles(prev = "js-btn-prev", next = "js-btn-next", dots = "unidades-pagination"): Raw {
  return raw(
    `<div class="mpv2-controls"><div class="mpv2-dots ${dots}"></div><div class="mpv2-arrows">` +
      `<button type="button" class="mpv2-arrow mpv2-arrow--prev ${prev}" aria-label="Anterior">${SETA}</button>` +
      `<button type="button" class="mpv2-arrow ${next}" aria-label="Próximo">${SETA}</button></div></div>`
  );
}

/* template-regionais-v2.php */
export function templateRegionaisV2(ctx: Ctx): Raw {
  const r: Dict = ctx.blocks.rv2 || {};
  const hero: Dict = r.hero || {};
  const hi: Dict = hero.imgs || { desk: {}, mob: {} };
  const folha = (r.asset_base || "/assets/img/regionais-v2/") + "folha-decorativa.png";
  const heroIcons = ["icone-hero1_teleconsulta.png", "icone-hero2_orientacao.png", "icone-hero3_acolhimento.png"];
  const depo: Dict[] = r.depoimentos || [];
  const videos: Dict[] = r.videos || [];
  const trat: Dict[] = r.tratamentos || [];
  const faqs: Dict[] = r.faqs || [];
  const est: Dict = r.estrutura || {};
  const cta: Dict = r.cta || {};
  const yt = r.como_yt;

  return html`<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <defs>
        <linearGradient id="mpv2-grad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6975DD"/><stop offset="1" stop-color="#7355B0"/></linearGradient>
    </defs>
</svg>
<main id="page-regionais-v2" class="mpv2">
    <section class="mpv2-hero" id="topo">
        <picture class="mpv2-hero__bg">
            <source media="(max-width: 991.98px)" srcset="${hi.mob?.srcset ? hi.mob.srcset : hi.mob?.src}"${hi.mob?.sizes ? raw(' sizes="100vw"') : ""} width="906" height="1114">
            <img src="${hi.desk?.src}"${hi.desk?.srcset ? raw(` srcset="${esc(hi.desk.srcset)}" sizes="100vw"`) : ""} alt="" width="2560" height="740" data-no-lazy="1" loading="eager" fetchpriority="high" decoding="async" class="skip-lazy">
        </picture>
        <div class="mpv2-hero__fade" aria-hidden="true"></div>
        <div class="mpv2-hero__glow" aria-hidden="true"></div>
        <img class="mpv2-folha mpv2-folha--hero" src="${folha}" alt="" width="592" height="594" loading="lazy" aria-hidden="true">
        <div class="mpv2-hero__inner">
            <div class="mpv2-hero__content">
                <h1 class="mpv2-hero__title">${raw(hero.titulo)}</h1>
                <p class="mpv2-hero__subtitle">${raw(hero.subtitulo)}</p>
                <ul class="mpv2-hero__list">
                    ${(hero.items || []).map((it: string, i: number) =>
                      it
                        ? html`
                        <li>
                            <span class="mpv2-hero__icon"><img src="${(r.asset_base || "/assets/img/regionais-v2/") + heroIcons[i]}" alt="" width="34" height="34" data-no-lazy="1" fetchpriority="low" decoding="async"></span>
                            <span>${raw(it)}</span>
                        </li>`
                        : ""
                    )}
                </ul>
            </div>
            <div class="mpv2-form-card" id="form_regionais">
                <form class="form_banner wp-form-banner js-banner-form mpv2-form" id="form_regiao" action="${ctx.site.theme_uri}/template-parts/envio_form/form.php" method="post">
                    <input type="hidden" name="tipo_form" value="formulario_whatsapp_regiao">
                    <input type="hidden" name="url_conversao" value="${r.permalink || ctx.home(ctx.path)}">
                    <input type="hidden" name="url_de_origem" class="inputCurrent">
                    <input type="hidden" name="url_referrer" class="inputReferrer">
                    <input type="hidden" name="interesse" value="${"Regional - " + (r.regiao_nome || "")}">
                    <label class="mpv2-form__label" for="mpv2_nome">Nome*</label>
                    <div class="mpv2-form__field">
                        <svg class="mpv2-form__icon" viewBox="1839 165 21 22" aria-hidden="true"><path fill="url(#mpv2-grad)" d="M1849.8 176.5c3.1 0 5.5-2.3 5.5-5.2s-2.4-5.3-5.5-5.3-5.5 2.4-5.5 5.3 2.4 5.2 5.5 5.2Z"/><path fill="url(#mpv2-grad)" d="M1859 183.3c0 1.5-2.7 2.1-9.2 2.1s-9.2-.6-9.2-2.1c0-3.4 2-5.8 6-6.9.9.5 2 .8 3.2.8s2.3-.3 3.2-.8c4 1.1 6 3.5 6 6.9Z"/></svg>
                        <input type="text" id="mpv2_nome" name="nome" placeholder="Digite seu nome" required autocomplete="name" onclick="typeof getCookie==='function'&&getCookie('whatsapp')">
                    </div>
                    <label class="mpv2-form__label" for="mpv2_celular">Whatsapp com DDD*</label>
                    <div class="mpv2-form__field">
                        <svg class="mpv2-form__icon mpv2-form__icon--wpp" viewBox="1836 251 28 29" aria-hidden="true"><path fill="url(#mpv2-grad)" d="M1850.4 254c-6.1 0-11.1 5.1-11.1 11.4 0 2.5.8 4.8 2.1 6.7l-1.4 4.2 4.3-1.4c1.7 1.2 3.8 1.9 6.1 1.9 6.1 0 11.1-5.1 11.1-11.4S1856.5 254 1850.4 254Z"/><path fill="#fff" fill-rule="evenodd" d="M1856.7 268.3c-.1-.2-.3-.2-.6-.4s-1.8-.9-2.1-1-.5-.2-.7.1-.8 1.1-1 1.3-.4.2-.7 0-1.3-.5-2.4-1.5c-1-.9-1.6-1.9-1.7-2.2-.2-.3-.1-.5.1-.7l.4-.5c.2-.2.3-.3.4-.6.1-.2 0-.4-.1-.5s-.7-1.7-.9-2.4c-.3-.6-.5-.6-.7-.6h-.5s-.6.1-.9.4-1.1 1.1-1.1 2.6 1.1 3.1 1.3 3.3 2.1 3.5 5.2 4.8 3.1.8 3.7.8 1.8-.8 2.1-1.5.2-1.4.2-1.5Z"/></svg>
                        <input type="text" id="mpv2_celular" name="celular" inputmode="tel" placeholder="(  ) _____-____" required autocomplete="tel-national" class="js-mpv2-phone" pattern="\\(\\d{2}\\) \\d{4,5}-\\d{4}">
                    </div>
                    <label class="mpv2-form__label" for="mpv2_unidade">Cidade*</label>
                    <div class="mpv2-form__field mpv2-form__field--select">
                        <svg class="mpv2-form__icon" viewBox="1841 350 18 22" aria-hidden="true"><path fill="url(#mpv2-grad)" d="M1850.5 351.7c-4.4 0-8 3.5-8 7.9 0 6.3 7.7 11.6 8 11.8 0 0 8-5.5 8-11.8 0-4.4-3.6-7.9-8-7.9Zm0 11.8c-2.2 0-4-1.7-4-3.9s1.8-4 4-4 4 1.8 4 4-1.8 3.9-4 3.9Z"/></svg>
                        <select id="mpv2_unidade" name="unidade" required>
                            <option value="" selected disabled>Selecione a cidade</option>
                            ${(hero.cidades || []).map((cid: string) => html`
                                <option value="${cid}">${cid}</option>`)}
                        </select>
                    </div>
                    <label class="mpv2-form__label" for="mpv2_mensagem">Mensagem</label>
                    <div class="mpv2-form__field">
                        <svg class="mpv2-form__icon" viewBox="1839 440 23 20" aria-hidden="true"><path fill="url(#mpv2-grad)" d="M1860.6 450.4c0 4.9-4.6 8.8-10.2 8.8h-8.1c-.4 0-.7-.4-.3-.7l1.7-1.5c-2.1-1.6-3.4-4-3.4-6.6 0-4.9 4.5-8.8 10.1-8.8s10.2 3.9 10.2 8.8Z"/><circle fill="#fff" cx="1845.3" cy="450.4" r="1.4"/><circle fill="#fff" cx="1850.4" cy="450.4" r="1.4"/><circle fill="#fff" cx="1855.6" cy="450.4" r="1.4"/></svg>
                        <input type="text" id="mpv2_mensagem" name="mensagem" placeholder="Digite sua mensagem">
                    </div>
                    <button type="submit" class="mpv2-form__submit">${hero.botao}</button>
                    <p class="mpv2-form__privacy">
                        <input type="radio" name="aceito" id="mpv2_aceito" checked>
                        <label for="mpv2_aceito">Ao clicar em “Enviar mensagem”, você concorda com a <a href="${ctx.home("/politica-de-privacidade/")}" target="_blank" rel="noopener">POLÍTICA DE PRIVACIDADE</a></label>
                    </p>
                </form>
            </div>
        </div>
    </section>
    <section class="mpv2-stats">
        <div class="mpv2-stats__box">
            ${(r.numeros || []).map((n: Dict, i: number) => html`
                <div class="mpv2-stats__item mpv2-stats__item--${i + 1}">
                    <div class="mpv2-stats__icon"><img src="${n.icone}" alt="" width="180" height="175" loading="lazy"></div>
                    <h2 class="mpv2-stats__title">${raw(n.titulo)}</h2>
                    <p class="mpv2-stats__text">${raw(n.texto)}</p>
                </div>`)}
        </div>
    </section>
    <section class="mpv2-highlights">
        <div class="mpv2-highlights__box">
            ${(r.destaques || []).map((d: Dict, i: number) => html`
                <div class="mpv2-highlights__item mpv2-highlights__item--${i + 1}">
                    ${d.icone ? html`<img class="mpv2-highlights__icon" src="${d.icone}" alt="" loading="lazy">` : ""}
                    <div>
                        <strong>${raw(d.titulo)}</strong>
                        <span>${raw(d.texto)}</span>
                    </div>
                </div>`)}
        </div>
    </section>
    ${
      depo.length
        ? html`<section class="mpv2-depo">
        <img class="mpv2-folha mpv2-folha--depo" src="${folha}" alt="" width="592" height="594" loading="lazy" aria-hidden="true">
        <h2 class="mpv2-title">${raw(r.depo_titulo)}</h2>
        <div class="mpv2-cc mpv2-cc--depo js-mpv2-cc">
            <button type="button" class="mpv2-cc__side mpv2-cc__side--prev js-cc-prev" aria-label="Anterior">${raw(SETA)}</button>
            <div class="mpv2-cc__stage">
                ${depo.map((d, di) => html`
                    <article class="mpv2-cc__item mpv2-depo__card ${ccClass(di, depo.length)}">
                        <header>
                            <div>
                                <h3>${d.nome}</h3>
                                <span class="mpv2-depo__time">${d.tempo}</span>
                            </div>
                            <span class="mpv2-depo__stars" role="img" aria-label="${Number(d.nota) || 0} estrelas">
                                ${raw(STAR.repeat(Math.max(1, Math.min(5, Number(d.nota) || 0))))}
                            </span>
                        </header>
                        <p>${raw(nl2br(esc(d.texto)))}</p>
                    </article>`)}
            </div>
            <button type="button" class="mpv2-cc__side js-cc-next" aria-label="Próximo">${raw(SETA)}</button>
            ${controles("js-cc-prev", "js-cc-next", "js-cc-dots")}
        </div>
    </section>`
        : ""
    }
    ${
      r.videos_ativo && videos.length
        ? html`<section class="mpv2-videos">
        <h2 class="mpv2-title">${raw(r.videos_titulo)}</h2>
        <div class="mpv2-cc mpv2-cc--video js-mpv2-cc">
            <button type="button" class="mpv2-cc__side mpv2-cc__side--prev js-cc-prev" aria-label="Anterior">${raw(SETA)}</button>
            <div class="mpv2-cc__stage">
                ${videos.map((v, vi) => {
                  const inner = html`${v.capa ? html`<img src="${v.capa}" alt="" loading="lazy" width="699" height="374">` : ""}
                            ${raw(PLAY)}`;
                  return html`
                    <div class="mpv2-cc__item mpv2-video ${ccClass(vi, videos.length)}">
                        ${
                          v.embed
                            ? html`<button type="button" class="mpv2-video__thumb js-open-yt-modal" data-bs-toggle="modal" data-bs-target="#modal_video_youtube" data-video-url="${v.embed}" aria-label="Assistir: ${v.titulo}">
                            ${inner}
                        </button>`
                            : html`<div class="mpv2-video__thumb">
                            ${inner}
                        </div>`
                        }
                        <p class="mpv2-video__title">${v.titulo}</p>
                    </div>`;
                })}
            </div>
            <button type="button" class="mpv2-cc__side js-cc-next" aria-label="Próximo">${raw(SETA)}</button>
            ${controles("js-cc-prev", "js-cc-next", "js-cc-dots")}
        </div>
    </section>`
        : ""
    }
    <section class="mpv2-comece">
        <h2 class="mpv2-title">${raw(r.comece_titulo)}</h2>
        <div class="mpv2-slider js-slider-wrapper">
            <div class="mpv2-slider__track mpv2-comece__grid js-slider-track">
                ${(r.comece || []).map((c: Dict) => html`
                    <div class="item-slider mpv2-comece__card${c.i === 5 ? " is-destaque" : ""}">
                        <img class="mpv2-comece__icon mpv2-comece__icon--${c.i}" src="${c.icone}" alt="" loading="lazy">
                        <p>${raw(c.texto)}</p>
                    </div>`)}
            </div>
            ${controles()}
        </div>
    </section>
    <section class="mpv2-como">
        <h2 class="mpv2-title">${raw(r.como_titulo)}</h2>
        <div class="mpv2-slider js-slider-wrapper">
            <div class="mpv2-slider__track mpv2-como__grid js-slider-track">
                ${(r.como || []).map((c: Dict) => html`
                    <div class="item-slider mpv2-como__card">
                        <span class="mpv2-como__num">${c.num}</span>
                        <img class="mpv2-como__icon mpv2-como__icon--${c.i}" src="${c.icone}" alt="" loading="lazy">
                        <p>${raw(c.texto)}</p>
                    </div>`)}
            </div>
            ${controles()}
        </div>
        ${
          yt
            ? html`<div class="mpv2-como__video">
                <button type="button" class="mpv2-yt js-mpv2-yt" data-yt="${yt}" aria-label="Assistir ao vídeo">
                    <img src="https://i.ytimg.com/vi/${yt}/hqdefault.jpg" srcset="https://i.ytimg.com/vi/${yt}/hqdefault.jpg 480w, https://i.ytimg.com/vi/${yt}/maxresdefault.jpg 1280w" sizes="(max-width: 991px) 92vw, 900px" alt="" loading="lazy" decoding="async" width="1280" height="720">
                    <span class="mpv2-yt__play"><svg viewBox="0 0 83 92" aria-hidden="true"><path d="M78.5 38.2a9 9 0 0 1 0 15.6L13.5 91.3A9 9 0 0 1 0 83.5v-75A9 9 0 0 1 13.5.7l65 37.5Z" fill="#fff"/></svg></span>
                </button>
            </div>`
            : ""
        }
    </section>
    ${
      trat.length
        ? html`<section class="mpv2-trat${trat.length > 5 ? " mpv2-trat--scroll" : ""}">
        <h2 class="mpv2-title">${raw(r.trat_titulo)}</h2>
        <div class="mpv2-slider js-slider-wrapper">
            <div class="mpv2-slider__track mpv2-trat__grid js-slider-track">
                ${trat.map((t) => html`
                    <a href="${t.link}" class="item-slider mpv2-trat__card">
                        <span class="mpv2-trat__img${t.thumb ? "" : " mpv2-trat__img--icone"}">${
                          t.thumb && isImg(t.thumb)
                            ? wpImage(t.thumb, "large", { alt: stripTags(t.titulo), loading: "lazy", sizes: "(max-width: 991px) 90vw, 330px" }, ctx.title)
                            : html`<img src="${t.icone}" alt="${stripTags(t.titulo)}" loading="lazy">`
                        }</span>
                        <span class="mpv2-trat__footer">
                            <span class="mpv2-trat__name">${raw(t.titulo)}</span>
                            <span class="mpv2-btn-circle">${raw(ARROW)}</span>
                        </span>
                    </a>`)}
            </div>
            ${controles()}
        </div>
    </section>`
        : ""
    }
    <div class="mpv2-esp">
        ${equipe(ctx, r.equipe)}
    </div>
    <section class="mpv2-estrutura">
        <div class="mpv2-estrutura__box">
            <div class="mpv2-estrutura__content">
                <h2>${raw(est.titulo)}</h2>
                <p>${raw(est.texto)}</p>
                ${filled(est.botao) ? html`<a class="mpv2-btn-grad" href="${est.link}">${est.botao} ${raw(ARROW)}</a>` : ""}
            </div>
            <div class="mpv2-estrutura__img">
                <img src="${est.imagem}" alt="${est.alt}" loading="lazy" width="1300" height="679">
            </div>
        </div>
    </section>
    ${
      faqs.length
        ? html`<section class="mpv2-faq">
        <h2 class="mpv2-title">${raw(r.faq_titulo)}</h2>
        <div class="mpv2-faq__list">
            ${faqs.map((f, idx) => {
              const open = idx < 2;
              return html`
                <div class="mpv2-faq__item${open ? " is-open" : ""}${idx >= 5 ? " is-extra" : ""}">
                    <button type="button" class="mpv2-faq__q" aria-expanded="${open ? "true" : "false"}">
                        <span>${raw(f.pergunta)}</span>
                        <span class="mpv2-faq__icon">${raw(PLUS)}</span>
                    </button>
                    <div class="mpv2-faq__a"><div>${raw(f.resposta)}</div></div>
                </div>`;
            })}
        </div>
        ${
          faqs.length > 5
            ? html`<button type="button" class="mpv2-faq__more js-mpv2-faq-more">${r.faq_ver_mais}</button>`
            : html`<span class="mpv2-faq__more is-static">${r.faq_ver_mais}</span>`
        }
    </section>`
        : ""
    }
    <section class="mpv2-cta">
        <div class="mpv2-cta__box">
            <picture class="mpv2-cta__bg">
                <source media="(max-width: 991.98px)" srcset="${cta.imagem_mobile}">
                <img src="${cta.imagem_desktop}" alt="" loading="lazy" width="1874" height="531">
            </picture>
            <div class="mpv2-cta__content">
                <h2>${raw(cta.titulo)}</h2>
                <p>${raw(cta.texto)}</p>
                ${filled(cta.botao) ? html`<a class="mpv2-btn-grad mpv2-cta__btn" href="${cta.link}">${cta.botao} ${raw(ARROW)}</a>` : ""}
            </div>
        </div>
    </section>
</main>
<div class="modal fade" id="modal_video_youtube" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content bg-transparent border-0">
            <div class="modal-header border-0 justify-content-end p-0 mb-2">
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Fechar"></button>
            </div>
            <div class="modal-body p-0">
                <div class="ratio ratio-16x9 bg-dark rounded-3 overflow-hidden shadow-lg">
                    <iframe id="iframe-player-youtube" src="" title="Vídeo" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                </div>
            </div>
        </div>
    </div>
</div>
<script data-no-optimize="1" data-no-defer="1">${raw(INLINE_SCRIPTS.regionais)}</script>`;
}
