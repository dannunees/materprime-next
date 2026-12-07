// Minifica public/assets/js/site.js -> site.min.js (equivalente ao custom.min.js do tema).
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { minify } from "terser";

const root = new URL("..", import.meta.url).pathname;
const src = join(root, "public/assets/js/site.js");
const out = join(root, "public/assets/js/site.min.js");
const code = readFileSync(src, "utf8");
const result = await minify(code, { compress: true, mangle: { reserved: ["carregarVideoYoutube", "toggleLeiaMais"] }, toplevel: false });
writeFileSync(out, result.code);
console.log(`[build-js] site.min.js gerado (${result.code.length} bytes)`);
