import type { RouteData } from "./types";
import { optimizeLcpImages } from "./lcp-images";
import { youtubeFacades } from "./youtube";
import { esc } from "./html";
import { themeCss, pageCss, pageCssKey, CRITICAL_BOOTSTRAP } from "./styles";
import { lcpPreloads } from "./preload";
import { renderPage } from "@/templates";
import { SITE_URL } from "./wp";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-NZHBKVB";
const PRODUCTION_HOSTS = ["materprime.com.br", "www.materprime.com.br"];

export function isProductionHost(): boolean {
  try {
    return PRODUCTION_HOSTS.includes(new URL(SITE_URL).host.toLowerCase());
  } catch {
    return false;
  }
}

/** header.php: GTM carregado apenas na primeira interação real do visitante. */
const GTM_SCRIPT = `<script>
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
            'gtm.start': new Date().getTime(),
            event: 'gtm.js'
        });
        (function() {
            var gtmLoaded = false;
            function loadGTM() {
                if (gtmLoaded) return;
                gtmLoaded = true;
                ['scroll', 'wheel', 'mousemove', 'touchstart', 'pointerdown', 'keydown'].forEach(function(ev) {
                    window.removeEventListener(ev, loadGTM, { passive: true });
                });
                var f = document.getElementsByTagName('script')[0],
                    j = document.createElement('script');
                j.async = true;
                j.src = 'https://www.googletagmanager.com/gtm.js?id=${GTM_ID}';
                f.parentNode.insertBefore(j, f);
            }
            ['scroll', 'wheel', 'mousemove', 'touchstart', 'pointerdown', 'keydown'].forEach(function(ev) {
                window.addEventListener(ev, loadGTM, { once: true, passive: true });
            });
        })();
    </script>`;

function preloadTags(data: RouteData): string {
  return lcpPreloads(data)
    .map((p) => {
      let t = `<link rel="preload" as="image" href="${esc(p.href)}"`;
      if (p.imageSrcSet) t += ` imagesrcset="${esc(p.imageSrcSet)}" imagesizes="${esc(p.imageSizes || "")}"`;
      if (p.media) t += ` media="${esc(p.media)}"`;
      if (p.fetchPriority) t += ` fetchpriority="${p.fetchPriority}"`;
      return t + ">";
    })
    .join("\n");
}

/** Mesma minificação que o tema aplicava ao HTML (inc/custom/performance.php → processar_minificacao_html). */
function minifyHtml(html: string): string {
  return html.replace(/>\s+/g, "> ").replace(/\s+</g, " <");
}

/**
 * Aviso de cookies (plugin Cookie Notice): aparece já na primeira pintura, sem esperar o JS do plugin
 * e sem a animação de entrada (que deixava a tela mudando no fim do carregamento e piorava o Speed Index).
 * O JS do plugin continua cuidando do clique em "Aceito" e da animação de saída.
 */
const COOKIE_NOTICE_EARLY = `<style>#cookie-notice.mp-early.cookie-notice-visible.cn-animated{-webkit-animation:none!important;animation:none!important}</style><script>(function(){var n=document.getElementById("cookie-notice");if(!n||/(^|; )cookie_notice_accepted=/.test(document.cookie))return;n.classList.remove("cookie-notice-hidden");n.classList.add("cookie-notice-visible","mp-early");function ok(e){if(window.__mpPluginsReady)return;e.preventDefault();var t=(window.cnArgs&&parseInt(cnArgs.cookieTime,10))||86400,d=new Date(Date.now()+1e3*t);document.cookie=((window.cnArgs&&cnArgs.cookieName)||"cookie_notice_accepted")+"=true;expires="+d.toUTCString()+";path=/"+("https:"===location.protocol?";secure":"");n.classList.remove("cookie-notice-visible");n.classList.add("cookie-notice-hidden");document.body.classList.add("cookies-set","cookies-accepted")}[].forEach.call(n.querySelectorAll("[data-cookie-set]"),function(b){b.addEventListener("click",ok)})})();</script>`;

/**
 * Scripts dos plugins (Cookie Notice, CleanTalk): carregados só na primeira interação do visitante
 * (toque, rolagem, mouse, teclado), como o "atrasar JS" do LiteSpeed fazia no WordPress.
 * Assim nenhum JS de plugin compete com a primeira pintura. Os scripts usam os eventos
 * load/DOMContentLoaded, que já passaram: o carregador chama esses ouvintes na hora.
 */
const PLUGIN_SCRIPT_LOADER = `<script>(function(){var done=false,ready=false,queued=null,evs=["pointerdown","keydown","touchstart","scroll","mousemove","wheel"];function hold(e){if(ready)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();queued=e.target}function run(){if(done)return;done=true;evs.forEach(function(e){removeEventListener(e,run,{passive:true})});document.addEventListener("click",hold,true);var list=[].slice.call(document.querySelectorAll('script[type="text/mp-delay"]')),oW=window.addEventListener,oD=document.addEventListener;function wrap(o){return function(t,f,p){if(t==="load"||t==="DOMContentLoaded"){var self=this;setTimeout(function(){try{"function"==typeof f?f.call(self,new Event(t)):f&&f.handleEvent&&f.handleEvent(new Event(t))}catch(x){console.error(x)}},0);return}return o.apply(this,arguments)}}window.addEventListener=wrap(oW);document.addEventListener=wrap(oD);var i=0;function next(){if(i>=list.length){setTimeout(function(){window.addEventListener=oW;document.addEventListener=oD;window.__mpPluginsReady=ready=true;document.removeEventListener("click",hold,true);if(queued&&document.contains(queued)){var q=queued;queued=null;q.click()}},60);return}var old=list[i++],s=document.createElement("script");for(var a=0;a<old.attributes.length;a++){var at=old.attributes[a];if(at.name!=="type"&&at.name!=="data-src")s.setAttribute(at.name,at.value)}var src=old.getAttribute("data-src");if(src){s.src=src;s.async=false;s.onload=s.onerror=next;old.parentNode.replaceChild(s,old)}else{s.text=old.text;old.parentNode.replaceChild(s,old);next()}}next()}evs.forEach(function(e){addEventListener(e,run,{passive:true})})})();</script>`;

/** <script> dos plugins viram type="text/mp-delay" (não executam até o carregador rodar). */
function delayScripts(html: string): string {
  return html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (all, attrs: string, body: string) => {
    if (/type=["']?(application\/ld\+json|text\/template)/i.test(attrs)) return all;
    let a = attrs.replace(/\stype=(["'])[^"']*\1/i, "").replace(/\s(defer|async)(?=[\s>]|$)/gi, "");
    a = a.replace(/\ssrc=(["'])([^"']+)\1/i, (_m, q: string, u: string) => ` data-src=${q}${u}${q}`);
    return `<script type="text/mp-delay"${a}>${body}</script>`;
  });
}

/**
 * O WordPress usava o lazy load do LiteSpeed em todas as imagens. Aqui: loading="lazy" em toda <img>
 * do corpo que não define "loading", exceto as marcadas para carregar já (data-no-lazy, skip-lazy,
 * fetchpriority="high") e as do cabeçalho.
 */
function lazyImages(doc: string): string {
  const start = doc.indexOf("<body");
  if (start < 0) return doc;
  let headerEnd = doc.indexOf("</header>", start);
  if (headerEnd < 0) headerEnd = start;
  const head = doc.slice(0, headerEnd);
  const rest = doc.slice(headerEnd).replace(/<img\b[^>]*>/gi, (tag) => {
    if (/\sloading=/i.test(tag) || /data-no-lazy|skip-lazy|fetchpriority=["']high/i.test(tag)) return tag;
    const t = tag.replace(/^<img\b/i, '<img loading="lazy"');
    return /\sdecoding=/i.test(t) ? t : t.replace(/^<img\b/i, '<img decoding="async"');
  });
  return head + rest;
}

/** Documento HTML completo: o equivalente a header.php + template + footer.php do tema. */
export function renderDocument(data: RouteData): string {
  // Arquivos de mídia com o domínio de produção fixo no tema/conteúdo: mesma origem (sem conexão extra)
  const doc = buildDocument(data).replace(/https?:\/\/(?:www\.)?materprime\.com\.br\/wp-content\//g, "/wp-content/");
  return minifyHtml(optimizeLcpImages(lazyImages(youtubeFacades(doc))));
}

function buildDocument(data: RouteData): string {
  const { html, ctx } = renderPage(data, SITE_URL);
  const template = data.template;
  const pCss = pageCss(template);
  const eagerPhone = ctx.pageTemplate === "page-agendar-primeira-consulta.php";
  const yoast = data.seo?.head || `<title>${esc(data.post?.title || data.site?.name || "Mater Prime")}</title>`;
  // head_extras: rel prev/next + schema dos vídeos dos shortcodes
  const extras = data.head_extras || "";

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${isProductionHost() ? "" : "<meta name='robots' content='noindex, nofollow' />\n"}${GTM_SCRIPT}
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<link rel="preload" href="/assets/fonts/IBMPlexSans-Bold-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/Heebo-Light-latin.woff2" as="font" type="font/woff2" crossorigin>
${preloadTags(data)}
${yoast}
<style type="text/css" id="mp-theme-css">${themeCss(data.options || {})}</style>
${pCss ? `<style type="text/css" id="mp-${pageCssKey(template)}">${pCss}</style>` : ""}
<style id="mp-critical-bs">${CRITICAL_BOOTSTRAP}</style>
<link rel="manifest" href="/manifest.json">
<link rel="icon" href="/favicon.png">
${extras}
${data.plugin_head || ""}
</head>
<body class="${esc(data.body_class || "non-stick")}">
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
${html}
<script>window.MaterPrimeIntlConfig = ${JSON.stringify({ eager: eagerPhone })};</script>
${eagerPhone
  ? `<script src="/assets/js/bootstrap.min.js" defer></script>\n<script src="/assets/js/site.min.js" defer></script>`
  : `<script type="text/mp-delay" data-src="/assets/js/bootstrap.min.js"></script>\n<script type="text/mp-delay" data-src="/assets/js/site.min.js"></script>`}
${delayScripts(data.plugin_footer || "")}
${COOKIE_NOTICE_EARLY}
${PLUGIN_SCRIPT_LOADER}
</body>
</html>`;
}
