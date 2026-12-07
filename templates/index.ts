import { html, raw, Raw } from "@/lib/html";
import type { RouteData } from "@/lib/types";
import { Ctx, makeCtx } from "./shared";
import { siteHeader, siteFooter } from "./chrome";
import { frontPage } from "./front-page";
import { pageDefault, singlePost, listing, notFound, politica } from "./basic";
import { EXTRA_TEMPLATES } from "./registry";

type TemplateFn = (ctx: Ctx) => Raw;

const TEMPLATES: Record<string, TemplateFn> = {
  "front-page.php": frontPage,
  "page.php": pageDefault,
  "single.php": singlePost,
  "index.php": (c) => listing(c, "index"),
  "home.php": (c) => listing(c, "index"),
  "archive.php": (c) => listing(c, "index"),
  "category.php": (c) => listing(c, "index"),
  "tag.php": (c) => listing(c, "index"),
  "search.php": (c) => listing(c, "search"),
  "404.php": notFound,
  "page-politica-de-privacidade.php": politica,
  ...EXTRA_TEMPLATES,
};

export type Rendered = {
  html: string;
  /** scripts inline que precisam rodar antes do site.js (ex.: window.MaterPrimeIntlConfig) */
  ctx: Ctx;
};

/** Renderiza a página inteira (header + template + footer), como o WordPress faria. */
export function renderPage(data: RouteData, siteUrl: string): Rendered {
  const ctx = makeCtx(data, siteUrl);
  const fn = TEMPLATES[data.template] || TEMPLATES[data.post?.type === "post" ? "single.php" : "page.php"];
  const body = html`${siteHeader(ctx)}${fn(ctx)}${siteFooter(ctx)}`;
  return { html: body.value, ctx };
}

export { raw };
