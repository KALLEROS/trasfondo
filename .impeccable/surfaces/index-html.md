---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface: Trasfondo — feed principal (index.html)

Scope: PWA móvil completa, primera pantalla = feed vertical de noticias; vistas secundarias Mapa y Guardado; hoja de Trasfondo por noticia.
Mode: operate (lectura diaria en teléfono).
Audience/job: el dueño, en México, ratos sueltos de día y de noche; saber qué pasó, por qué importa y qué tan cierto es.
Proof: edición real del 16-18 dic 2026 con fuentes enlazadas; fotos reales de las fuentes con crédito.
Constraints: HTML/CSS/JS sin framework, offline (sw.js), español de México, sin fotos generadas con IA, bolsa informa sin recomendar.
Open decisions: nombre final; alertas push y audio llegan en fases 3-4 (sin controles muertos en fase 1).

## Direction contract

THESIS: Las noticias del mundo se leen como un feed vertical: una noticia ocupa toda la pantalla con su foto real y su sello de verificación, y la siguiente está a un deslizón. Rechaza la lista de tarjetas de toda app de noticias y el tablero de mando gris.

OWN-WORLD: Negro vacío (#0A0A0B) y tinta (#121316) con niebla azul-gris (#5A6472) y arena (#C7B9A6) como único acento cálido para la acción de leer el trasfondo. Foto a sangre con degradado oscuro abajo; íconos blancos de trazo 1.75 en riel derecho; display condensado alto (Antonio) para la sección y el sello, sans de trabajo (Figtree) para titular y lectura. Los sellos de estado son el único color saturado: verde Confirmado, ámbar En desarrollo, rosa Disputado, rojo Falso.

STORY: Abre, ve la noticia más importante a pantalla completa y entiende en segundos qué pasó y si es cierto. Desliza para la siguiente. Toca "Trasfondo" y la leyenda se expande en el sitio: cómo se llegó, qué implica, puntos de vista, fuentes. Guarda, califica o comparte por WhatsApp desde el riel. Cambia a Mapa para ver dónde pasa cada cosa y saltar a ella.

FIRST VIEWPORT: 390x844. Arriba: pestañas Mapa · Hoy · Secciones y la hora de la edición. Debajo, sello de estado. Foto a sangre. Abajo a la izquierda: sección en display condensado, titular de 26-28px, resumen de 2 líneas, botón "Trasfondo". Riel derecho con Guardar, Compartir, Me sirve y Trasfondo. Indicador vertical de posición (n de 13). Navegación inferior: Hoy, Mapa, Guardado.

FORM: challenger pop-culture-shelf-vertical-video-feed-surface (elegido por el dueño sobre la dirección asignada, posición 3 de la lista propia: tablero de salidas). seed:b22db3b0dbc6f128

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
