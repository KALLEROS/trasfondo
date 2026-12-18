# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: PWA estática (HTML, CSS y JavaScript sin framework, `manifest.webmanifest` y `sw.js`), el mismo formato de sus otras apps (Reparto de Punto, Hidratación Estación). Datos de noticias en archivos JSON dentro del repositorio. Más adelante: Cloudflare Worker para titulares cada 30 min y alertas push; tarea programada de Claude en la nube para el trasfondo.

## Users

Una sola persona: el dueño, en México, de habla hispana. Lo lee en su teléfono en ratos sueltos del día y de la noche. Quiere estar al día de lo que mueve al mundo sin ver diez canales, y entender el trasfondo, no solo el titular.

## Product Purpose

Noticiero personal que sintetiza información verificada de todo el mundo y en cualquier idioma, en español. Cada noticia trae foto real, resumen corto, trasfondo (cómo se llegó ahí), implicaciones, puntos de vista y qué tan confirmada está. Éxito: abrirlo dos o tres veces al día y salir sabiendo qué pasó, por qué importa y qué es cierto.

## Positioning

No es un agregador de titulares: cada noticia lleva su sello de verificación (Confirmado, En desarrollo, Disputado, Falso) y su trasfondo, escrito para una sola persona y con sus temas.

## Operating Context

Referencias que ya consume: los canales de YouTube Wefre News y Benjamín Cordero, y el podcast Expreso Matutino (economía y finanzas, muy digerible). Lee X desde su propia cuenta. Comparte cosas por WhatsApp e Instagram.

## Capabilities and Constraints

- Secciones: Geopolítica y desastres; IA (modelos, video con IA, regulación); Líderes y empresas tecnológicas; Ciencia y su integridad; Economía y bolsa; México (social, Senado, diputados, leyes); El Salvador; Caso Epstein; Cine; Videojuegos. Se agregarán más.
- Lectura por capas: titular con foto → resumen de 30 s → trasfondo completo.
- Funciones confirmadas: mapa mundial, indicadores, alertas push para lo urgente, resumen diario en audio, compartir en WhatsApp/Instagram, guardar y calificar.
- Motor mixto: titulares cada 30 min gratis; trasfondo con IA 3 veces al día (7:00, 14:00 y 21:00, hora de CDMX).
- X: sin API de pago; entra por un buzón (compartir desde la app de X) o por revisión a petición.
- Uso personal, no comercial. Repositorio público en GitHub, publicado con GitHub Pages (decisión del dueño, 18 dic 2026).
- Las fotos son reales, de la fuente y con crédito; nunca generadas con IA.
- La sección de bolsa informa, no recomienda inversiones.

## Brand Commitments

Nombre de trabajo: "Trasfondo" (propuesto, no confirmado). Estilo elegido por el dueño: "Como Reels" (feed vertical, una noticia por pantalla; antes había elegido "centro de mando"). Español de México, directo y sin jerga.

## Evidence on Hand

La primera edición se arma con noticias reales del 16 al 18 de dic de 2026, verificadas en varias fuentes. No hay datos en vivo todavía: los indicadores de la Fase 1 son estáticos y llevan su fecha.

## Product Principles

1. Verdad antes que velocidad: cada noticia dice qué tan confirmada está.
2. Trasfondo, no titulares: explicar cómo se llegó ahí y qué implica.
3. Se lee en 30 segundos o en 10 minutos, según el día.
4. Todo el mundo y todos los idiomas, contado en español.
