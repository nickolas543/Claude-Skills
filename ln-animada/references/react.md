# La versión React (`assets/plantilla-react/`)

Es la plantilla por defecto. Hace lo mismo que la plantilla estática (`assets/plantilla/`), con la misma línea de tiempo, las mismas escenas, las mismas animaciones y el mismo CSS. Además trae:

- **Scroll suavizado con la rueda del mouse.** La rueda mueve la página a saltos de unos 100 px, y eso se siente trabado aunque la página corra a 120 cuadros por segundo. En React la escena persigue al scroll real con inercia.
- **Deslizamiento al tocar "Trabajos"** (y la marca): la página viaja sola hasta esa parte.
- **HTML pre-armado en la compilación** (prerender), para que la portada aparezca igual de rápido que en la versión estática.
- **Imágenes configurables** para servirlas junto con la página (por defecto) o desde S3 / CloudFront.

Leé también `motor.md`. Todo lo que explica (la línea de tiempo con `u`, `k()`, `put()`, `GROUPS`, las protecciones contra el alto 0, las optimizaciones y los problemas ya resueltos) vale igual acá. Solo cambia en qué archivo está cada cosa.

## Contenido

1. Por qué React web y no React Native
2. Mapa de archivos
3. La regla de oro: el motor no pasa por React
4. Suavizado y deslizamiento
5. Compilación, prerender e imágenes
6. Cómo adaptar la plantilla React
7. Cómo probar la versión React
8. Problemas ya resueltos en la versión React

---

## 1. Por qué React web y no React Native

React Native sirve para apps de celular que se instalan desde la tienda. Para una página web se usa React con Vite. Si el usuario dice "React o React Native, lo que sea mejor", la respuesta es React web; explicáselo en una línea.

## 2. Mapa de archivos

| Archivo | Qué tiene | Equivale en la estática a |
|---|---|---|
| `src/content.js` | **Todo el contenido**: `CONTACTO`, `MARCA`, `IMAGENES` (nombres de archivo por escena), `ESCENAS` (textos y `alt`), `TRABAJOS` (galería: `mini` = miniatura, `full` = original), `RESERVA` (zonas, tamaños, beneficios, `mensaje()` de WhatsApp) | textos de index.html + `CONTACTO` de app.js |
| `src/components/Stage.jsx` | El escenario: escenas, capas, textos, galería, pie, canvas, cortinas. **Mismos ids y clases** que el index.html estático | `<main class="stage">` |
| `src/components/Topbar.jsx` | Marca (→ `go('inicio')`), ★ de animaciones con su aviso, "Trabajos" (→ `go('trabajos')`), "Reservar turno" | `#topbar` |
| `src/components/Dialogs.jsx` | `BookingDialog` (formulario, validación, `wa.me`) y `Lightbox` (visor) | los `<dialog>` + su JS |
| `src/App.jsx` | Crea el motor en un `useEffect`, conecta botones y diálogos | el arranque de app.js |
| `src/engine.js` | El motor completo: `L`, `MARKS`, `MOTION_KEY`, `GROUPS`, `render()`, `ambient`, suavizado, `go()`, `setMotion()` | app.js |
| `src/styles.css` | El mismo CSS de la estática | styles.css |
| `src/img.js` | `IMG_BASE` y `img(archivo)`: de dónde salen las imágenes | rutas fijas `imagenes/landing/` |
| `index.html` | `<head>` (título, description, fuentes, preload de la portada con `%VITE_IMG_BASE%`), `<div id="root"><!--app--></div>` | `<head>` |
| `scripts/prerender.mjs` | Mete el HTML de la página en `dist/index.html` | — |
| `public/_headers` | Caché (Cloudflare Pages y Netlify leen el mismo formato). `/assets/*` es inmutable 1 año porque los nombres llevan huella; `/imagenes/*` dura 1 día | `_headers` |
| `public/imagenes/landing/` | Las imágenes (y `mini/`) | `imagenes/landing/` |
| `.env` | `VITE_IMG_BASE=/imagenes/landing/` | — |
| `armar-zip.ps1` | Instala si falta, compila y arma `../<name>-sitio.zip` con `dist/` | `scripts/armar-zip.ps1` |
| `subir-imagenes-s3.ps1` | Sube las imágenes a un bucket con `aws s3 sync` | — |
| `LEEME.md` | Instrucciones para el usuario (comandos, dónde cambiar cosas, S3) | — |

## 3. La regla de oro: el motor no pasa por React

React solo **dibuja la página una vez** y maneja lo que cambia por un click: los diálogos, el trabajo elegido en el visor y el estado del botón ★. El scroll, las capas, las cortinas, la galería y las partículas los mueve `engine.js` **escribiendo directo en el DOM** (por id), como en la estática.

Nunca pongas `u`, transformaciones u opacidades en un `useState`. Eso haría que React vuelva a dibujar la página 60 a 120 veces por segundo, y es la forma más rápida de que la página se trabe.

Consecuencias:

- Stage.jsx tiene que conservar los ids y clases que busca el motor (`s1-bg`, `cur-l`, `strip`, `.card`, `.copy`…). Si agregás una capa, va en Stage.jsx **y** en `render()`.
- No pongas `style={{...}}` de React en elementos que mueve el motor. Al volver a dibujar, React pisaría lo que escribió el motor.
- `createEngine()` devuelve `{ go, setMotion, isReduced, loadDialogArt, destroy }`. `destroy()` saca todos los eventos y cancela los cuadros pendientes. En desarrollo, StrictMode monta dos veces; no rompe nada porque el motor se desarma bien.

## 4. Suavizado y deslizamiento

- **Suavizado** (`SMOOTH = !COARSE && !SHOT`): en cada cuadro `u += (meta − u) · (1 − e^(−dt/0,1))`, que da la misma sensación a 60 o a 144 Hz. La variable `snap` hace saltar directo, sin inercia, al abrir, al cambiar el tamaño, con `?p=`, con `landing.at()` y al cambiar el modo de animaciones. Con pantalla táctil (`pointer: coarse`) no hay suavizado: el scroll del teléfono ya es suave y meterle inercia se siente pegajoso. Con ★ apagado (`RM`) tampoco.
- **`go(marca)`**:
  1. Pide las imágenes de los grupos hasta 1,2 pantallas después del destino, y espera como mucho 450 ms, para que el viaje no pase por escenas vacías.
  2. Viaja con la curva `inOut` en `clamp(550 + distancia·150, 700, 2300)` ms.
  3. Se corta con `wheel`, `touchstart`, `keydown` o `pointerdown`.
  4. Con `RM` salta directo.
- El destino de cada botón está en `MARKS` (`trabajos: 8.45` en la plantilla). Si movés la galería, actualizá esa marca a un punto donde la tira se ve entera.

## 5. Compilación, prerender e imágenes

- `npm run build` hace tres cosas:
  1. `vite build`, que compila la página para el navegador.
  2. `vite build --ssr src/entry-server.jsx`, que arma la versión que corre en Node.
  3. `scripts/prerender.mjs`, que con `renderToString(<App/>)` reemplaza `<!--app-->` en `dist/index.html`.
- `main.jsx` usa `hydrateRoot` cuando ya hay HTML y `createRoot` si no (en `npm run dev` no hay).
- React 19 agrega, dentro de `#root`, sus propios `<link rel="preload">` para las imágenes con `fetchPriority`. Duplican el preload del `<head>`, pero no hacen daño.
- **Imágenes**: todo pasa por `img(archivo)` = `IMG_BASE + archivo`.
- **Activar S3 + CloudFront de una**: `activar-s3.ps1 -Bucket <nombre> -Region us-east-1`, después de que el usuario corra `aws configure`. El script:
  1. crea el bucket privado (con bloqueo de acceso público);
  2. crea un OAC y una distribución CloudFront (política administrada *CachingOptimized*, `redirect-to-https`, http2and3);
  3. le pone al bucket una política que solo deja leer a esa distribución;
  4. sube las fotos con `Cache-Control` de 1 día;
  5. espera `distribution-deployed`, que tarda de 5 a 15 minutos;
  6. comprueba con HEAD que `s1-fondo.webp` responde 200;
  7. escribe `.env.production` y corre `armar-zip.ps1`.

  Anota lo creado en `aws-recursos.json`, así se puede volver a correr sin duplicar nada. No se pudo probar contra una cuenta real de AWS: si algo falla, leé el error que muestra (trae el comando de aws y su respuesta).
- AWS CLI se instala con `winget install --id Amazon.AWSCLI -e --scope machine` **desde la terminal del usuario** (`run_in_terminal`). La versión "de usuario" va a `%LOCALAPPDATA%`, y si la instala la app puede quedar invisible para la terminal del usuario.
- **A mano**: `subir-imagenes-s3.ps1` sube o actualiza las fotos (sirve también para agregar fotos después). Se crea `.env.production` con `VITE_IMG_BASE=https://…/landing/` (con `/` final). Al compilar así, el prerender:
  - agrega un `preconnect` a ese servidor;
  - **borra `dist/imagenes`**, así el zip queda liviano.
- **S3 es opcional y de pago por uso.** Si el usuario quiere algo gratis, Cloudflare Pages ya sirve las fotos desde su CDN (ver `publicar.md`). Si igual quiere S3, recomendá CloudFront antes que S3 solo: S3 solo sirve desde una única región y suele ser más lento que un hosting con CDN. Nunca pidas ni manejes las claves de AWS: el usuario corre `aws configure` él mismo, y a vos solo te da el nombre del bucket y la región. Subir al bucket es publicar: pedí permiso antes de correr el script.
- Peso honesto: React suma unos 79 KB comprimidos de JS (la estática tenía unos 22 KB sin comprimir). El prerender compensa en la primera impresión. Decíselo al usuario si pregunta por el peso.

## 6. Cómo adaptar la plantilla React

Los mismos pasos de `motor.md` §3, en estos lugares:

1. **Textos, contacto, galería y reserva** → `src/content.js`. Cambiá también `RESERVA.mensaje()`, `ESCENAS.s6.pie` y los textos del diálogo. Si los campos de la reserva cambian de tipo (por ejemplo servicio y horario en vez de zona y tamaño), ajustá `BookingDialog` en Dialogs.jsx manteniendo la validación.
2. **Nombres de imágenes** → `IMAGENES` y `TRABAJOS` en content.js, y el `preload` de la portada en `index.html`. Copiá las imágenes optimizadas a `public/imagenes/landing/` (y las miniaturas a `public/imagenes/landing/mini/`).
3. **Título, description, `theme-color`, fuentes** → `index.html`. `lang` también ahí.
4. **Paleta, encuadres, lados de texto, animaciones ambientales** → `src/styles.css`, igual que en la estática. Las clases `pos-*` de cada texto están en Stage.jsx.
5. **Motor** → `src/engine.js`:
   - `MOTION_KEY = '<negocio>-animaciones'`;
   - `MARKS` y `GROUPS` si cambiás tramos;
   - los colores de las partículas;
   - el comentario de la primera línea.
6. **Nombre del proyecto** → `name` en `package.json` (es el nombre del zip: `<name>-sitio.zip`).
7. Buscá `Estudio Norte` / `estudio-norte` en todo `src/`, `index.html` y `package.json` para no dejar restos. `window.landing` es el gancho de pruebas y puede quedar con ese nombre.

## 7. Cómo probar la versión React

- **Node**: comprobá `node -v`; si no responde, probá con `C:\Program Files\nodejs` en el `PATH`. Si no está instalado, pedile permiso al usuario para instalarlo con `winget install OpenJS.NodeJS.LTS`. Si no quiere, usá la plantilla estática.
- `npm install` la primera vez (en la carpeta `web/`), y después `npm run build`.
- **Probá siempre lo compilado** (`dist/`) con `scripts/servir.ps1 -Root "<proyecto>\web\dist" -Port 8766`, no solo `npm run dev`: el prerender y la hidratación solo existen en la versión compilada. Revisá que en la consola no haya errores de hidratación.
- Todo lo de "Cómo probar" del SKILL.md, más:
  - **Deslizamiento**: tocá "Trabajos" desde arriba y medí que termine en `MARKS.trabajos` (`scrollY / (scrollHeight − innerHeight) · L`). Para verificarlo, muestreá con `setInterval`, no con capturas.
  - **Suavizado**: con mouse, después de un salto de rueda la escena tiene que seguir moviéndose unos cuadros. Con `?screenshot=1` está apagado (capturas exactas).
- **El panel del navegador solo corre `requestAnimationFrame` cuando está a la vista.** Si los cuadros no avanzan (`document.hasFocus()` falso, pocos cuadros por segundo), las pruebas de movimiento no valen. Una captura fuerza un cuadro: para comparar posiciones, saltá con `landing.at()`, sacá dos capturas chiquitas y recién ahí leé los estilos. Las pruebas basadas en tiempo, como `go()`, funcionan igual aunque haya pocos cuadros.
- **Para comparar con otra versión** (por ejemplo, después de un cambio), recargá las dos páginas antes de recorrer los mismos puntos en el mismo orden. Las escenas apagadas conservan estilos viejos, y si una página ya había pasado por otros puntos, los resultados difieren sin que haya un error.

## 8. Problemas ya resueltos en la versión React

| Síntoma | Causa | Arreglo |
|---|---|---|
| "Se lagea" con mouse aunque mida 120 fps | La rueda mueve a saltos de 100 px, sin cuadros intermedios | Suavizado con inercia en `frame()` (solo con puntero fino). |
| El motor no encuentra elementos | Se creó antes de que React dejara la página en el DOM | `createEngine()` dentro de `useEffect` en App.jsx. |
| Después de `load`, las imágenes no bajaban | El evento `load` ya había pasado cuando arrancó el motor | `if (document.readyState === 'complete') afterLoad()`. |
| Un ícono SVG copiado "de memoria" sale roto | Errores al tipear el `path` | Copiar el `d` exacto del archivo original. |
| Al comparar dos versiones, todas las posiciones dan iguales | El panel no corría cuadros y la escena no se actualizaba | Forzar cuadros con capturas (ver §7). |
