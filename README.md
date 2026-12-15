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
- **Repositorio:** https://github.com/youniverseslab/beats (rama `main`; GitHub Pages la sirve desde la raíz). Todo está en `index.html`. Para publicar un cambio basta con subirlo a `main`.
- Forma parte de **YOUNIVERSES Lab** y comparte dirección con las demás apps del Lab, así que también comparte el almacenamiento del navegador. Sus datos usan nombres propios (`fdb-…`, `fdb2-…` y la base `fdb-samples`) y entran en la copia de seguridad de https://youniverseslab.github.io/copia.

## Lo que hay que saber antes de tocarla

- **Todo el sonido es síntesis** hecha en el navegador. Para sonar «a disco» (boom bap noventero, Rhodes real…) hacen falta **samples propios**: el panel *Mis samples*, la librería por carpetas y el *Sampler · chops* están para eso.
- Los beats guardados con versiones muy antiguas pueden no cargar. La app rellena los valores que faltan en vez de quedarse muda.
- Para no saturar el ordenador, los compresores solo se crean cuando se usan. Si vuelve a «petardear», revisar primero el master (Apretar) y el Soundgoodizer.
- Estado: **en desarrollo**. Todavía no se muestra en el catálogo del Lab.

## Para retomarla en otro chat

Lee también el `CONTEXTO.md` del repositorio privado `youniverseslab/projects` (cómo se trabaja en el Lab) y la conversación completa en `historial/beats.txt` de ese mismo repositorio. Al terminar, actualiza la ficha de Fábrica de Beats en PROjects (estado y siguiente paso).
