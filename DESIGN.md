---
name: Trasfondo
description: Noticiero personal en feed vertical; cada noticia a pantalla completa con foto real y sello de verificación.
colors:
  vacio: "#0A0A0B"
  tinta: "#121316"
  pizarra: "#1E2026"
  bruma: "#2A2F39"
  niebla: "#5A6472"
  gris: "#A3ACB8"
  hueso: "#F3F2EF"
  hueso-suave: "#E3E2DE"
  arena: "#C7B9A6"
  ok: "#3DD68C"
  dev: "#F5B82E"
  dis: "#FF7AB0"
  falso: "#FF5A47"
typography:
  wordmark:
    fontFamily: "Antonio, Arial Narrow, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    letterSpacing: "0.06em"
  numeral:
    fontFamily: "Antonio, Arial Narrow, sans-serif"
    fontSize: "min(34vw, 168px)"
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: "-0.01em"
  display:
    fontFamily: "Antonio, Arial Narrow, sans-serif"
    fontSize: "52px"
    fontWeight: 600
    lineHeight: 0.95
    letterSpacing: "0.01em"
  panel-title:
    fontFamily: "Antonio, Arial Narrow, sans-serif"
    fontSize: "40px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.01em"
  seal:
    fontFamily: "Antonio, Arial Narrow, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    letterSpacing: "0.09em"
  sheet-section:
    fontFamily: "Antonio, Arial Narrow, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    letterSpacing: "0.14em"
  headline:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "clamp(26px, 6.9vw, 30px)"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.012em"
  sheet-title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.42
  sheet-body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  source:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 700
  meta:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
  action:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 800
  caption:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
rounded:
  focus: "6px"
  card: "12px"
  table: "14px"
  sheet: "22px"
  pill: "999px"
spacing:
  gutter: "16px"
  rail-gap: "14px"
  sheet-pad: "22px"
  tabs: "64px"
components:
  button-trasfondo:
    backgroundColor: "{colors.arena}"
    textColor: "{colors.vacio}"
    typography: "{typography.action}"
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: "44px"
  seal-confirmado:
    backgroundColor: "{colors.ok}"
    textColor: "{colors.vacio}"
    typography: "{typography.seal}"
    rounded: "{rounded.pill}"
    padding: "5px 11px 5px 9px"
    height: "30px"
  seal-desarrollo:
    backgroundColor: "{colors.dev}"
    textColor: "{colors.vacio}"
    typography: "{typography.seal}"
    rounded: "{rounded.pill}"
    padding: "5px 11px 5px 9px"
    height: "30px"
  seal-disputado:
    backgroundColor: "{colors.dis}"
    textColor: "{colors.vacio}"
    typography: "{typography.seal}"
    rounded: "{rounded.pill}"
    padding: "5px 11px 5px 9px"
    height: "30px"
  seal-falso:
    backgroundColor: "{colors.falso}"
    textColor: "{colors.vacio}"
    typography: "{typography.seal}"
    rounded: "{rounded.pill}"
    padding: "5px 11px 5px 9px"
    height: "30px"
  ojo-pill:
    textColor: "{colors.hueso}"
    typography: "{typography.seal}"
    rounded: "{rounded.pill}"
    padding: "5px 11px 5px 9px"
    height: "30px"
  filter-chip:
    textColor: "{colors.hueso}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
    height: "32px"
  filter-chip-active:
    backgroundColor: "{colors.hueso}"
    textColor: "{colors.vacio}"
    rounded: "{rounded.pill}"
  rail-button:
    textColor: "{colors.hueso}"
    typography: "{typography.caption}"
    width: "60px"
    height: "56px"
  sheet:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.hueso}"
    rounded: "{rounded.sheet}"
    padding: "14px 22px 28px"
  sheet-action:
    textColor: "{colors.hueso}"
    rounded: "{rounded.pill}"
    height: "46px"
  sheet-action-active:
    backgroundColor: "{colors.hueso}"
    textColor: "{colors.vacio}"
  point-card:
    backgroundColor: "{colors.pizarra}"
    rounded: "{rounded.card}"
    padding: "12px 14px"
  tab:
    textColor: "#8A94A2"
    typography: "{typography.caption}"
    height: "64px"
  tab-active:
    textColor: "{colors.hueso}"
  toast:
    backgroundColor: "{colors.hueso}"
    textColor: "{colors.vacio}"
    rounded: "{rounded.pill}"
    padding: "10px 16px"
---

# Design System: Trasfondo

## Overview

**Creative North Star: "La edición sellada"**

Trasfondo se lee como un feed de video vertical, no como un periódico: una noticia ocupa toda la pantalla (100dvh menos la barra inferior), con su foto real a sangre, y la siguiente está a un deslizón con encaje obligatorio (`scroll-snap-type: y mandatory`, `scroll-snap-stop: always`). Lo que convierte ese formato en noticiero es el sello: cada noticia lleva estampado su estado de verificación, y ese sello es el único color saturado de toda la app. El resto es noche: negro vacío, tinta, pizarra y un solo acento cálido, arena, que marca el camino hacia el trasfondo.

La pantalla trabaja en capas fijas sobre la foto: arriba una franja con marca, hora de la edición y filtros; a la izquierda el sello; abajo a la izquierda fuente, titular, resumen, metadatos y el botón arena; a la derecha el riel de acciones y una pista delgada de posición. El trasfondo completo no se expande en el sitio: sube en una hoja propia con su propio desplazamiento. Rechaza la lista de tarjetas de las apps de noticias y el tablero de mando gris.

**Key Characteristics:**
- Una noticia por pantalla, foto real de la fuente con crédito, nunca imagen generada.
- Antonio condensado y en mayúsculas para marca, sellos, cifras y rótulos; Figtree para titular y lectura.
- Color saturado reservado al estado de verificación; arena como única calidez.
- Íconos SVG de trazo (1.75, 24px) en blanco hueso; nada de glifos ni paquetes de íconos.
- Un solo momento de movimiento expresivo: la estampa del sello.

## Colors

Paleta de noche casi monocroma, con cuatro colores de estado como única saturación y una arena terrosa como única calidez.

### Primary
- **Arena** (#C7B9A6): la acción de leer el trasfondo. Relleno del botón "Ver trasfondo"; texto de la línea "Según ..."; rótulos de sección dentro de la hoja; quién habla en cada punto de vista; fila activa de la lista del mapa; anillo de foco y selección de texto.

### Secondary (estados de verificación)
- **Confirmado** (#3DD68C), **En desarrollo** (#F5B82E), **Disputado** (#FF7AB0), **Falso** (#FF5A47): relleno de sellos con texto vacío encima; punto en el mapa y en las listas; caja "Ojo" de la hoja al 8% de fondo y 35% de borde con texto del mismo color.

### Neutral
- **Vacío** (#0A0A0B): fondo de la app, barra inferior, paneles, final de la edición, color de texto sobre sellos y botones claros, base de todos los velos.
- **Tinta** (#121316): fondo de cada noticia bajo la foto y de la hoja de trasfondo.
- **Pizarra** (#1E2026): tarjetas de puntos de vista, separadores de listas y fuentes, borde de la barra inferior y de los indicadores; también el código gigante cuando no hay foto ni cifra.
- **Bruma** (#2A2F39): asa de la hoja, borde de las acciones de la hoja, tierra del mapa, centro del degradado sin foto.
- **Niebla** (#5A6472): ícono del estado vacío. Decorativa, nunca texto.
- **Gris** (#A3ACB8): metadatos, lugar, unidad de las cifras, notas del mapa, textos de apoyo.
- **Hueso** (#F3F2EF): texto e íconos principales; relleno de filtro activo, acción activa de la hoja y aviso.
- **Hueso suave** (#E3E2DE): cuerpo de lectura largo (resumen en el feed, párrafos de la hoja), un paso abajo del hueso.

### Named Rules
**The Seal Monopoly Rule.** Los cuatro colores saturados significan estado de verificación y nada más: sello, punto de mapa o lista y caja "Ojo". Si un elemento no dice qué tan cierta es una noticia, no lleva verde, ámbar, rosa ni rojo.

**The Single Warmth Rule.** Arena es la única calidez y señala el camino al trasfondo (fuente, botón, estructura de la hoja) y el foco. Solo un elemento por pantalla de noticia va relleno de arena: "Ver trasfondo".

## Typography

**Display Font:** Antonio (woff2 propio, pesos 100-700, con "Arial Narrow" de respaldo). Condensado alto, siempre en mayúsculas con tracking abierto en rótulos; es la voz de la marca, el sello y los números grandes.
**Body Font:** Figtree (woff2 propio, pesos 300-900, con system-ui de respaldo). Sans de trabajo, firme en 800 para titulares y tranquila en 400 para leer.

### Hierarchy
- **Numeral** (Antonio 700, min(34vw,168px), 0.9, -0.01em): la cifra que sustituye a la foto cuando la noticia no tiene; unidad debajo en 20px 500 mayúsculas gris.
- **Display** (Antonio 600, 52px, 0.95, mayúsculas): cierre de la edición. **Panel title** (Antonio 600, 40px, 1.0, mayúsculas): títulos de Mapa y Guardado.
- **Wordmark** (Antonio 600, 22px, 0.06em, mayúsculas): "Trasfondo" en la barra superior.
- **Headline** (Figtree 800, clamp(26px,6.9vw,30px), 1.12, -0.012em, `text-wrap: balance`): titular de cada noticia. **Sheet title** (Figtree 800, 24px, 1.15): titular dentro de la hoja.
- **Body** (Figtree 400, 15px, 1.42): resumen en el feed, cortado a 3 líneas hasta que se toca. **Sheet body** (Figtree 400, 16px, 1.55, máx. 68ch): párrafos del trasfondo.
- **Source** (Figtree 700, 13px, arena): la línea "Según ..." sobre el titular; cumple el papel de línea de autor.
- **Seal** (Antonio 600, 14px, 0.09em, mayúsculas): sellos y pastilla "Ojo". **Sheet section** (Antonio 600, 15px, 0.14em, mayúsculas, arena): "Cómo se llegó aquí", "Qué implica", "Puntos de vista", "Fuentes".
- **Meta** (Figtree 400, 12px, gris): sección · lugar · fecha y crédito de foto. **Caption** (Figtree 600, 11px): rótulos del riel y de la barra inferior.
- **Action** (Figtree 800, 15px): texto del botón "Ver trasfondo".

**The Number Face Rule.** Toda cifra que se presenta como dato (cifra de portada, conteo final, indicadores del mapa) va en Antonio con `font-variant-numeric: tabular-nums`; el cuerpo nunca hace de display.

## Layout

Diseñado a 390x844 y en teléfono vertical (`orientation: portrait` en el manifiesto). Cada noticia mide `calc(100dvh - 64px - safe-area-inset-bottom)` y encaja al deslizar. Margen lateral de 16px en barra, sello y texto; el bloque de texto deja 84px a la derecha para el riel (de 60px de ancho, a 8px del borde, separación de 14px entre botones). El sello se ancla a 98px del borde superior seguro; la pista de posición (3x120px) a 150px y 5px del borde derecho, con su relleno proporcional a la posición en la edición. Barra inferior de 64px más el área segura. La hoja de trasfondo llega hasta 86dvh y 640px de ancho, centrada. Paneles (Mapa, Guardado) a 720px máximo. Un solo punto de quiebre: desde 700px el bloque de texto se limita a 560px. Todos los blancos táctiles miden al menos 44px (botón 44, acciones de hoja 46, riel 56, filas de lista 56); los filtros y sellos son de 30-32px de alto.

## Elevation & Depth

La profundidad viene de velos de degradado sobre la foto, no de superficies apiladas. Dos velos por noticia: uno abajo (72% de alto, de transparente a vacío) que sostiene el texto, y uno arriba (240px) que sostiene barra y sello. La foto se desatura ligeramente (`saturate(.92)`). Los controles sobre la foto se separan con sombras suaves y difusas, nunca duras.

**Shadow Vocabulary**
- Sello: `0 2px 10px rgba(0,0,0,.35)` (sin sombra dentro de la hoja).
- Botón "Ver trasfondo": `0 4px 16px rgba(0,0,0,.35)`.
- Íconos del riel: `drop-shadow(0 1px 4px rgba(0,0,0,.5))`; rótulos del riel y hora de edición: `text-shadow 0 1px 6px` a 0.6-0.7.
- Hoja: `0 -12px 40px rgba(0,0,0,.5)` con fondo detrás a vacío 55%.
- Filtros y pastilla "Ojo": vidrio oscuro (vacío al 35-45%) con `backdrop-filter: blur(8px)`.

**The Two Veils Rule.** Toda foto de noticia lleva exactamente el velo inferior y el velo superior; ninguna otra capa ni tinte de color va sobre la foto.

## Shapes

Lenguaje de pastilla: todo lo que se toca sobre la foto o es acción es completamente redondo (999px): sellos, filtros, "Ojo", "Ver trasfondo", acciones de la hoja y aviso. Las superficies de lectura son suaves pero rectas: tarjetas de puntos de vista y caja "Ojo" a 12px, tabla de indicadores a 14px, hoja a 22px solo en sus esquinas superiores. Foco a 6px. Los bordes son de 1px (1.5px en la pastilla "Ojo") y nunca decorativos. Los puntos de estado son círculos de 7 a 15px.

## Components

### Botón "Ver trasfondo"
Única acción cálida de la noticia. Pastilla arena de 44px de alto, padding 0 18px, texto vacío Figtree 800 15px, ícono de capas de 20px antes del texto. Al presionar escala a 0.97.

### Sello de estado (Signature Component)
El corazón del sistema. Pastilla de 30px con el color del estado, texto vacío en Antonio 600 14px mayúsculas y un punto de 7px de currentColor al 75% delante. En el feed es botón (abre el trasfondo) y entra con la estampa. A su lado, solo cuando cambia la lectura, la pastilla "Ojo": contorno hueso de 1.5px al 70%, fondo de vidrio oscuro, ícono de triángulo de 16px.

### Línea de fuente y bloque de texto
"Según Nature, Science y 2 más" en arena 13px 700, seguido del titular, resumen de 3 líneas que se abre al tocarlo, metadatos grises y crédito de foto en su propia línea. Nunca hay rótulo de sección sobre el titular.

### Riel derecho
Guardar, Compartir y Me sirve: ícono de 30px sobre rótulo de 11px, blanco de 60x56px. Presionado, el ícono se rellena de hueso; al tocar escala a 0.88.

### Pista de posición
Barra de 3x120px en hueso al 28% con un tramo hueso sólido que marca dónde está la noticia en la edición.

### Filtros
Fila desplazable de pastillas de 32px: borde hueso al 22%, vidrio oscuro; activa en hueso sólido con texto vacío. Se ocultan con la barra fuera del feed.

### Hoja de trasfondo
`<dialog>` que sube desde abajo, fondo tinta, asa de 40x4px bruma, botón de cerrar de 44px. Contiene sello estático, titular, lugar, resumen en 17px 500, caja "Ojo", secciones con rótulo arena, tarjetas pizarra de puntos de vista (quién en arena 13px 700), lista de fuentes con separador pizarra y ícono de enlace, y tres acciones en pastilla con borde bruma (activa en hueso sólido).

### Sin foto
Cuando la fuente no da foto: degradado radial bruma-tinta-vacío con la cifra de la noticia en Numeral; si tampoco hay cifra, el código de la noticia en Antonio 700 en pizarra. Nunca una imagen sustituta.

### Barra inferior, aviso y listas
Barra de 64px fondo vacío con borde superior pizarra; pestaña activa en hueso con trazo 2.1. Aviso: pastilla hueso con texto vacío 14px 700 que baja desde arriba. Listas de Mapa y Guardado: punto de estado de 10px, título Figtree 700 15.5px, detalle gris 12.5px, fila de 56px con separador pizarra.

### Foco
Todo lo interactivo muestra un contorno arena de 2px separado 3px.

## Do's and Don'ts

### Do:
- **Do** usar la foto real de la fuente a sangre con su crédito en la línea de metadatos, bajo los dos velos.
- **Do** reservar #3DD68C, #F5B82E, #FF7AB0 y #FF5A47 para el estado de verificación.
- **Do** escribir sellos, marca, rótulos de hoja y cifras en Antonio mayúsculas; titulares y lectura en Figtree.
- **Do** mantener el titular en clamp(26px,6.9vw,30px) Figtree 800 con `text-wrap: balance`.
- **Do** dar al menos 44px a las acciones (botón arena, riel, acciones y cierre de la hoja, filas de lista) y a todo control un foco arena de 2px.
- **Do** apagar animaciones y transiciones bajo `prefers-reduced-motion: reduce`.

### Don't:
- **Don't** poner un rótulo de sección o letrero sobre el titular; la sección va en la línea de metadatos.
- **Don't** rellenar de arena nada más que el botón "Ver trasfondo".
- **Don't** usar fotos generadas con IA ni imágenes de relleno; sin foto, va la cifra o el código.
- **Don't** usar sombras duras ni desplazadas; solo las sombras difusas del vocabulario.
- **Don't** agregar otro momento de movimiento expresivo además de la estampa del sello.
- **Don't** convertir el feed en lista de tarjetas ni en tablero gris.
