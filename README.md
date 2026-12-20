# Fábrica de Beats

Generador de beats en el navegador: batería, bajo, acordes, melodía y sampler con chops, por género y estilo (trap, drill, boom bap, lo-fi, jazz rap, house, techno, drum & bass, dubstep, reggaetón, afrobeats, synthwave, jersey club).

Abre `index.html` en Chrome, Edge, Firefox o Safari. No necesita instalación ni servidor: todo el audio se genera en el navegador.

## Qué hace

- Genera beats por género y estilo, con progresiones, melodías y bajos distintos en cada beat.
- Secuenciador de batería y piano roll editables (arrastrar, alargar, recortar notas).
- Canción por secciones: intro, variación, breakdown, más energía, puente y cierre.
- Mezcla con FX por pista (EQ, compresor, Soundgoodizer, efecto sampler 90s) y master con presets y limitador.
- Sampler: carga un loop, un disco o una acapella, la corta en trozos, los flipea y les cambia el pitch.
- Librería de samples propia (carpetas enteras), guardada en el navegador.
- Exporta ZIP con WAV (mezcla y stems), MIDI y preset.

Los samples, favoritos y beats guardados se quedan en el navegador de cada usuario (localStorage e IndexedDB); no se suben a ningún sitio.

## Dónde está

- **Web:** https://youniverseslab.github.io/beats
- **Repositorio:** https://github.com/youniverseslab/beats (rama `main`; GitHub Pages la sirve desde la raíz). Para publicar un cambio basta con subirlo a `main`.

## Cómo está organizado el código

- `index.html`: solo la estructura de la página y la lista de scripts.
- `css/estilos.css`: todo el diseño.
- `css/fuentes.css` y `fuentes/`: las tipografías Chakra Petch e Inter (desde el 20/12/2026; antes venían de Google Fonts). Son los mismos archivos y las mismas declaraciones que servía Google, comprobados byte a byte. Salen de los paquetes `@fontsource` de npm. La app no carga nada de fuera.
- `sw.js`: **funciona sin conexión** (desde el 20/12/2026), con la caché `beats-vN`, que solo borra sus propias copias. Primero intenta la red, así que siempre se ve la última versión. Al instalarse guarda la app y las tipografías latinas. Los samples del usuario ya se guardaban en el navegador (IndexedDB). **Al añadir o renombrar un archivo, ponlo en la lista de `sw.js` y sube la versión.**
- `js/`: un archivo por función, que se cargan en este orden: `datos` (escalas, instrumentos, géneros y estilos), `utilidades`, `armonia`, `generadores`, `dsp`, `motor` (audio en tiempo real, FX y master), `samples` (librería del usuario), `sampler` (chops), `reproduccion`, `exportar`, `interfaz`, `secciones`, `banco`, `eventos`, `libreria`, `sampler-ui` e `inicio` (arranque).

Son scripts normales que comparten las variables, no módulos `import`/`export`: así sigue abriéndose con doble clic en `index.html`, sin servidor. **El orden importa**: `inicio.js` va siempre el último, porque arranca la app y lanza lo que va por detrás (librería de samples, ajustes al cambiar el tamaño). Un archivo nuevo se añade antes de `inicio.js`.
- Forma parte de **YOUNIVERSES Lab** y comparte dirección con las demás apps del Lab, así que también comparte el almacenamiento del navegador. Sus datos usan nombres propios (`fdb-…`, `fdb2-…` y la base `fdb-samples`) y entran en la copia de seguridad de https://youniverseslab.github.io/copia.

## Lo que hay que saber antes de tocarla

- **Todo el sonido es síntesis** hecha en el navegador. Para sonar «a disco» (boom bap noventero, Rhodes real…) hacen falta **samples propios**: el panel *Mis samples*, la librería por carpetas y el *Sampler · chops* están para eso.
- Los beats guardados con versiones muy antiguas pueden no cargar. La app rellena los valores que faltan en vez de quedarse muda.
- Para no saturar el ordenador, los compresores solo se crean cuando se usan. Si vuelve a «petardear», revisar primero el master (Apretar) y el Soundgoodizer.
- Estado: **en desarrollo**. Todavía no se muestra en el catálogo del Lab.

## Comprobación automática

En cada subida, GitHub ejecuta `node scripts/comprobar.mjs` (`.github/workflows/comprobar.yml`). Revisa que el JavaScript no tenga errores de sintaxis (también el de dentro de los HTML), que los JSON se puedan leer y que existan los archivos a los que apuntan los HTML, los CSS, el manifest y la lista del service worker. Si algo falla, la subida sale con una ✗ roja y llega un correo. Se puede lanzar a mano antes de subir. Es el mismo script en todas las apps del Lab que lo usan.

## Para retomarla en otro chat

Lee también el `CONTEXTO.md` del repositorio privado `youniverseslab/projects-datos` (cómo se trabaja en el Lab) y la conversación completa en `historial/beats.txt` de ese mismo repositorio. Al terminar, actualiza la ficha de Fábrica de Beats en PROjects (estado y siguiente paso).

## Licencia

Copyright © 2026 YOUNIVERSES. **Todos los derechos reservados.** El código está publicado para que se pueda ver, pero no se puede copiar, modificar ni distribuir sin permiso. El nombre, el logotipo y la marca YOUNIVERSES tampoco se pueden usar sin permiso.

Lo de terceros conserva su propia licencia:

- Tipografías de `fuentes/`: Chakra Petch, Inter (SIL Open Font License 1.1). El texto de cada licencia, con su autor, está en `fuentes/licencias/`.
