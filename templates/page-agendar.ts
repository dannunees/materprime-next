import { html, raw, Raw, filled, stripTags } from "@/lib/html";
import { imgUrl, isImg } from "@/lib/img";
import { Ctx } from "./shared";
import { cta2 } from "./parts";
import { avaliacoesUnidades } from "./parts-reviews";
import { unidadesSection } from "./front-page";

/* page-agendar-primeira-consulta.php */
export function pageAgendar(ctx: Ctx): Raw {
  const a = ctx.acf || {};
  const B = ctx.blocks;
  const deskV = a.ag_img_desk;
  const desk = imgUrl(deskV);
  const mob = imgUrl(a.ag_img_mob); // no tema o fallback aponta para uma variável inexistente
  const dims = isImg(deskV) && deskV.width && deskV.height ? raw(` width="${deskV.width}" height="${deskV.height}"`) : raw("");
  const dep = B.depoimentos_home || {};
  return html`
<main class="agendamento-page">
   <section class="hero-mater position-relative bg-white">
    ${
      desk
        ? html`<picture class="hero-mater__bg">
            <source media="(max-width: 991px)" srcset="${mob}">
            <img src="${desk}" alt="${stripTags(a.ag_titulo)}" class="w-100 h-auto h-md-100 object-fit-cover"${dims} data-no-lazy="1" loading="eager" fetchpriority="high">
        </picture>`
        : ""
    }
    <div class="hero-mater__overlay"></div>
    <div class="container-lg position-relative py-4" style="z-index: 2;">
        <div class="row">
            <div class="col-8 col-lg-6 order-1 mb-4 hero-mater__col-left">
                <div class="hero-mater__text">
                    <h1 class="hero-mater__title">
                        ${raw(a.ag_titulo)}
                    </h1>
                    <div class="hero-mater__desc">
                        ${raw(a.ag_texto)}
                    </div>
                </div>
            </div>
            <div class="col-lg-6 order-lg-2 d-none d-lg-block"></div>
            <div class="col-12 col-lg-6 order-2 order-lg-4 d-flex flex-row flex-md-column align-items-lg-end justify-content-center justify-content-lg-end gap-3 mb-4">
                <div class="col-6 col-lg-12 hm-badge hm-badge--floating">
                    <div class="hm-badge__icon text-primary px-2">
                        <span aria-hidden="true" style="display:inline-block;width:30px;height:44px;background:url(/wp-content/uploads/2026/08/icone-certificado.webp) center / contain no-repeat;"></span>
                    </div>
                    <div class="hm-badge__text">
                        <p class="hm-badge__title mb-1">Referência em reprodução humana na América Latina</p>
                        <p class="m-0">Mais de 14 anos de história ajudando a construir famílias.</p>
                    </div>
                </div>
                <div class="col-6 col-lg-12 hm-badge hm-badge--floating">
                    <div class="text-white d-flex align-items-center justify-content-center">
                         <img src="https://materprime.com.br/wp-content/uploads/2026/08/calendario.webp" width="44" height="44" alt="">
                    </div>
                    <div class="hm-badge__text">
                        <p class="hm-badge__title mb-1">Atendimento rápido e acolhedor</p>
                        <p class="m-0">Nossa equipe entrará em contato em até 1 dia útil.</p>
                    </div>
                </div>
            </div>
            <div class="col-12 col-lg-6 order-2 order-lg-3 mb-4 hero-mater__col-left">
                <div class="hero-mater__form-wrapper">
                   <form class="form_whatsapp w-form-contato js-whatsapp-form" id="Form_WhatsAppDesktop" action="${ctx.site.theme_uri}/template-parts/envio_form/form.php" method="post">
                        <input type="hidden" name="tipo_form" id="js-input-tipo-form" value="formulario_agendar_primeira_consulta">
                        <input type="hidden" id="url_conversao_formulario" name="url_conversao" value="${ctx.home(ctx.path)}">
                        <input type="hidden" id="url_de_origem_formulario" class="inputCurrent" name="url_de_origem">
                        <input type="hidden" id="url_referrer_formulario" class="inputReferrer" name="url_referrer">
                        <div class="row g-3">
                            <div class="col-12 col-md-6">
                                <div class="hm-input-group">
                                    <label class="hm-label" for="nome_formulario_whatsapp">Nome*</label>
                                    <div class="hm-input-wrap">
                                        <span class="hm-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg></span>
                                        <input type="text" class="hm-input" id="nome_formulario_whatsapp" name="nome" placeholder="Digite seu nome*" required onclick="getCookie('whatsapp')">
                                    </div>
                                </div>
                            </div>
                            <div class="col-12 col-md-6">
                                <div class="hm-input-group">
                                    <label class="hm-label" for="email_formulario_whatsapp">E-mail*</label>
                                    <div class="hm-input-wrap">
                                        <span class="hm-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg></span>
                                        <input type="email" class="hm-input" id="email_formulario_whatsapp" name="email" placeholder="Digite seu e-mail*" required>
                                    </div>
                                </div>
                            </div>
                            <div class="col-12 col-md-4">
                                <div class="hm-input-group">
                                    <label class="hm-label" for="celular_formulario_whatsapp_pagina">Whatsapp com DDD*</label>
                                    <div class="hm-input-wrap phone-flag-wrapper">
                                        <input type="tel" class="hm-input" id="celular_formulario_whatsapp_pagina" name="celular" required>
                                    </div>
                                </div>
                            </div>
                            <div class="col-12 col-md-4">
                                <div class="hm-input-group">
                                    <label class="hm-label" for="unidade_formulario">Unidade</label>
                                    <div class="hm-input-wrap">
                                        <span class="hm-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg></span>
                                        <select class="hm-input hm-select" id="unidade_formulario" name="unidade" required>
                                            <option value="" disabled selected>Selecione*</option>
                                            <option value="Moema">Unidade Moema</option>
                                            <option value="Nordeste">Unidade Nordeste</option>
                                            <option value="Sorocaba">Unidade Sorocaba</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div class="col-12 col-md-4">
                                <div class="hm-input-group">
                                    <label class="hm-label" for="interesse_formulario_whatsapp">Qual o seu interesse?</label>
                                    <div class="hm-input-wrap">
                                        <span class="hm-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg></span>
                                        <select class="hm-input hm-select" id="interesse_formulario_whatsapp" name="interesse" required>
                                            <option value="" disabled selected>Selecione*</option>
                                            <option value="FIV">FIV</option>
                                            <option value="Congelamento de óvulos">Congelamento de óvulos</option>
                                            <option value="Programa de ovorecepção">Programa de ovorecepção</option>
                                            <option value="Doação de óvulos">Doação de óvulos</option>
                                            <option value="Inseminação artificial">Inseminação artificial</option>
                                            <option value="Doação de sêmen">Doação de sêmen</option>
                                            <option value="Útero de substituição">Útero de substituição</option>
                                            <option value="Coito programado">Coito programado</option>
                                            <option value="Outros assuntos">Outros assuntos</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div class="col-12">
                                <div class="hm-input-group">
                                    <label class="hm-label" for="mensagem_formulario_whatsapp">Mensagem</label>
                                    <div class="hm-input-wrap">
                                        <span class="hm-icon hm-icon-textarea"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg></span>
                                        <textarea class="hm-input hm-textarea" id="mensagem_formulario_whatsapp" rows="2" name="mensagem" placeholder="Digite sua mensagem*" required></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <input type="submit" class="hm-btn-submit mt-3" id="botao_contato" value="Quero falar com a Mater Prime">
                        <div class="hm-privacy mt-3">
                            <label class="d-flex align-items-start gap-2 m-0" for="aceito">
                                <input type="radio" name="aceito" id="aceito" checked class="mt-1">
                                <span>Ao clicar em "Enviar mensagem", você concorda com a <a href="${ctx.home("/politica-de-privacidade/")}" target="_blank">POLÍTICA DE PRIVACIDADE</a></span>
                            </label>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>
</section>
<section class="sessao-avaliacoes-unidade py-5 position-relative overflow-hidden js-slider-wrapper">
    <div class="container-lg position-relative z-1">
         ${filled(dep.titulo) ? html`<h2 class="titulo-depoimentos text-center mb-4">
                ${raw(dep.titulo)}
            </h2>` : ""}
        <div class="position-relative" id="depoimentos-home">
                ${avaliacoesUnidades(B.reviews)}
                    <p class="text-center"><span class="btn-agendar-header position-relative z-2 d-inline-flex px-md-5 py-3 text-center">
            Dê o primeiro passo rumo ao seu sonho
           <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"> <line x1="7" y1="17" x2="17" y2="7"></line> <polyline points="7 7 17 7 17 17"></polyline> </svg>
        </span></p>
                </div>
    </div>
</section>
${unidadesSection(ctx, B.unidades_home, false)}
    ${cta2(ctx, B.cta2)}
</main>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/intl-tel-input/17.0.8/css/intlTelInput.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/intl-tel-input/17.0.8/js/intlTelInput.min.js" defer></script>`;
}
