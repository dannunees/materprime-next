/**
 * Mini motor de templates HTML (server-side).
 *
 * Os templates do tema PHP foram portados 1:1 para funções TypeScript que geram
 * exatamente a mesma marcação. Assim o CSS e o JS originais continuam valendo
 * sem nenhuma alteração visual.
 *
 *  - Interpolações são ESCAPADAS por padrão (equivalente a esc_html/esc_attr/esc_url).
 *  - raw(x) marca HTML confiável vindo do CMS (equivalente a wp_kses_post / echo direto).
 *  - Arrays são concatenados; null/undefined/false viram string vazia.
 */

export class Raw {
  constructor(public readonly value: string) {}
  toString() {
    return this.value;
  }
}

export type Html = Raw;

const ESC_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#039;",
};

/** Escapa texto/atributo (não escapa entidades já existentes, como o esc_html do WP). */
export function esc(v: unknown): string {
  if (v === null || v === undefined || v === false) return "";
  return String(v).replace(/&(?!#?[a-zA-Z0-9]+;)|[<>"']/g, (c) => ESC_MAP[c] ?? c);
}

export function raw(v: unknown): Raw {
  if (v instanceof Raw) return v;
  if (v === null || v === undefined || v === false) return new Raw("");
  return new Raw(String(v));
}

function render(v: unknown): string {
  if (v === null || v === undefined || v === false || v === true) return "";
  if (v instanceof Raw) return v.value;
  if (Array.isArray(v)) return v.map(render).join("");
  return esc(v);
}

export function html(strings: TemplateStringsArray, ...values: unknown[]): Raw {
  let out = strings[0];
  for (let i = 0; i < values.length; i++) {
    out += render(values[i]) + strings[i + 1];
  }
  return new Raw(out);
}

/** Junta vários fragmentos. */
export function join(parts: unknown[]): Raw {
  return new Raw(parts.map(render).join(""));
}

/** Atributos a partir de objeto: attrs({class:'a', loading:'lazy'}) => ' class="a" loading="lazy"' */
export function attrs(obj: Record<string, unknown>): Raw {
  let out = "";
  for (const [k, v] of Object.entries(obj)) {
    if (v === null || v === undefined || v === false) continue;
    out += ` ${k}="${esc(v)}"`;
  }
  return new Raw(out);
}

/** Equivalente a !empty() do PHP. */
export function filled(v: unknown): boolean {
  if (v === null || v === undefined || v === false) return false;
  if (v === "" || v === "0" || v === 0) return false;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === "object") return Object.keys(v as object).length > 0;
  return true;
}

/** strip_tags simples */
export function stripTags(s: unknown): string {
  return String(s ?? "").replace(/<[^>]*>/g, "");
}

/** nl2br do PHP */
export function nl2br(s: unknown): string {
  return String(s ?? "").replace(/(\r\n|\n\r|\r|\n)/g, "<br />$1");
}

/** rawurlencode do PHP */
export function rawurlencode(s: string): string {
  return encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
}

export function onlyDigits(s: unknown): string {
  return String(s ?? "").replace(/[^0-9]/g, "");
}

/** Remove espaços/quebras como a minificação de CSS feita no tema. */
export function minifyCss(css: string): string {
  return css
    .replace(/\/\*[^*]*\*+([^/][^*]*\*+)*\//g, "")
    .replace(/\r\n|\r|\n|\t/g, "")
    .replace(/ {2,}/g, " ");
}
