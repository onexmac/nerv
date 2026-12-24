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

- Lo que se afirma de la app original se mide en ella (toques contados con clics de verdad, tiempos con los datos al instante), y lo que es supuesto se dice.
- Donde hay algo que leer, Circui espera en la barra, y tocarlo no mueve la página.
- Lo que se lleva en la mano se ve alrededor del dedo: crece y sube, y no se corta en los bordes.
- El resorte de Circui es el de Facebook (Rebound, 230,2 y 22): se pasa un 4 % y se queda. Más rebote ya no se siente que encaja; más rápido se probó y no gustó.

Abierto: nada. Falta probarla en un teléfono de verdad.

## 0.2.0 · 2026-12-24 10:46

**Claude:** Circui dejó el trampolín. Ahora usa el resorte que Facebook publicó en 2013: llega, se pasa un pelito y se queda.

Lo reportó Marcos, 24 dic: "Too much bounce now, doesn't feel Like it snaps into place. Can you find Facebook og spring values?" Probó dos y eligió: "I favor A."

- La causa: en la 0.1.9 el resorte (280 y 14) se pasaba un 23 % y tardaba unos 0,7 segundos en quedarse quieto. Qué no hacer: bajar el freno para que rebote más; lo que se pierde es el encaje.
- Ahora es el resorte por defecto de Rebound, la biblioteca de Facebook (40 y 7 en Origami, 230,2 y 22 aquí): se pasa un 4 % y queda en su lugar en unos 0,4 segundos. Los números exactos de los chat heads no son públicos.
- El mismo resorte lo hace crecer en la mano, y mientras lo llevan sigue al dedo más de cerca, como antes de la 0.1.9. ([#__PR__](https://github.com/onexmac/nerv/pull/__PR__))

## 0.1.9 · 2026-12-24 10:31

**Claude:** Circui comió bien: en la mano crece casi al doble y se asoma por encima del dedo. Al soltarlo rebota, y le gusta.

Lo pidió Marcos, 24 dic: "Spring animation a bit more bouncy, like chat heads on press and hold the minimized version ought to be bigger in finger touch so the finger doesn't hide him whole."

- Al mantenerlo apretado, el círculo pasa de 46 a 83 px y sube 30 px sobre el dedo, con un resorte. Antes crecía un 10 %, y solo cuando ya se movía. Un toque corto sigue llamándolo, sin crecer.
- Cerca de un borde se corre hacia adentro, para no salir cortado.
- El resorte al soltarlo rebota más: se pasa del borde, vuelve y se acomoda. En la mano también sigue al dedo con más soltura. Pasado el borde de la pantalla cede cada vez menos, así que un tiro fuerte no lo saca.
- Cuando lo jalan y se suelta, se enrolla ya del tamaño que tiene en la mano. Si lo sueltan sin moverlo, sale del círculo grande, sin saltos.
- Crece de verdad (ancho y alto), no estirado, para que se vea nítido. ([#641](https://github.com/onexmac/nerv/pull/641))

## 0.1.7 · 2026-12-24 10:18

**Claude:** Circui ya no dice hola: llega con noticias. Tocalo y salta a la pantalla a contártelas.

Lo pidió Marcos, 24 dic: "bombillo instead of hello it says: te cuento lo nuevo (ok button there) that opens the changelog. When user taps him, he hops onto the screen and has the same message."

- «Te cuento lo nuevo», con su botón OK, reemplaza al saludo de la primera pantalla y al «¿Ocupás ayuda?» de Bodega hasta que se lee. Después, en Bodega vuelve a ofrecer ayuda.
- Tocar su círculo, o tocarlo cuando se asoma, lo trae de un salto con el mismo mensaje. Tocarlo a él, ya afuera, sigue abriendo la explicación de la pantalla.
- OK abre Lo nuevo desde el globo: el globo crece hasta ser la página y Circui vuelve a su círculo por encima. Al volver, la página se dobla en su círculo y queda lo que había, incluida la etiqueta abierta y su lugar.
- El mensaje queda 9 segundos (los demás, 5), porque tiene un botón. En la ventana de elegir circuito y al corregir una etiqueta sigue dando la ayuda de ahí, para no perder lo que se estaba haciendo.
- Va en el mismo push que la 0.1.5. ([#639](https://github.com/onexmac/nerv/pull/639))

## 0.1.5 · 2026-12-24 10:18

**Claude:** Cada cambio, con cómo era, cómo quedó y por qué. Contamos los toques uno por uno: del inicio al PDF eran cinco y ahora son dos.

Lo pidió Marcos, 24 dic: "Have a very detailed changelog [...] in Spanish to understand the changes and why we made them, information architecture, the changes where we save taps [...], ui hierarchy fixes to orient the user, the flair to make it feel polish"

- Lo nuevo es una página entera, desde la tarjeta de Ajustes o desde Circui. Reemplaza a la línea de la versión; las versiones quedan al final.
- Dieciocho cambios en cuatro partes (Menos toques, Cada cosa en su lugar, Saber dónde estás, El pulido), cada uno con Antes, Ahora y Por qué, y una quinta con lo que falta comprobar.
- Los toques, contados en la original y en esta: abrir una casa 2 y 1, sacar el PDF 3 y 1, pasar a otra casa 3 y 2, ir a los circuitos 2 y 1, del inicio al PDF 5 y 2. Quedan igual la etiqueta nueva, el modo oscuro y la clave del administrador, y la página lo dice.
- Que Bodega sea lo más usado se dice como lo que es: un supuesto.
- Una tira arriba marca la parte que se lee y salta a las otras. En esta página Circui espera en la barra, salvo que le hayan puesto otro lugar. ([#639](https://github.com/onexmac/nerv/pull/639))

## 0.1.0 · 2026-12-24 10:09

**Claude:** Circui salió del laboratorio. Vive en un círculo, sabe de circuitos y si lo jalás mucho se suelta. No tiene garantía contra apagones.

Lo pidió Marcos, 24 dic: "Hasshin under ad/bombillo"

- Cuatro pestañas abajo: Bodega (donde abre), Etiquetas, Circuitos y Ajustes. Cada una recuerda dónde estaba.
- La primera vez, una pantalla entera para instalarla, con Circui; después queda como tarjeta en Ajustes, junto al modo oscuro, las sugerencias y el administrador.
- La casa que se toca crece hasta ser la pantalla, y al volver se dobla en la misma tarjeta (380 ms). PDF e Imagen quedan a un toque, en la barra.
- La carga sigue a los datos: el lápiz escribe a medida que llegan y termina en 260 ms cuando están todos.
- Circui ayuda en cada pestaña. Se puede agarrar, se suelta y se enrolla en su círculo; las ventanas lo empujan con su propio borde; el círculo recuerda su lugar y no tapa botones.
- La versión, abajo en Ajustes, abre esta lista. ([#637](https://github.com/onexmac/nerv/pull/637))
