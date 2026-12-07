// Converte os CSS do tema (styles/*.css) em strings minificadas importáveis (lib/generated/css.ts).
// Roda automaticamente antes do "dev" e do "build".
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join, basename } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const dir = join(root, "styles");
const out = join(root, "lib", "generated");
mkdirSync(out, { recursive: true });

const minify = (css) =>
  css
    .replace(/\/\*[^*]*\*+([^/][^*]*\*+)*\//g, "")
    .replace(/\r\n|\r|\n|\t/g, " ")
    .replace(/ {2,}/g, " ")
    .replace(/\s*([{};])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();

const entries = readdirSync(dir)
  .filter((f) => f.endsWith(".css"))
  .sort()
  .map((f) => [basename(f, ".css"), minify(readFileSync(join(dir, f), "utf8"))]);

let ts = "// ARQUIVO GERADO por scripts/build-css.mjs — edite os arquivos em styles/ e não este.\n";
ts += "export const CSS: Record<string, string> = {\n";
for (const [k, v] of entries) ts += `  ${JSON.stringify(k)}: ${JSON.stringify(v)},\n`;
ts += "};\n";
writeFileSync(join(out, "css.ts"), ts);
console.log(`[build-css] ${entries.length} folhas de estilo geradas em lib/generated/css.ts`);
