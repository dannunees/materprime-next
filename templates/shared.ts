import { html, raw, Raw, esc, filled } from "@/lib/html";
import type { RouteData, Dict } from "@/lib/types";

/** Contexto passado a todos os templates. */
export type Ctx = RouteData & {
  opt: Dict;
  /** home_url('/x/') */
  home: (p?: string) => string;
  /** get_page_template_slug() */
  pageTemplate: string;
  /** Título do post corrente (get_the_title()) */
  title: string;
};

export function makeCtx(data: RouteData, siteUrl: string): Ctx {
  const home = (p = "/") => siteUrl + (p.startsWith("/") ? p : "/" + p);
  return {
    ...data,
    opt: data.options || {},
    home,
    pageTemplate: data.post?.template || "",
    title: data.post?.title || "",
  };
}

/* ---------- Ícones repetidos no tema ---------- */
export const ARROW_NE = raw(
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"> <line x1="7" y1="17" x2="17" y2="7"></line> <polyline points="7 7 17 7 17 17"></polyline> </svg>'
);
export const WA_PATH =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";
export const WA_ICON_24 = raw(
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="${WA_PATH}"/></svg>`
);
export const CHEVRON_LEFT = (size: number, fill = "var(--color-primary)") =>
  raw(`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"><path d="M15.41 7.41L14 6L8 12L14 18L15.41 16.59L10.83 12L15.41 7.41Z" fill="${fill}"/></svg>`);
export const CHEVRON_RIGHT = (size: number, fill = "var(--color-primary)") =>
  raw(`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"><path d="M10 6L8.59 7.41L13.17 12L8.59 16.59L10 18L16 12L10 6Z" fill="${fill}"/></svg>`);

/* ---------- inc/custom/social.php ---------- */
const SOCIAL_ICONS: [string, string, string][] = [
  ["social_instagram", "Instagram", '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>'],
  ["social_spotify", "Spotify", '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.574.383-.87.204-2.383-1.46-5.38-1.788-8.913-.979-.335.077-.67-.133-.746-.47-.077-.334.132-.67.47-.745 3.864-.883 7.164-.51 9.855 1.12.296.18.384.573.204.87zm1.2-3.23c-.226.367-.714.479-1.082.253-2.723-1.674-6.888-2.05-9.877-1.124-.413.128-.846-.103-.974-.516-.128-.414.103-.847.516-.975 3.43-1.06 8.04-.633 11.163 1.28.368.226.48.714.254 1.082zm.126-3.41c-3.27-1.942-8.68-2.122-11.802-1.173-.497.151-1.018-.13-1.17-.626-.151-.497.13-1.018.627-1.17 3.63-.11 9.615.105 13.435 2.378.448.266.595.845.33 1.293-.265.448-.845.595-1.293.33z"/></svg>'],
  ["social_youtube", "YouTube", '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>'],
  ["social_facebook", "Facebook", '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>'],
  ["social_tiktok", "TikTok", '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-5.2-1.74 2.89 2.89 0 0 1 2.31-1.42V8.9a6.34 6.34 0 0 0-5.34 2.37 6.27 6.27 0 0 0 8.23 9.4 6.27 6.27 0 0 0 3.45-5.5V9.08a8.28 8.28 0 0 0 4.77 1.48V7.1a4.83 4.83 0 0 1-1.00-.41z"/></svg>'],
  ["social_linkedin", "LinkedIn", '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>'],
  ["social_twitter", "Twitter", '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>'],
  ["social_curriculo", "Currículo Lattes", '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>'],
  ["social_reviews", "Google Reviews", '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>'],
];

/** rdtheme_render_social_icons() */
export function socialIcons(opt: Dict, btnClass = "social-circle-btn"): Raw {
  let out = "";
  for (const [key, nome, svg] of SOCIAL_ICONS) {
    const v = opt[key];
    if (filled(v) && v !== "#" && String(v).trim() !== "") {
      out += `<a href="${esc(v)}" target="_blank" rel="noopener" class="${esc(btnClass)}" aria-label="${esc(nome)}">${svg}</a>`;
    }
  }
  return raw(out);
}

/** get_search_form() (inc/widgets/search-widget.php) */
export function searchForm(ctx: Ctx): Raw {
  return html`<form role="search" method="get" class="search-form" action="${ctx.home("/")}">
		<div class="custom-search-input">
			<div class="input-group col-md-12">
			<input type="text" class="search-query form-control" placeholder="Pesquisar..." value="${ctx.search_query || ""}" name="s" />
				<span class="input-group-btn">
					<button aria-label="Pesquisar" class="btn" type="submit">
						<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#fff">
    <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
    <path d="M0 0h24v24H0z" fill="none"/>
</svg>
					</button>
				</span>
			</div>
		</div>
	</form>`;
}

/** Breadcrumb do Yoast com o wrapper usado nos banners. */
export function breadcrumb(ctx: Ctx, open = '<p id="breadcrumbs">', close = "</p>"): Raw {
  if (ctx.breadcrumb === null || ctx.breadcrumb === undefined) return raw("");
  return raw(open + ctx.breadcrumb + close);
}

/** wa.me link a partir de um número do Redux. */
export { HERO_ATTRS as HERO } from "@/lib/img";

/** wa.me link a partir de um número do Redux. */
export function waLink(numero: unknown, msg: string): string {
  return `https://wa.me/55${String(numero ?? "").replace(/[^0-9]/g, "")}?text=${encodeURIComponent(msg).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())}`;
}

export { html, raw, esc, filled };
