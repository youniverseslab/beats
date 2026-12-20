// Funciona sin conexión: primero intenta la red (para tener siempre la última versión) y, si no hay, usa la copia guardada.
// Al añadir o renombrar un archivo, ponlo en la lista y sube la versión de CACHE.
// Las tipografías de otros alfabetos (cirílico, griego, tailandés, vietnamita) no se guardan al instalar: se guardan la primera vez que se usan.
const CACHE="beats-v1";
const FILES=["./","index.html","css/fuentes.css","css/estilos.css","js/datos.js","js/utilidades.js","js/armonia.js","js/generadores.js","js/dsp.js","js/motor.js","js/samples.js","js/sampler.js","js/reproduccion.js","js/exportar.js","js/interfaz.js","js/secciones.js","js/banco.js","js/eventos.js","js/libreria.js","js/sampler-ui.js","js/inicio.js","fuentes/chakra-petch-latin-500-normal.woff2","fuentes/chakra-petch-latin-600-normal.woff2","fuentes/chakra-petch-latin-700-normal.woff2","fuentes/chakra-petch-latin-ext-500-normal.woff2","fuentes/chakra-petch-latin-ext-600-normal.woff2","fuentes/chakra-petch-latin-ext-700-normal.woff2","fuentes/inter-latin-ext-wght-normal.woff2","fuentes/inter-latin-wght-normal.woff2"];
self.addEventListener("install",e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("beats-")&&x!==CACHE) /* solo las copias de esta app */.map(x=>caches.delete(x)))).then(()=>self.clients.claim())); });
self.addEventListener("fetch",e=>{ const r=e.request; if(r.method!=="GET"||new URL(r.url).origin!==location.origin) return;
  e.respondWith(fetch(r).then(res=>{ if(res.ok){ const cp=res.clone(); caches.open(CACHE).then(c=>c.put(r,cp)); } return res; })
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):Response.error())))); });
