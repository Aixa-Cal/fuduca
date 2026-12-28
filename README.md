# Web de FUDUCA

Página de la Fundación Doctor Uvencio Castillo. Es HTML estático: no usa base de datos ni depende de Claude.

- `contenido/`: todos los textos. Se editan con formularios en https://app.pagescms.org
- `assets/fotos/`: las fotos
- `plantilla/` y `assets/estilo.css`: el diseño
- `construir.mjs`: junta todo en `publico/`

Cada cambio en `main` se publica solo con GitHub Pages (`.github/workflows/publicar.yml`).

Verla en una computadora: `npm ci && npm run build` y abrir `publico/index.html`.

Mudarla a otro servidor (Cloudflare Pages, Netlify): comando `npm run build`, carpeta `publico`, y la variable `URL_WEB` con la dirección nueva.
