import { html, raw, Raw, esc } from "@/lib/html";
import { Ctx } from "./shared";
import { sidebarLinks, cta2 } from "./parts";
import { INLINE_SCRIPTS } from "./inline-scripts";
import { CALENDARIO_MARKUP } from "./calendario-markup";

const DATEPICKER_INIT = `jQuery(function() {
        jQuery('.data').datepicker({
            dateFormat: 'dd/mm/yy',
            dayNames: ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'],
            dayNamesMin: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S', 'D'],
            dayNamesShort: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
            monthNames: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'],
            monthNamesShort: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
            nextText: 'Próximo',
            prevText: 'Anterior'
        });
    });`;

/* page-calendario.php (Calculadora do Período Fértil) */
export function pageCalendario(ctx: Ctx): Raw {
  const markup = CALENDARIO_MARKUP.replace("__TITLE__", ctx.title).replace("__CONVERSAO__", esc(ctx.home(ctx.path)));
  return html`
<main id="main" class="py-5">
	<section id="form-calculadora" class="pb-5">
		<div class="container-lg">
${raw(markup)}<script>${raw(INLINE_SCRIPTS.calendario)}</script>
		</div>
	</section>
	<section id="page-calculadora-texto">
	<div class="container-lg">
            <div class="row">
                <div class="col-12 col-md-8">
                    <div class="content-wrapper">
                        ${raw(ctx.post?.content)}
                    </div>
                </div>
                <aside class="col-12 col-md-4 mt-5 mt-md-0">
                    ${sidebarLinks(ctx)}
                </aside>
            </div>
        </div>
	</section>
</main>
    ${cta2(ctx, ctx.blocks.cta2)}
<script src="/wp-includes/js/jquery/jquery.min.js" defer></script>
<script src="/wp-includes/js/jquery/ui/core.min.js" defer></script>
<script src="/wp-includes/js/jquery/ui/datepicker.min.js" defer></script>
<script>document.addEventListener('DOMContentLoaded',function(){${raw(DATEPICKER_INIT)}});</script>
<link rel="stylesheet" href="/assets/calendario/jquery-ui.css" media="print" onload="this.media='all'">`;
}
