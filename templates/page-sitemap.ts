import { html, raw, Raw } from "@/lib/html";
import type { Dict } from "@/lib/types";
import { Ctx } from "./shared";

type Node = { title: string; link: string; children: Node[] | null };

function tree(nodes: Node[] | null): string {
  if (!nodes) return "";
  return "<ul>" + nodes.map((n) => `<li><a href="${n.link}">${n.title}</a>${tree(n.children)}</li>`).join("") + "</ul>";
}

/* page-sitemap.php (Mapa do site) */
export function pageSitemap(ctx: Ctx): Raw {
  const s: Dict = ctx.blocks.sitemap || {};
  return html`
<main id="page-sitemap">
    <div class="container-lg py-5">
        <h2>Páginas</h2>
        ${raw(tree(s.tree || null))}
        ${(s.cpts || []).map((c: Dict) => raw(`<h2>${c.label}</h2><ul>${c.items.map((i: Dict) => `<li><a href="${i.link}">${i.title}</a></li>`).join("")}</ul>`))}
        <h2>Posts do Blog</h2>
        <ul>
            ${raw((s.posts || []).map((i: Dict) => `<li><a href="${i.link}">${i.title}</a></li>`).join(""))}
        </ul>
    </div>
</main>`;
}
