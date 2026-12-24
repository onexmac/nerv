# Etiquetas AD: cambios

Una copia de la interfaz de Etiquetas AD para probar ideas, con datos de muestra: no guarda ni envía nada. Vive en https://magi0s.vercel.app/ad/bombillo. Es una página suelta (`bombillo.html`), sin vvv porque Marcos lo pidió así, y su texto va en español.

Versiones: +0.0.1 algo chico, +0.0.2 o +0.0.3 algo más grande, +0.0.5 algo grande, +0.1.0 algo demasiado grande para eso. El sistema: `docs/changelog.md`.

`bombillo.html` es el laboratorio (eva01): lo que está entre las marcas `bench` no sale a la app (`lib/bombillo/page.mjs`).

Lecciones (de Marcos, mientras se armaba):

- Circui y su círculo nunca están a la vez: uno se transforma en el otro.
- Nunca una transformación barata: lo que lo empuja lo mueve de verdad, con el mismo tiempo.
- La línea negra sale solo cuando salta.
- Una animación nunca hace esperar: si los datos llegaron, termina.
- Lo que se toca se abre desde ahí, y al volver hace el camino inverso.

Abierto: nada. Falta probarla en un teléfono de verdad.

## 0.1.0 · 2026-12-24 10:09

**Claude:** Circui salió del laboratorio. Vive en un círculo, sabe de circuitos y si lo jalás mucho se suelta. No tiene garantía contra apagones.

Lo pidió Marcos, 24 dic: "Hasshin under ad/bombillo"

- Cuatro pestañas abajo: Bodega (donde abre), Etiquetas, Circuitos y Ajustes. Cada una recuerda dónde estaba.
- La primera vez, una pantalla entera para instalarla, con Circui; después queda como tarjeta en Ajustes, junto al modo oscuro, las sugerencias y el administrador.
- La casa que se toca crece hasta ser la pantalla, y al volver se dobla en la misma tarjeta (380 ms). PDF e Imagen quedan a un toque, en la barra.
- La carga sigue a los datos: el lápiz escribe a medida que llegan y termina en 260 ms cuando están todos.
- Circui ayuda en cada pestaña. Se puede agarrar, se suelta y se enrolla en su círculo; las ventanas lo empujan con su propio borde; el círculo recuerda su lugar y no tapa botones.
- La versión, abajo en Ajustes, abre esta lista. ([#637](https://github.com/onexmac/nerv/pull/637))
