import { html, raw, Raw, filled, stripTags } from "@/lib/html";
import { imgUrl, isImg } from "@/lib/img";
import { Ctx, HERO } from "./shared";
import { avaliacoesRegiao } from "./parts-reviews";

/* single-regiao.php */
export function singleRegiao(ctx: Ctx): Raw {
  const a = ctx.acf || {};
  const f = (v: unknown) => (filled(v) ? String(v).split("[estado]").join(ctx.title) : "");
  const heroTitulo = f(a.hero_titulo);
  const deskV = a.hero_bg_desk;
  const desk = imgUrl(deskV);
  const mob = imgUrl(a.hero_bg_mob) || desk;
  const dims = isImg(deskV) && deskV.width && deskV.height ? raw(` width="${deskV.width}" height="${deskV.height}"`) : raw("");
  const passos = [1, 2, 3, 4, 5].map((i) => a[`fiv_passo_${i}`]);
  const cards: { img: unknown; txt: string }[] = [];
  for (let i = 1; i <= 5; i++) {
    const img = a[`card_${i}_img`];
    const txt = a[`card_${i}_txt`];
    if (filled(img) && filled(txt)) cards.push({ img, txt });
  }
  const agenImgs = [1, 2, 3].map((i) => a[`agendamento_img_${i}`]).filter((x) => filled(x));
  const videoUrl: string = a.video_url || "";
  const m = videoUrl.match(/(?:youtube(?:-nocookie)?\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/i);
  const thumb = m ? `https://img.youtube.com/vi/${m[1]}/maxresdefault.jpg` : "";
  return html`
<main id="page-regiao">
    <section class="hero-regiao position-relative d-flex align-items-center" style="min-height: 100vh;">
        ${
          desk
            ? html`<picture class="hero-regiao__bg">
                <source media="(max-width: 767px)" srcset="${mob}">
                <img src="${desk}" alt="${stripTags(heroTitulo)}" class="w-100 h-100 object-fit-cover" ${dims} ${HERO}>
            </picture>`
            : ""
        }
        <div class="hero-regiao__overlay"></div>
        <div class="container-lg position-relative py-5" style="z-index: 2;">
            <div class="row">
                <div class="col-12 col-md-8 col-lg-6 hero-regiao__content">
                    <h1 class="hero-regiao__title mb-3">
                        ${raw(heroTitulo)}
                    </h1>
                    <p class="hero-regiao__desc mb-4 mb-md-5">
                        ${raw(f(a.hero_texto))}
                    </p>
                    <div class="hero-regiao__form-box">
                        <h2 class="hr-form-title text-center mb-4">
                            Preencha o formulário para tirar suas dúvidas ou marcar sua consulta.
                        </h2>
                        <form class="form_banner wp-form-banner js-banner-form" id="form_regiao" action="${ctx.site.theme_uri}/template-parts/envio_form/form.php" method="post">
                            <input type="hidden" name="tipo_form" value="formulario_whatsapp_regiao">
                            <input type="hidden" name="url_conversao" value="${ctx.home(ctx.path)}">
                            <input type="hidden" name="url_de_origem" class="inputCurrent">
                            <input type="hidden" name="url_referrer" class="inputReferrer">
                            <div class="row g-3">
                                <div class="col-12 col-md-6">
                                    <input type="text" name="nome" class="form-control hr-input" placeholder="Nome" aria-label="Seu nome" required onclick="getCookie('whatsapp')">
                                </div>
                                <div class="col-12 col-md-6">
                                    <input type="text" name="celular" class="form-control hr-input" placeholder="DDD + Celular*" aria-label="DDD mais Celular" required pattern="\\+55 \\(\\d{2}\\) \\d{5}-\\d{4}">
                                </div>
                                <div class="col-12">
                                    <input type="email" name="email" class="form-control hr-input" placeholder="E-mail" aria-label="Seu e-mail" required>
                                </div>
                                <div class="col-12">
                                    <input type="text" name="mensagem" class="form-control hr-input" placeholder="Mensagem" aria-label="Sua mensagem">
                                </div>
                            </div>
                            <div class="hr-privacy mt-3 d-flex align-items-center gap-2">
                                <input type="radio" name="aceito" id="aceito_regiao" checked>
                                <label for="aceito_regiao" class="m-0 color-white">Ao clicar em "Quero agendar" você concorda com a <a href="${ctx.home("/politica-de-privacidade/")}" target="_blank">Política de Privacidade</a></label>
                            </div>
                            <button type="submit" class="btn hr-btn-submit w-100 mt-4">ENVIAR</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </section>
<section id="sobre" class="section-fiv position-relative pb-5" style="background-color: #90276D;">
    <div class="fiv-seta-topo text-center position-absolute w-100" style="top: 0; left: 0; transform: translateY(-1px);">
        <img src="https://materprime.com.br/wp-content/uploads/2026/08/icon-como-funciona.webp" width="190" height="51" alt="" loading="lazy">
    </div>
    <div class="container-lg pt-5">
        <div class="row mb-5">
            <div class="col-12 text-center text-white">
                <h2 class="fw-bold mb-3 mt-3" style="color: #ffffff; font-size: 2.2rem;">
                    ${raw(f(a.fiv_titulo))}
                </h2>
            </div>
        </div>
        <div class="row row-cols-1 row-cols-md-3 row-cols-lg-5 justify-content-center fiv-image-grid">
            ${passos.map((texto, idx) => {
              const n = idx + 1;
              const ancora = n === 2 ? "#consulta-online" : n === 4 ? "#medicacoes" : n === 5 ? "#agendamento" : "";
              return html`
                <div class="col fiv-box fiv-box-${n}">
                    <div class="fiv-image-wrapper">
                        <img src="https://materprime.com.br/wp-content/uploads/2026/08/como-funciona${n}.webp" alt="Passo ${n}" class="img-fluid d-block mx-auto" width="300" height="300" loading="lazy">
                        <div class="fiv-text-overlay">
                            <p>${raw(texto)}</p>
                            ${ancora ? html`<a href="${ancora}" class="fiv-plus-link" title="Saiba mais">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
                                </a>` : ""}
                        </div>
                    </div>
                </div>`;
            })}
        </div>
        <div class="row mt-5 pt-3">
            <div class="col-12 text-center">
                <a href="#form_regiao" class="btn-white bg-white rounded-pill px-5 py-3 fw-bold shadow-sm" >
                    Quero marcar uma consulta
                </a>
            </div>
        </div>
    </div>
</section>
<section id="consulta-online" class="py-5 position-relative overflow-hidden bg-white">
    <span aria-hidden="true" class="position-absolute end-0 top-50 translate-middle-y d-none d-lg-block" style="z-index: 999;pointer-events: none;width: 12%;height: 100%;background: url(/wp-content/uploads/2026/08/efeito-bg.webp) center / 100% 100% no-repeat;"></span>
    <div class="container-lg position-relative" style="z-index: 2;">
        <div class="row justify-content-center mb-4 mb-lg-5">
            <div class="col-12 col-lg-10 text-center">
                <h2 class="fw-bold mb-4" style="color: #90276D;">
                    ${raw(f(a.consulta_titulo))}
                </h2>
                <div class="texto-padrao">
                    ${raw(f(a.consulta_texto))}
                </div>
            </div>
        </div>
        <div class="position-relative px-md-4 js-slider-wrapper">
            <div class="d-flex gap-3 gap-lg-4 pb-4 pt-2 js-slider-track consulta-track custom-scrollbar" style="scroll-snap-type: x mandatory; overflow-x: auto;">
                ${cards.map((c) => html`
                    <div class="item-slider consulta-card-wrap flex-shrink-0" style="scroll-snap-align: center;">
                        <div class="consulta-card bg-white h-100 shadow-sm">
                            <div class="consulta-card__img">
                                <img src="${imgUrl(c.img)}" alt="${c.txt}" class="w-100 h-100 object-fit-cover" loading="lazy" width="250" height="250">
                            </div>
                            <div class="consulta-card__txt">
                                ${c.txt}
                            </div>
                        </div>
                    </div>`)}
            </div>
            <button class="position-absolute top-50 start-0 translate-middle-y btn p-0 border-0 js-btn-prev d-lg-none" style="color: #90276D; background: transparent;" aria-label="Anterior">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
            <button class="position-absolute top-50 end-0 translate-middle-y btn p-0 border-0 js-btn-next d-lg-none" style="color: #90276D; background: transparent;" aria-label="Próximo">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 18l6-6-6-6"/></svg>
            </button>
            <div class="d-flex justify-content-center gap-2 mt-1 unidades-pagination d-lg-none"></div>
        </div>
        <div class="text-center mt-4 mt-lg-5">
            <a href="#form_regiao" class="btn rounded-pill px-5 py-3 fw-bold text-white shadow" style="background-color: #90276D; transition: 0.3s; font-size: 1.05rem;">
                Quero agendar uma consulta!
            </a>
        </div>
    </div>
</section>
<section id="medicacoes" class="py-5 position-relative bg-white">
    <div class="container-lg">
        <div class="row align-items-center">
            <div class="col-12 col-lg-6 mb-5 mb-lg-0 pe-lg-5">
                <h2 class="fw-bold mb-4" style="color: #90276D;">
                    ${raw(f(a.medicacoes_titulo))}
                </h2>
                <div class="texto-padrao">
                    ${raw(f(a.medicacoes_texto))}
                </div>
            </div>
            <div class="col-12 col-lg-6 ps-lg-4">
                <div class="med-box mb-4 mb-lg-5">
                    <div class="med-box__icon shadow-sm">
                        <img src="https://materprime.com.br/wp-content/uploads/2026/08/icone-1.webp" alt="Ícone Ultrassom" width="90" height="90" loading="lazy">
                    </div>
                    <div class="med-box__content">
                        <h3 class="fw-bold mb-2" style="color: #90276D; font-size: 1.25rem;">
                            ${f(a.med_box_1_titulo)}
                        </h3>
                        <p class="m-0" style="color: #484848; font-size: 0.95rem; line-height: 1.5;">
                            ${raw(f(a.med_box_1_texto))}
                        </p>
                    </div>
                </div>
                <div class="med-box">
                    <div class="med-box__icon shadow-sm">
                        <img src="https://materprime.com.br/wp-content/uploads/2026/08/icone-2.webp" alt="Ícone Ultrassons" width="90" height="90" loading="lazy">
                    </div>
                    <div class="med-box__content">
                        <h3 class="fw-bold mb-2" style="color: #90276D; font-size: 1.25rem;">
                            ${f(a.med_box_2_titulo)}
                        </h3>
                        <p class="m-0" style="color: #484848; font-size: 0.95rem; line-height: 1.5;">
                            ${raw(f(a.med_box_2_texto))}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>
<section id="agendamento" class="py-5 position-relative bg-white">
    <span aria-hidden="true" class="position-absolute start-0 top-50 d-none d-lg-block" style="z-index: 999;pointer-events: none;width: 12%;height: 100%;transform: rotate(180deg);background: url(/wp-content/uploads/2026/08/efeito-bg.webp) center / 100% 100% no-repeat;"></span>
    <div class="container-lg">
        <div class="agendamento-box p-4 p-lg-5 shadow-lg">
            <div class="row align-items-center">
                <div class="col-12 col-lg-6 order-1 order-lg-2 mb-4 mb-lg-0 ps-lg-5">
                    <h2 class="fw-bold mb-4 text-white">
                        ${raw(f(a.agendamento_titulo))}
                    </h2>
                    <div class="agendamento-texto text-white">
                        ${raw(f(a.agendamento_texto))}
                    </div>
                </div>
                <div class="col-12 col-lg-6 order-2 order-lg-1">
                    <div class="position-relative js-slider-wrapper">
                        <div class="d-flex js-slider-track custom-scrollbar" style="scroll-snap-type: x mandatory; overflow-x: auto; border-radius: 20px;">
                            ${agenImgs.map((img) => html`
                                <div class="item-slider flex-shrink-0 w-100" style="scroll-snap-align: center;">
                                    <div class="agendamento-img-wrap">
                                        <img src="${imgUrl(img)}" alt="Sala de Procedimento" class="w-100 h-100 object-fit-cover" loading="lazy" width="600" height="400">
                                    </div>
                                </div>`)}
                        </div>
                        <button class="position-absolute top-50 translate-middle-y btn p-0 border-0 js-btn-prev" style="color: #fff; background: transparent; left: 15px;" aria-label="Anterior">
                            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="filter: drop-shadow(0px 2px 4px rgba(0,0,0,0.5));"><path d="M15 18l-6-6 6-6"/></svg>
                        </button>
                        <button class="position-absolute top-50 translate-middle-y btn p-0 border-0 js-btn-next" style="color: #fff; background: transparent; right: 15px;" aria-label="Próximo">
                            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="filter: drop-shadow(0px 2px 4px rgba(0,0,0,0.5));"><path d="M9 18l6-6-6-6"/></svg>
                        </button>
                        <div class="d-flex justify-content-center gap-2 mt-3 unidades-pagination agendamento-dots"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>
<section id="depoimentos-home" class="position-relative overflow-hidden">
 ${avaliacoesRegiao(ctx.blocks.avaliacoes_regiao)}
 </section>
 <section id="video-explicativo" class="py-5 bg-white text-center">
    <div class="container-lg">
        <div class="row justify-content-center">
            <div class="col-12 col-lg-9">
                ${
                  filled(videoUrl)
                    ? html`<div class="video-wrapper shadow-lg position-relative rounded-4 overflow-hidden js-open-yt-modal cursor-pointer" data-bs-toggle="modal" data-bs-target="#modal_video_youtube" data-video-url="${videoUrl.replace("watch?v=", "embed/")}?autoplay=1">
                        <img src="${thumb}" alt="Assista ao Vídeo" class="w-100 h-100 object-fit-cover" loading="lazy" width="850" height="478">
                        <div class="play-button position-absolute top-50 start-50 translate-middle">
                            <svg width="80" height="80" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="50" cy="50" r="50" fill="#ffffff" fill-opacity="0.9"/>
                                <path d="M70 50L38 68.475V31.525L70 50Z" fill="#90276D"/>
                            </svg>
                        </div>
                    </div>`
                    : ""
                }
            </div>
        </div>
    </div>
</section>
<section id="cta-footer" class="position-relative pt-5 pb-5">
    <div class="cta-seta-topo text-center position-absolute w-100" style="top: 0; left: 0;">
        <svg width="60" height="30" viewBox="0 0 60 30" fill="none">
            <path d="M0 0H60L30 30L0 0Z" fill="#ffffff"/>
            <path d="M20 10L30 20L40 10" stroke="#90276D" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
    </div>
    <picture class="cta-bg-picture position-absolute top-0 start-0 w-100 h-100" style="z-index: 1;">
        <source media="(max-width: 991px)" srcset="https://materprime.com.br/wp-content/uploads/2026/08/cta-mobile-1.webp">
        <img src="https://materprime.com.br/wp-content/uploads/2026/08/cta-1.webp" alt="Recepção Mater Prime" class="w-100 h-100 object-fit-cover" loading="lazy" width="2561" height="562">
    </picture>
    <div class="cta-overlay position-absolute top-0 start-0 w-100 h-100" style="z-index: 2;"></div>
    <div class="container-lg position-relative pt-4" style="z-index: 3;">
        <div class="row align-items-center">
            <div class="col-12 col-lg-5 text-center text-lg-start pt-lg-4">
                <h2 class="fw-bold mb-3 text-white">
                    ${raw(f(a.cta_titulo))}
                </h2>
                <p class="mb-4 text-white" style="font-size: 1.05rem; line-height: 1.5; opacity: 0.9;">
                    ${raw(f(a.cta_texto))}
                </p>
                <a href="#form_regiao" class="btn-white rounded-pill px-5 py-3 fw-bold shadow-sm" style="color: #90276D; transition: 0.3s;">
                    Entre em contato!
                </a>
            </div>
        </div>
    </div>
</section>
</main>
<div class="modal fade" id="modal_video_youtube" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content bg-transparent border-0">
            <div class="modal-header border-0 justify-content-end p-0 mb-2">
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body p-0">
                <div class="ratio ratio-16x9 bg-dark rounded-3 overflow-hidden shadow-lg">
                    <iframe id="iframe-player-youtube" src="" title="Vídeo" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                </div>
            </div>
        </div>
    </div>
</div>`;
}
