import type { Raw } from "@/lib/html";
import type { Ctx } from "./shared";
import { pageTratamentos, pageTelemedicina, pageSobre } from "./pages-a";
import { pageUnidades } from "./pages-b";
import { paginaMedicos } from "./pagina-medicos";
import { pageImprensa } from "./page-imprensa";
import { pageFertilizando } from "./page-fertilizando";
import { pageCalendario } from "./page-calendario";
import { pageLinktree, pageLinktreeRodrigo, pageLinktreePreserva, pageLinktreeRafael } from "./linktree";
import { pageSitemap } from "./page-sitemap";
import { pageMateriais } from "./page-materiais";
import { pageAgendar } from "./page-agendar";
import { paginaMaterPreserva } from "./pagina-mater-preserva";
import { singleRegiao } from "./single-regiao";
import { templateRegionaisV2 } from "./template-regionais-v2";

/** Templates específicos do tema (page-*.php, pagina-*.php, single-regiao.php, template-regionais-v2.php). */
export const EXTRA_TEMPLATES: Record<string, (ctx: Ctx) => Raw> = {
  "page-tratamentos.php": pageTratamentos,
  "page-telemedicina.php": pageTelemedicina,
  "page-sobre.php": pageSobre,
  "page-unidades.php": pageUnidades,
  "pagina-medicos.php": paginaMedicos,
  "page-imprensa.php": pageImprensa,
  "page-fertilizando-sonhos.php": pageFertilizando,
  "page-calendario.php": pageCalendario,
  "page-linktree.php": pageLinktree,
  "page-linktree-dr-rodrigo-rosa.php": pageLinktreeRodrigo,
  "page-linktree-mater-preserva.php": pageLinktreePreserva,
  "page-linktree-dr-rafael-portela.php": pageLinktreeRafael,
  "page-sitemap.php": pageSitemap,
  "page-materiais-gratuitos.php": pageMateriais,
  "page-agendar-primeira-consulta.php": pageAgendar,
  "pagina-mater-preserva.php": paginaMaterPreserva,
  "single-regiao.php": singleRegiao,
  "template-regionais-v2.php": templateRegionaisV2,
};
