import { html, raw, Raw, filled } from "@/lib/html";
import type { Dict } from "@/lib/types";
import { Ctx, socialIcons, HERO } from "./shared";

const GLOBE = raw(`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="2" y1="12" x2="22" y2="12"></line>
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                </svg>`);
const YT = raw('<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>');

const dims = (d: Dict | null | undefined) => (d && d.width && d.height ? raw(` width="${d.width}" height="${d.height}"`) : raw(""));

/** template-parts/linktree/conteudo.php */
function conteudo(lt: Dict): Raw {
  return html`<div class="linktree-bio text-center text-white mb-4 px-2" style="max-width: 480px;">
    ${filled(lt.titulo) ? html`<h1 class="fs-3 fw-bold mb-2 text-white">${lt.titulo}</h1>` : ""}
    ${filled(lt.subtitulo) ? html`<p class="fs-6 mb-0 text-white" style="line-height: 1.5;">${lt.subtitulo}</p>` : ""}
</div>
<div class="linktree-list w-100 d-flex flex-column gap-3">
    ${(lt.links || []).map((l: Dict) => html`
        <a href="${l.url}"${l.interno ? "" : raw(' target="_blank" rel="noopener"')} class="linktree-pill-btn d-flex align-items-center justify-content-center gap-2">
            ${raw(l.icone)}
            <span>${l.rotulo}</span>
        </a>`)}
</div>`;
}

function acfLinks(a: Dict, from = 1, to = 6): Raw[] {
  const out: Raw[] = [];
  for (let i = from; i <= to; i++) {
    const t = a[`link_${i}_titulo`];
    const u = a[`link_${i}_url`];
    if (filled(t) && filled(u)) out.push(html`<a href="${u}" target="_blank" rel="noopener" class="linktree-pill-btn">${t}</a>`);
  }
  return out;
}

function ytButton(b: Dict, label: Raw): Raw {
  return filled(b.playlist)
    ? html`<a href="${b.playlist}" target="_blank" rel="noopener" class="linktree-pill-btn d-flex align-items-center justify-content-center gap-2">
                    ${YT}
                    <span>${label}</span>
                </a>`
    : raw("");
}

/* page-linktree.php */
export function pageLinktree(ctx: Ctx): Raw {
  const b: Dict = ctx.blocks.linktree || {};
  const a = ctx.acf || {};
  const isInst = b.slug === "linktree" || b.slug === "linktree-tiktok";
  const cta = isInst ? "Agendar primeira consulta" : "Agende uma consulta comigo";
  return html`
<main id="page-linktree" class="linktree-main">
    <div class="container d-flex flex-column align-items-center justify-content-center min-vh-100 py-5 px-3">
        <div class="d-flex align-items-center position-absolute top-0 end-0 mt-4">
        ${socialIcons(ctx.opt, "social-mp-btn")}
        </div>
        ${
          b.foto?.url
            ? html`<div class="linktree-avatar-wrapper mb-4">
                <img src="${b.foto.url}" alt="${b.nome}" class="rounded-circle shadow-lg" style="object-fit: cover; background-color: #fff;" ${dims(b.foto)} ${HERO}>
            </div>`
            : html`<div class="linktree-avatar-wrapper mb-4" style="height: auto">
                <img src="${b.logo?.url || ""}" alt="${b.nome}" class="rounded-circle shadow-lg" style="object-fit: contain;background-color: transparent;width: auto;height: auto;border: none;border-radius: 0!important;object-position: top;" ${dims(b.logo)} ${HERO}>
            </div>`
        }
        ${
          filled(b.lt)
            ? conteudo(b.lt)
            : html`<div class="linktree-list w-100 d-flex flex-column gap-3">
            <a href="#" data-bs-toggle="modal" data-bs-target="#modal_whatsapp" class="linktree-pill-btn d-flex align-items-center justify-content-center gap-2">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <span>${cta}</span>
            </a>
            <a href="https://materprime.com.br/" rel="noopener" class="linktree-pill-btn d-flex align-items-center justify-content-center gap-2">
                ${GLOBE}
                <span>Conheça a Mater Prime</span>
            </a>
            ${ytButton(b, raw(`${b.nome}  no YouTube Mater Prime`))}
            ${acfLinks(a)}
        </div>`
        }
    </div>
</main>`;
}

/* page-linktree-dr-rodrigo-rosa.php */
export function pageLinktreeRodrigo(ctx: Ctx): Raw {
  const b: Dict = ctx.blocks.linktree || {};
  const a = ctx.acf || {};
  return html`
<style type="text/css" data-no-optimize="1">
    #page-linktree {
    background:linear-gradient(91deg, #01D2DC, #a3f0f3);
    min-height: 100vh;
}
.linktree-avatar-wrapper {
    width: 250px;
    height:auto!important;
}
.linktree-pill-btn{
    font-size: 13px!important;
    padding: 8px!important;
    display: block!important;
    background-color: #2E5A5C!important;
    color: #fff!important;
    border-radius: 8px!important;
    border:none!important;
}
</style>
<main id="page-linktree" class="linktree-main">
    <div class="container d-flex flex-column align-items-center justify-content-center min-vh-100 py-5 px-3">
            <div class="linktree-avatar-wrapper mb-4">
                <img src="${b.foto?.url || ""}" alt="${b.nome}" class="rounded-circle shadow-lg" style="object-fit: cover;background-color: transparent;object-position: top;border-radius: 10px!important;border: none;" ${dims(b.foto)} ${HERO}>
            </div>
        ${
          filled(b.lt)
            ? conteudo(b.lt)
            : html`<h1 class="text-white mb-3 text-center fs-3">Especialista em reprodução humana assistida</h1>
        <h2 class="text-white mb-5 text-center fs-4" style="font-weight: 300">Fundador @materprime | Cofundador @materlab_</h2>
        <div class="linktree-list w-100 d-flex flex-column gap-3">
            ${acfLinks(a)}
            <a href="https://materprime.com.br/" rel="noopener" class="linktree-pill-btn d-flex align-items-center justify-content-center gap-2">
                ${GLOBE}
                <span>Conheça a Mater Prime</span>
            </a>
            ${ytButton(b, raw(`${b.nome}  no YouTube Mater Prime`))}
        </div>`
        }
    </div>
</main>`;
}

/* page-linktree-mater-preserva.php */
export function pageLinktreePreserva(ctx: Ctx): Raw {
  const b: Dict = ctx.blocks.linktree || {};
  const a = ctx.acf || {};
  return html`
<style type="text/css" data-no-optimize="1">
    #page-linktree {background: linear-gradient(to right, #92C366 0%, #92C366cc 100%);
    min-height: 100vh;
}
.linktree-avatar-wrapper {
    width: 300px;
    height:auto!important;
}
.bg_leaf {
    background-image: url(https://materprime.com.br/wp-content/uploads/2025/07/leaf_img-2.webp);
    background-size: 40%;
    background-position: 0 20%;
    background-repeat: no-repeat;
}
</style>
<main id="page-linktree" class="linktree-main">
    <div class="container d-flex flex-column align-items-center justify-content-center min-vh-100 py-5 px-3">
        <div class="d-flex align-items-center position-absolute top-0 end-0 mt-4">
        ${socialIcons(ctx.opt, "social-mp-btn")}
        </div>
            <div class="linktree-avatar-wrapper mb-4">
                <img src="https://materprime.com.br/wp-content/uploads/2025/07/logo_white.webp" alt="${b.nome}" class="rounded-circle shadow-lg" style="object-fit: cover;background-color: transparent;object-position: top;border-radius: 10px!important;border: none;" ${HERO}>
            </div>
        <div class="linktree-list w-100 d-flex flex-column gap-3 bg_leaf">
            ${ytButton(b, raw(`${b.nome}  no YouTube Mater Prime`))}
            ${acfLinks(a)}
            <a href="https://materprime.com.br/" rel="noopener" class="linktree-pill-btn d-flex align-items-center justify-content-center gap-2">
                ${GLOBE}
                <span>Conheça a Mater Prime</span>
            </a>
        </div>
    </div>
</main>`;
}

/* page-linktree-dr-rafael-portela.php */
export function pageLinktreeRafael(ctx: Ctx): Raw {
  const b: Dict = ctx.blocks.linktree || {};
  const a = ctx.acf || {};
  const desc = a.linktree_descricao || "Embriologista Especialista em Reprodução Assistida";
  const sub = a.linktree_subtitulo || "Sócio @materlab";
  const chamada = a.linktree_chamada || "Saiba mais sobre como eu posso te ajudar:";
  const l1t = a.link_1_titulo || "Conheça a Mater Prime";
  const l1u = a.link_1_url || "https://materprime.com.br/";
  const l2t = a.link_2_titulo || "Conheça o Mater Lab";
  const l2u = a.link_2_url || "https://materlab.com.br/";
  const l3t = a.link_3_titulo || "Entre em contato conosco!";
  const l3u: string = a.link_3_url || "tel:1150565900";
  const isTel = l3u.toLowerCase().startsWith("tel:");
  const extras: Raw[] = [];
  for (let i = 4; i <= 8; i++) {
    const t = a[`link_${i}_titulo`];
    const u = a[`link_${i}_url`];
    if (filled(t) && filled(u)) {
      const modal = u === "#modal_whatsapp" || u === "#";
      extras.push(html`<a href="${u}" ${modal ? raw('data-bs-toggle="modal" data-bs-target="#modal_whatsapp"') : raw('target="_blank" rel="noopener"')} class="linktree-pill-btn">${t}</a>`);
    }
  }
  return html`?>
<style type="text/css" data-no-optimize="1">
@media (max-width: 768px) {
    .linktree-avatar-wrapper {
        margin-top: 70px !important;
    }
}
</style>
<main id="page-linktree" class="linktree-main">
    <div class="container d-flex flex-column align-items-center justify-content-center min-vh-100 py-5 px-3">
        <div class="d-flex align-items-center position-absolute top-0 end-0 mt-4 me-3">
            ${socialIcons(ctx.opt, "social-mp-btn")}
        </div>
        ${
          b.foto?.url
            ? html`<div class="linktree-avatar-wrapper mb-3">
                <img src="${b.foto.url}" alt="${b.nome}" class="rounded-circle shadow-lg" style="object-fit: cover; background-color: #fff;" ${dims(b.foto)} ${HERO}>
            </div>`
            : b.logo?.url
              ? html`<div class="linktree-avatar-wrapper mb-3" style="height: auto">
                <img src="${b.logo.url}" alt="${b.nome}" class="rounded-circle shadow-lg" style="object-fit: contain; background-color: transparent; width: auto; height: auto; border: none; border-radius: 0 !important; object-position: top;" ${dims(b.logo)} ${HERO}>
            </div>`
              : ""
        }
        ${
          filled(b.lt)
            ? conteudo(b.lt)
            : html`<div class="linktree-bio text-center text-white mb-4 px-2" style="max-width: 480px;">
                <h1 class="fs-4 fw-bold mb-1 text-white" style="line-height: 1.35; letter-spacing: -0.2px;">
                    ${desc}
                </h1>
                <p class="fs-6 mb-3 text-white fw-bold" style="opacity: 1;">
                    ${sub}
                </p>
                <p class="fs-6 mb-0 text-white fw-semibold" style="letter-spacing: 0.1px;">
                    ${chamada}
                </p>
        </div>
        <div class="linktree-list w-100 d-flex flex-column gap-3">
                <a href="${l1u}" target="_blank" rel="noopener" class="linktree-pill-btn d-flex align-items-center justify-content-center gap-2">
                    ${GLOBE}
                    <span>${l1t}</span>
                </a>
                <a href="${l2u}" target="_blank" rel="noopener" class="linktree-pill-btn d-flex align-items-center justify-content-center gap-2">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                        <polyline points="15 3 21 3 21 9"></polyline>
                        <line x1="10" y1="14" x2="21" y2="3"></line>
                    </svg>
                    <span>${l2t}</span>
                </a>
                <a href="${l3u}" ${isTel ? "" : raw('target="_blank" rel="noopener"')} class="linktree-pill-btn d-flex align-items-center justify-content-center gap-2">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                    </svg>
                    <span>${l3t}</span>
                </a>
            ${extras}
            ${ytButton(b, html`${b.nome} no YouTube`)}
        </div>`
        }
    </div>
</main>`;
}
