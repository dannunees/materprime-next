import type { RouteData } from "./types";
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
const COOKIE_NOTICE_EARLY = `<style>#cookie-notice.mp-early.cookie-notice-visible.cn-animated{-webkit-animation:none!important;animation:none!important}</style><script>(function(){var n=document.getElementById("cookie-notice");if(!n||/(^|; )cookie_notice_accepted=/.test(document.cookie))return;n.classList.remove("cookie-notice-hidden");n.classList.add("cookie-notice-visible","mp-early")})();</script>`;

/** Documento HTML completo: o equivalente a header.php + template + footer.php do tema. */
export function renderDocument(data: RouteData): string {
  return minifyHtml(buildDocument(data));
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
<link rel="preload" id="bootstrap-css-css" href="/assets/css/bootstrap.purged.min.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="/assets/css/bootstrap.purged.min.css"></noscript>
<link rel="manifest" href="/manifest.json">
<link rel="icon" href="/favicon.png">
${extras}
${data.plugin_head || ""}
</head>
<body class="${esc(data.body_class || "non-stick")}">
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
${html}
<script>window.MaterPrimeIntlConfig = ${JSON.stringify({ eager: eagerPhone })};</script>
<script src="/assets/js/bootstrap.min.js" defer></script>
<script src="/assets/js/site.min.js" defer></script>
${data.plugin_footer || ""}
${COOKIE_NOTICE_EARLY}
</body>
</html>`;
}
