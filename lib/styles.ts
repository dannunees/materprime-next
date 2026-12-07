import { CSS } from "./generated/css";
import type { Dict } from "./types";

/** CSS específico de cada template (equivalente ao include do style-*.php no wp_head). */
const PAGE_CSS: Record<string, string> = {
  "front-page.php": "style-home",
  "page.php": "style-internas",
  "single.php": "style-internas",
  "index.php": "style-internas",
  "home.php": "style-internas",
  "archive.php": "style-internas",
  "category.php": "style-internas",
  "tag.php": "style-internas",
  "search.php": "style-internas",
  "page-tratamentos.php": "style-internas",
  "page-materiais-gratuitos.php": "style-internas",
  "page-sitemap.php": "style-sitemap",
  "pagina-mater-preserva.php": "style-mater-preserva",
  "page-fertilizando-sonhos.php": "style-fertilizando-sonhos",
  "page-agendar-primeira-consulta.php": "style-agendamento",
  "page-unidades.php": "style-unidades",
  "page-linktree.php": "style-linktree",
  "page-linktree-dr-rafael-portela.php": "style-linktree",
  "page-linktree-mater-preserva.php": "style-linktree",
  "page-linktree-dr-rodrigo-rosa.php": "style-linktree",
  "page-telemedicina.php": "style-telemedicina",
  "pagina-medicos.php": "style-medicos",
  "single-regiao.php": "style-regiao",
  "page-sobre.php": "style-sobre",
  "template-regionais-v2.php": "style-regionais-v2",
  "page-calendario.php": "style-calculadora",
  "page-imprensa.php": "style-imprensa",
};

const TOKENS: Record<string, string> = {
  primary_color: "primary_color",
  secondery_color: "secondery_color",
  third_color: "third_color",
  menu_color: "menu_color",
  menu_hover_color: "menu_hover_color",
  menu_bg_hover_color: "menu_background_hover_color",
  submenu_color: "submenu_color",
  submenu_bgcolor: "submenu_bgcolor",
  submenu_hover_color: "submenu_hover_color",
  submenu_hover_bgcolor: "submenu_hover_bgcolor",
  footer_bg_color: "footer_bg_color",
  footer_title_color: "footer_title_color",
  footer_color: "footer_color",
  footer_link_hover_color: "footer_link_hover_color",
};

/** assets/css/style.php com as cores do Redux. */
export function themeCss(opt: Dict): string {
  return (CSS["theme"] || "").replace(/__([a-z_]+)__/g, (_m, k: string) => {
    const key = TOKENS[k] || k;
    const v = opt?.[key];
    return typeof v === "string" ? v : "";
  });
}

export function pageCss(template: string): string {
  const k = PAGE_CSS[template];
  return k ? CSS[k] || "" : "";
}

export function pageCssKey(template: string): string {
  return PAGE_CSS[template] || "";
}

export const CRITICAL_BOOTSTRAP = CSS["bootstrap.critical.min"] || "";
