# copete · sitio de demostración

`npm run dev` para verlo · `npm test` para los precios · `npm run build` genera `dist/`.

- Precios: `src/data/precios.js` (único archivo).
- Sabores, textos y alérgenos: `src/data/sabores.js` (copiados del catálogo).
- Sucursales ficticias: `src/data/sucursales.js`.
- Capas de helado: recortadas de las fotos del catálogo (`scripts/fotos_del_catalogo.py`, `scripts/capas_desde_fotos.py`; requieren `rembg`, `pymupdf`, `opencv`).

## Provisional
- Pete (`src/pete.js`) redibujado desde el brand book; logo recortado de la p. 12. Sustituir por SVG originales.
- Amaranto, chamoy y baños: dibujados en código.
- El baño no usa video. Si se genera uno: `python scripts/video_a_cuadros.py bano video.mp4 vertical.mp4` y conectar `src/lib/secuencia.js`.

## Video del baño

`fuente/bano.mp4` se generó con google/veo-3.1-fast (OpenRouter, 6 s, 720p, US$0.48) a partir de `fuente/cuadro-bano.png`, armado con las fotos del catálogo. Para volver a sacar los cuadros: `python scripts/cuadros_bano.py`.

## Video del derretido

`fuente/derretido.mp4` (google/veo-3.1-fast, 4 s, 720p, US$0.32) parte de `fuente/cuadro-derretido.png`, que es "el peinado" armado con las fotos del catálogo. Al final siempre se muestra este video, aunque se haya armado otro helado (decisión de la dueña del sitio). Cuadros: `python scripts/cuadros_derretido.py`.
