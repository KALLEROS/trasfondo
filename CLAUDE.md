# Trasfondo

Noticiero personal del dueño: PWA estática (HTML, CSS y JS sin framework). Producto en `PRODUCT.md`; dirección de diseño en `.impeccable/surfaces/index-html.md`.

## Reglas

- Responde en español, corto y sin jerga. El contexto del dueño está en `~/Desktop/segundo-cerebro` (`AGENTS.md` y `ahora.md`).
- Al cambiar cualquier archivo de la app, **sube el número de `CACHE` en `sw.js`**.
- Cada noticia de `data/edicion.json` lleva fuentes reales enlazadas y un `estado` honesto (`confirmado`, `desarrollo`, `disputado`, `falso`). Si las fuentes no coinciden, se dice en `ojo`. Nunca se inventan datos ni cifras.
- Las fotos son de la fuente, con crédito. Nunca fotos generadas con IA.
- La sección de economía informa; no recomienda inversiones.
- Probar en local: `py -m http.server 8765` y abrir `http://localhost:8765` en tamaño de teléfono.
