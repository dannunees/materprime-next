/**
 * Vídeos do YouTube colocados direto no conteúdo do WordPress (<iframe src="youtube.com/embed/...">)
 * viram uma "fachada": a miniatura do vídeo com o botão de play. O player do YouTube (~1 MB de JS,
 * cookies de terceiros e centenas de ms de processamento) só carrega quando o visitante clica.
 * O iframe criado no clique recebe os mesmos atributos (largura, altura, classes) do original.
 */
const YT = /(?:youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/;

const PLAY_SVG =
  '<svg width="68" height="48" viewBox="0 0 68 48" aria-hidden="true" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)"><path d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79.13 34 0 34 0S12.21.13 6.9 1.55c-2.93.78-4.63 3.26-5.42 6.19C.06 13.05 0 24 0 24s.06 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 47.87 34 48 34 48s21.79-.13 27.1-1.55c2.93-.78 4.64-3.26 5.42-6.19C67.94 34.95 68 24 68 24s-.06-10.95-1.48-16.26z" fill="#f00"/><path d="M45 24 27 14v20" fill="#fff"/></svg>';

const ON_CLICK =
  "var f=document.createElement('iframe'),a=JSON.parse(this.dataset.attrs||'{}');for(var k in a)f.setAttribute(k,a[k]);f.src=this.dataset.src;f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';f.allowFullscreen=true;this.replaceWith(f)";

function attr(tag: string, name: string): string | undefined {
  const m = tag.match(new RegExp(`\\s${name}=(["'])([\\s\\S]*?)\\1`, "i"));
  return m ? m[2] : undefined;
}

function escAttr(v: string): string {
  return v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

export function youtubeFacades(doc: string): string {
  return doc.replace(/<iframe\b[^>]*>\s*<\/iframe>/gi, (tag) => {
    const src = attr(tag, "src") || "";
    const m = src.match(YT);
    if (!m) return tag;
    const id = m[1];
    const w = parseInt(attr(tag, "width") || "0", 10);
    const h = parseInt(attr(tag, "height") || "0", 10);
    const keep: Record<string, string> = {};
    for (const k of ["width", "height", "class", "style", "title", "referrerpolicy"]) {
      const v = attr(tag, k);
      if (v) keep[k] = v;
    }
    const sep = src.includes("?") ? "&" : "?";
    const play = src.replace(/&amp;/g, "&") + `${sep}autoplay=1`;
    const title = attr(tag, "title") || "YouTube";
    const size = w && h ? `width:${w}px;max-width:100%;aspect-ratio:${w}/${h};height:auto;` : "";
    const style = `${size}display:inline-block;border:0;padding:0;cursor:pointer;background:#000 url(https://i.ytimg.com/vi/${id}/hqdefault.jpg) center/cover no-repeat;${keep.style || ""}`;
    return `<button type="button" class="mp-yt-facade${keep.class ? " " + escAttr(keep.class) : ""}" aria-label="Reproduzir vídeo: ${escAttr(title)}" data-src="${escAttr(play)}" data-attrs="${escAttr(JSON.stringify(keep))}" onclick="${ON_CLICK}" style="${escAttr(style)}">${PLAY_SVG}</button>`;
  });
}
