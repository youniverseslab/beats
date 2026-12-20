// Comprobaciones automáticas de la app. GitHub las ejecuta en cada subida (.github/workflows/comprobar.yml)
// y también se pueden lanzar a mano: node scripts/comprobar.mjs
// Es el mismo archivo en todas las apps del Lab que lo usan: si se mejora, copiarlo a las demás.
//  1. Que los JSON (y el manifest) se puedan leer.
//  2. Que el JavaScript no tenga errores de sintaxis, también el que va dentro de los HTML.
//     Las librerías de terceros (lib/, vendor/ y *.min.js) no se revisan.
//  3. Que existan los archivos a los que apuntan los HTML (src y href), los CSS (url(...)),
//     el manifest (iconos) y la lista del service worker (sw.js) para funcionar sin conexión.
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join, relative, sep, extname, dirname, basename } from "node:path";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";

const RAIZ = new URL("..", import.meta.url).pathname;
// En una web de usuario (nombre.github.io) las rutas que empiezan por / son de este repositorio;
// en las apps del Lab (/beats, /revela…) apuntan a la web principal (/kit/, /site.js…) y no se revisan.
const WEB_DE_USUARIO = /\.github\.io$/.test(basename(RAIZ.replace(/\/$/, ""))) || existsSync(join(RAIZ, "CNAME"));
const errores = [];
const TERCEROS = (f) => /(^|\/)(lib|vendor|node_modules)\//.test(f) || f.endsWith(".min.js");

function archivos(dir = RAIZ) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (n.startsWith(".") || n === "node_modules") return [];
    return statSync(p).isDirectory() ? archivos(p) : [relative(RAIZ, p).split(sep).join("/")];
  });
}
const todos = archivos();
const leer = (f) => readFileSync(join(RAIZ, f), "utf8");
const tmp = mkdtempSync(join(tmpdir(), "comprobar-"));

function sintaxis(codigo, nombre, modulo) {
  const p = join(tmp, "trozo" + (modulo ? ".mjs" : ".js"));
  writeFileSync(p, codigo);
  try { execFileSync(process.execPath, ["--check", p], { stdio: "pipe" }); }
  catch (e) { errores.push(`Error de sintaxis en ${nombre}:\n${String(e.stderr).split("\n").slice(0, 5).join("\n").replaceAll(p, nombre)}`); }
}

// ¿Existe el archivo al que apunta `ref`, escrito en el archivo `desde`?
function existe(ref, desde) {
  const r = decodeURIComponent(ref.split(/[?#]/)[0]);
  if (r === "") return true;
  let p;
  if (r.startsWith("/")) { if (!WEB_DE_USUARIO) return true; p = join(RAIZ, r.slice(1)); }
  else p = join(RAIZ, dirname(desde), r);
  return [p, join(p, "index.html")].some((x) => existsSync(x) && statSync(x).isFile());
}
// Se saltan las direcciones de fuera, las anclas (#…) y las que se arman con código ('+ruta+', ${ruta}…).
const externa = (u) => /^([a-z][a-z0-9+.-]*:|\/\/|#|%23|\{|\$)/i.test(u) || /\$\{|['"`+]/.test(u);
function revisa(ref, desde, que) {
  const u = ref.trim();
  if (!u || externa(u)) return;
  if (!existe(u, desde)) errores.push(`No existe ${u} (${que} en ${desde})`);
}

for (const f of todos) {
  const ext = extname(f);
  // 1. JSON y manifest
  if (ext === ".json" || ext === ".webmanifest") {
    let datos = null;
    try { datos = JSON.parse(leer(f)); } catch (e) { errores.push(`JSON no válido: ${f} (${e.message})`); }
    if (datos && (ext === ".webmanifest" || basename(f) === "manifest.json"))
      for (const i of [...(datos.icons || []), ...(datos.screenshots || [])]) if (i && i.src) revisa(i.src, f, "icono del manifest");
  }
  if (TERCEROS(f)) continue;
  // 2. JavaScript
  if (ext === ".js" || ext === ".mjs") sintaxis(leer(f), f, ext === ".mjs");
  // 2 y 3. HTML: scripts de dentro y archivos a los que apunta
  if (ext === ".html") {
    const html = leer(f).replace(/<!--[\s\S]*?-->/g, "");
    let n = 0;
    for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      const attrs = m[1], tipo = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1] || "";
      n++;
      if (/\bsrc\s*=/.test(attrs) || !m[2].trim()) continue;
      if (tipo && !/^(module|text\/javascript|application\/javascript)$/i.test(tipo)) continue; // JSON, plantillas…
      sintaxis(m[2], `${f} (script ${n} de la página)`, tipo === "module");
    }
    for (const m of html.matchAll(/\s(?:src|href|poster)\s*=\s*"([^"]*)"/gi)) revisa(m[1], f, "enlace");
    for (const m of html.matchAll(/\s(?:src|href|poster)\s*=\s*'([^']*)'/gi)) revisa(m[1], f, "enlace");
  }
  // 3. CSS
  if (ext === ".css") for (const m of leer(f).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) revisa(m[1], f, "url() del CSS");
}

// 3. Lista del service worker: cada archivo que guarda para funcionar sin conexión tiene que existir
for (const f of todos.filter((f) => basename(f) === "sw.js")) {
  const codigo = leer(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  for (const m of codigo.matchAll(/["'`]((?:\.\/|\.\.\/)?[\w\-./%]+\.(?:html|js|mjs|css|json|webmanifest|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|mp3|wav|ogg|txt|md|pdf))(?:\?[^"'`]*)?["'`]/g)) {
    const u = m[1];
    if (u.includes("/") && !u.startsWith(".") && /^[\w-]+\.[\w-]+\//.test(u)) continue; // un dominio, no un archivo
    revisa(u, f, "lista del service worker");
  }
}

rmSync(tmp, { recursive: true, force: true });
if (errores.length) { console.error(errores.join("\n\n") + `\n\n✗ ${errores.length} problema(s).`); process.exit(1); }
console.log(`✓ Todo en orden (${todos.length} archivos revisados).`);
