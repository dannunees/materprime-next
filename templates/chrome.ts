import { html, raw, Raw, esc, filled, nl2br } from "@/lib/html";
import { logoImg, isImg, imgUrl } from "@/lib/img";
import { Ctx, socialIcons, searchForm, WA_PATH } from "./shared";

const AGENDAR_TPL = "page-agendar-primeira-consulta.php";

/* =========================================================
   header.php
   ========================================================= */
export function siteHeader(ctx: Ctx): Raw {
  if (ctx.pageTemplate.includes("linktree")) return raw("");
  const regiao = ctx.post?.type === "regiao" && ctx.pageTemplate !== "template-regionais-v2.php";
  return html`
        <header id="masthead" class="site-header">
            ${regiao ? headerRegiao(ctx) : headerPrincipal(ctx)}
        </header>`;
}

/* template-parts/header/header-principal.php */
function headerPrincipal(ctx: Ctx): Raw {
  const opt = ctx.opt;
  const logo = isImg(opt["logo-footer"]) ? opt["logo-footer"] : null;
  const menu = raw(ctx.menus.primary || "");
  const naoAgendar = ctx.pageTemplate !== AGENDAR_TPL;
  const btnAgendar = html`<a href="${ctx.home("/agendar-primeira-consulta/")}" class="btn-agendar-header">
                        Agende sua consulta
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"> <line x1="7" y1="17" x2="17" y2="7"></line> <polyline points="7 7 17 7 17 17"></polyline> </svg>
                    </a>`;
  return html`
<!-- HEADER DESKTOP -->
<div class="header-desktop-wrapper d-none d-lg-block">
    <!-- Top Bar -->
    <div class="header-top-bar" style="background-color: var(--color-primary);">
        <div class="container-lg py-3">
            <div class="row align-items-center justify-content-between">
                <div class="col-4 d-flex align-items-center gap-4">
                    <button id="btn-open-megamenu" class="btn-megamenu-toggle" type="button" aria-label="Abrir Menu">
                        <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" fill="#ffffff" viewBox="0 0 24 24">
                            <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
                        </svg>
                        <span>Menu</span>
                    </button>
                    <div class="header-search-wrapper flex-grow-1">
                        ${searchForm(ctx)}
                    </div>
                </div>
                <div class="col-4 text-center">
                    <a href="${ctx.home("/")}" class="d-inline-block" style="min-height: 70px;">
                        ${logoImg(logo, 70, { id: "site-logo" }, ctx.site.name)}
                    </a>
                </div>
                <div class="col-4 text-end">
                    ${naoAgendar ? btnAgendar : ""}
                </div>
            </div>
        </div>
    </div>
    <!-- Bottom Bar -->
    <div class="header-bottom-bar bg-white shadow-sm">
        <div class="container-lg">
            <div id="site-navigation" class="main-navigation">
                ${menu}
            </div>
        </div>
    </div>
    <!-- DROP BOX MEGAMENU -->
    <div id="fullscreen-megamenu" class="fullscreen-megamenu-overlay">
        <div class="container-lg">
            <div class="megamenu-card-box">
                <button id="btn-close-megamenu" class="btn-close-megamenu-card" type="button" aria-label="Fechar Menu">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
                <div class="row align-items-start megamenu-body-row">
                    <div class="col-12 col-lg-3 megamenu-col-left border-lg-end pe-lg-4">
                        <nav class="megamenu-nav-primary">
                            ${menu}
                        </nav>
                    </div>
                    <div class="col-12 col-lg-9 ps-lg-5 pt-4 pt-lg-0 megamenu-col-right">
                        <div id="megamenu-dynamic-subcontent" class="megamenu-subcontent"></div>
                    </div>
                </div>
                <div class="d-flex justify-content-between align-items-center pt-4 mt-3 border-top border-white-20">
                    <div class="megamenu-socials d-flex align-items-center gap-2">
                        ${socialIcons(opt, "social-mp-btn")}
                    </div>
                    ${naoAgendar ? btnAgendar : ""}
                </div>
            </div>
        </div>
    </div>
</div>
<!-- HEADER MOBILE -->
<div class="header-mobile-wrapper d-block d-lg-none">
    <div class="mobile-top-bar d-flex justify-content-between align-items-center px-3 py-2" style="background-color: var(--color-primary);">
        <button id="btn-open-mp-menu" class="btn-hamburger p-0" aria-label="Abrir Menu">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="#ffffff" viewBox="0 0 24 24"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>
        </button>
        <a href="${ctx.home("/")}" class="d-block text-center mx-2 flex-grow-1" style="min-height: 45px;">
            ${logoImg(logo, 45, {}, ctx.site.name)}
        </a>
        <button type="button" class="btn-search-mobile p-0" data-bs-toggle="modal" data-bs-target="#modal_pesquisa" style="background: transparent; border: none;" aria-label="Pesquisar">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </button>
    </div>
    ${
      naoAgendar
        ? html`<div class="mobile-cta-bar bg-white px-3 py-3 shadow-sm border-bottom d-flex justify-content-center">
            <a href="${ctx.home("/agendar-primeira-consulta/")}" class="btn-agendar-header justify-content-center m-0" style="font-size: 16px;">
                Agende sua consulta
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"> <line x1="7" y1="17" x2="17" y2="7"></line> <polyline points="7 7 17 7 17 17"></polyline> </svg>
            </a>
    </div>`
        : ""
    }
    <nav id="header-mp-nav" class="header-mp-nav">
        <div class="mobile-menu-header" style="display: flex; justify-content: space-between; align-items: center; padding: 20px;">
            <span class="text-white fw-bold fs-4">Menu</span>
            <button id="btn-close-mp-menu" style="background: transparent; border: none; padding: 0;" aria-label="Fechar Menu">
                <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
        </div>
        ${menu}
        <div class="mobile-addons m-4 pb-5">
            <div class="social-mp-list justify-content-center">
                 ${socialIcons(opt, "social-circle-btn")}
            </div>
        </div>
    </nav>
</div>`;
}

/* template-parts/header/header-regiao.php */
function headerRegiao(ctx: Ctx): Raw {
  const opt = ctx.opt;
  const logo = isImg(opt["logo-footer"]) && opt["logo-footer"].ID ? opt["logo-footer"] : null;
  const logoUrl = imgUrl(opt["logo-footer"]);
  const searchBox = (label: boolean) =>
    label
      ? html`<form role="search" method="get" action="${ctx.home("/")}">
                        <input type="search" name="s" placeholder="Pesquisar" required>
                        <button type="submit" aria-label="Buscar">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                        </button>
                    </form>`
      : html`<form role="search" method="get" action="${ctx.home("/")}">
                        <input type="search" name="s" placeholder="Pesquisar" required>
                        <button type="submit"><svg width="20" height="20" stroke="currentColor" stroke-width="2" fill="none"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></button>
                    </form>`;
  return html`
<div class="header-mater-preserva">
    <div class="container-lg">
        <div class="header-mp-top">
            <div class="header-mp-logo order-lg-2">
                <a href="${ctx.home("/")}">
                    ${logo ? logoImg(logo, 60, { alt: "Mater Prime" }, ctx.site.name) : html`<img src="${logoUrl}" alt="Mater Prime" class="img-fluid" style="max-height: 60px;">`}
                </a>
            </div>
            <div class="header-mp-mobile-controls order-1">
                <button type="button" id="btn-open-mp-menu" class="btn-hamburger" aria-label="Abrir Menu">
                    <svg xmlns="http://www.w3.org/2000/svg" width="35" height="35" fill="#ffffff" viewBox="0 0 24 24"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>
                </button>
            </div>
            <div class="header-mp-social order-lg-1">
                <div class="social-mp-list">
                    ${filled(opt.social_instagram) ? html`<a href="${opt.social_instagram}" target="_blank" class="social-mp-btn" aria-label="Instagram"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg></a>` : ""}
                    ${filled(opt.social_youtube) ? html`<a href="${opt.social_youtube}" target="_blank" class="social-mp-btn" aria-label="YouTube"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg></a>` : ""}
                </div>
            </div>
            <div class="header-mp-search order-lg-3">
                <div class="search-mp-box">
                    ${searchBox(true)}
                </div>
            </div>
        </div>
        <nav id="header-mp-nav" class="header-mp-nav">
            <div class="mobile-menu-header">
                <span class="text-white fw-bold fs-5">Menu</span>
                <button id="btn-close-mp-menu" style="background: transparent; border: none;" aria-label="Fechar Menu">
                    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
            ${raw(ctx.menus.regiao || "")}
            <div class="mobile-addons m-4">
                <div class="search-mp-box mb-3">
                    ${searchBox(false)}
                </div>
                <div class="social-mp-list">
                   ${socialIcons(opt, "social-mp-btn")}
                </div>
            </div>
        </nav>
    </div>
</div>`;
}

/* =========================================================
   footer.php
   ========================================================= */
export function siteFooter(ctx: Ctx): Raw {
  const opt = ctx.opt;
  const isLinktreeTpl = ctx.pageTemplate.includes("linktree");
  const year = new Date().getFullYear();

  const endereco = (i: number) =>
    filled(opt[`endereco_${i}`])
      ? html`<div class="mb-4">
                            <a href="${opt[`endereco_link_${i}`]}" target="_blank" rel="noopener">
                                ${raw(opt[`endereco_${i}`])}
                            </a>
                        </div>`
      : "";

  const footer = isLinktreeTpl
    ? ""
    : html`
<footer class="site-footer pt-5" style="background-color: ${opt.footer_bg_color}; color: ${opt.footer_color};">
    <div class="container-lg pb-4">
        <div class="row">
            <div class="col-12 col-lg-3 mb-3 mb-lg-0">
                <h3 class="footer-title" style="color: ${opt.footer_title_color};">Endereços</h3>
                <div class="footer-addresses">
                    ${endereco(1)}
                    ${endereco(2)}
                    ${endereco(3)}
                </div>
            </div>
            <div class="col-12 col-lg-6 mb-5 mb-lg-0">
                <h3 class="footer-title" style="color: ${opt.footer_title_color};">Navegue pelo site</h3>
                <nav class="footer-navigation">
                    ${raw(ctx.menus.footer || "")}
                </nav>
            </div>
            <div class="col-12 col-lg-3">
                <ul class="list-unstyled mb-4">
                    <li class="mb-2">
                        <a href="${ctx.home("/politica-de-privacidade/")}" class="text-white text-decoration-none d-flex align-items-center gap-2" style="font-size: 15px;">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
                            Política de Privacidade
                        </a>
                    </li>
                    <li class="mb-2">
                        <a href="${ctx.home("/termos-de-uso/")}" class="text-white text-decoration-none d-flex align-items-center gap-2" style="font-size: 15px;">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
                            Termos de Uso
                        </a>
                    </li>
                </ul>
                <div class="honcode-box d-flex align-items-start gap-3 mb-4">
                    <img src="https://materprime.com.br/wp-content/uploads/2026/08/HONConduct167626_hr1.webp" alt="Selo HONcode" width="55" height="80" class="img-fluid flex-shrink-0" loading="lazy">
                    <div class="honcode-text text-white">
                        <p class="mb-2" style="font-size: 15px; line-height: 1.3;">Nós aderimos aos princípios da carta HONcode.</p>
                        <p class="mb-0" style="font-size: 12px; color: ${opt.footer_color};">
                            CLINICA MEDICA MATER PRIME LTDA<br>CNPJ: 13.515.680/0001-28
                        </p>
                    </div>
                </div>
                <p><a href="${ctx.home("/mapa-do-site/")}" class="text-white text-decoration-underline" style="font-size: 16px;">Mapa do site</a></p>
            </div>
        </div>
    </div>
    <div class="footer-bottom py-3" style="background-color: ${opt.copyright_bgcolor}; color: ${opt.copyright_color};">
        <div class="container-lg">
            <div class="row align-items-center pt-4">
                <div class="col-12 col-md-6 text-center text-md-start mb-2 mb-md-0" style="font-size: 13px;">
                    Copyright &copy; ${year} Mater Prime. Todos os direitos reservados.
                </div>
                <div class="col-12 col-md-6 text-center text-md-end" style="font-size: 13px;">
                    Desenvolvido e Gerenciado por <a href="https://medico.wsidm.com.br/" target="_blank" rel="noreferrer" class="text-decoration-underline" style="color: inherit;">agência de Marketing Médico</a> e <a href="https://seo.wsidm.com.br/" target="_blank" rel="noreferrer" class="text-decoration-underline" style="color: inherit;">agência de SEO e GEO</a> WSI
                </div>
            </div>
        </div>
    </div>
</footer>`;

  // Botão flutuante do WhatsApp (Link Mágico)
  const botaoForm = ctx.acf?.botao_form_whatsapp;
  const ocultar = ctx.pageTemplate === "page-linktree-dr-rodrigo-rosa.php";
  const showWa = ctx.post?.ID !== 7335 && botaoForm !== "Desativado" && !ocultar;

  return html`${footer}
${showWa ? whatsappMagic() : ""}
${botaoForm === "Desativado" ? raw('<style type="text/css" data-no-optimize="1">#menu-item-11679 a,#menu-item-12609 a{display:none!important}</style>') : ""}
    <!-- Modal Pesquisa -->
 	<div class="modal fade" id="modal_pesquisa" tabindex="-1" aria-hidden="true">
 		<div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
 			<div class="modal-content">
 				<div class="modal-header">
 					<button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
 				</div>
 				<div class="modal-body">
 					${searchForm(ctx)}
 				</div>
 			</div>
 		</div>
 	</div>`;
}

/** Motor de atribuição do WhatsApp via Link Mágico + botão flutuante (footer.php). */
const MP_MAGIC_GO_URL = "https://go.materprime.com.br/HB6uNGphdM";
function whatsappMagic(): Raw {
  return html`<script id="mp-magic-site-tracking">${raw(MAGIC_SCRIPT.replace("__GO_URL__", JSON.stringify(MP_MAGIC_GO_URL)))}</script>
<a title="Fale conosco pelo WhatsApp" class="whatsapp-right" href="${MP_MAGIC_GO_URL}"
   data-mp-magic>
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="white">
            <path d="${WA_PATH}"/>
        </svg>
     </a>`;
}

const MAGIC_SCRIPT = `
(function () {
  'use strict';
  const GO_URL = __GO_URL__;
  const GO_HOST = 'go.materprime.com.br';
  const STORE_KEY = 'mp_magic_site_attribution_v1';
  const SESSION_MS = 30 * 60 * 1000;
  const params = new URLSearchParams(window.location.search);
  function limit(value, max) { return String(value == null ? '' : value).trim().slice(0, max || 180); }
  function pathOnly() { return limit(window.location.pathname || '/', 400); }
  function referrerHost() {
    if (!document.referrer) return '';
    try { const host = new URL(document.referrer).hostname.toLowerCase(); return host === window.location.hostname ? '' : limit(host, 150); } catch (_) { return ''; }
  }
  function currentAttribution() {
    const read = (key) => limit(params.get(key), 180);
    const utmSource = read('utm_source').toLowerCase();
    const utmMedium = read('utm_medium').toLowerCase();
    const referral = referrerHost();
    const paid = /^(cpc|ppc|paid|paidsearch|paid_social|paidsocial|display|remarketing)$/.test(utmMedium);
    let channel = 'Direto';
    if (read('gclid') || read('gbraid') || read('wbraid') || (utmSource === 'google' && paid)) { channel = 'Google Ads'; }
    else if (read('msclkid') || (utmSource === 'bing' && paid)) { channel = 'Bing Ads'; }
    else if (['facebook', 'fb', 'meta', 'instagram', 'ig'].includes(utmSource) && paid) { channel = 'Meta Ads'; }
    else if (utmSource === 'google' || /(^|\\.)google\\./.test(referral)) { channel = 'SEO Orgânico'; }
    else if (utmSource === 'bing' || /(^|\\.)bing\\.com$/.test(referral)) { channel = 'Bing Orgânico'; }
    else if (['instagram', 'ig'].includes(utmSource) || /(^|\\.)instagram\\.com$/.test(referral)) { channel = 'Instagram'; }
    else if (['facebook', 'fb', 'meta'].includes(utmSource) || /(^|\\.)facebook\\.com$/.test(referral)) { channel = 'Facebook'; }
    else if (['chatgpt', 'openai'].includes(utmSource) || /(^|\\.)(chatgpt\\.com|chat\\.openai\\.com)$/.test(referral)) { channel = 'ChatGPT'; }
    else if (utmSource) { channel = limit(utmSource, 60); }
    else if (referral) { channel = 'Referência'; }
    return {
      landing_path: pathOnly(), referrer_host: referral, channel: channel,
      utm_source: read('utm_source'), utm_medium: read('utm_medium'), utm_campaign: read('utm_campaign'),
      utm_content: read('utm_content'), utm_term: read('utm_term'), gclid: read('gclid'), gbraid: read('gbraid'),
      wbraid: read('wbraid'), msclkid: read('msclkid'), fbclid: read('fbclid')
    };
  }
  function newSessionId() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (_) {}
    return String(Date.now()) + '-' + Math.random().toString(36).slice(2);
  }
  let session = null;
  try { session = JSON.parse(sessionStorage.getItem(STORE_KEY) || 'null'); } catch (_) {}
  const now = Date.now();
  if (!session || typeof session !== 'object' || !Number.isFinite(session.last_seen) || now - session.last_seen > SESSION_MS || now < session.last_seen) {
    session = { id: newSessionId(), first: currentAttribution(), created_at: now };
  }
  session.last_seen = now;
  try { sessionStorage.setItem(STORE_KEY, JSON.stringify(session)); } catch (_) {}
  function withTracking(rawUrl) {
    let url;
    try { url = new URL(rawUrl, window.location.href); } catch (_) { return null; }
    if (url.protocol !== 'https:' || url.hostname.toLowerCase() !== GO_HOST || url.pathname === '/') return null;
    const first = session.first || currentAttribution();
    const fields = {
      mp_sid: session.id, mp_landing_path: first.landing_path, mp_conversion_path: pathOnly(), mp_conversion_type: 'whatsapp',
      mp_channel: first.channel, mp_referrer_host: first.referrer_host, mp_utm_source: first.utm_source, mp_utm_medium: first.utm_medium,
      mp_utm_campaign: first.utm_campaign, mp_utm_content: first.utm_content, mp_utm_term: first.utm_term, mp_gclid: first.gclid,
      mp_gbraid: first.gbraid, mp_wbraid: first.wbraid, mp_msclkid: first.msclkid, mp_fbclid: first.fbclid
    };
    for (const [key, value] of Object.entries(fields)) { if (value) url.searchParams.set(key, String(value)); else url.searchParams.delete(key); }
    return url.toString();
  }
  document.addEventListener('click', function (event) {
    const anchor = event.target && event.target.closest ? event.target.closest('a[href], a[data-mp-magic]') : null;
    if (!anchor) return;
    const original = anchor.getAttribute('href') || '';
    const tracked = withTracking(original) || (anchor.hasAttribute('data-mp-magic') ? withTracking(GO_URL) : null);
    if (!tracked) return;
    anchor.href = tracked;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'mp_whatsapp_click', method: 'magic_link', entry_path: session.first.landing_path, conversion_path: pathOnly(),
      acquisition_channel: session.first.channel, utm_source: session.first.utm_source, utm_medium: session.first.utm_medium,
      utm_campaign: session.first.utm_campaign
    });
  }, true);
  window.MPMagicSite = {
    context: function () { return { first: { ...session.first }, conversion_path: pathOnly() }; },
    preview: function (url) { return withTracking(url || GO_URL); }
  };
})();`;

export { esc, nl2br };
