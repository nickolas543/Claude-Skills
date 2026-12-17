---
name: ln-animada
description: Crea landing pages "cinematográficas" de una sola página en React (Vite, con HTML pre-armado) con scroll en capas (parallax 2.5D), scroll suavizado, deslizamiento suave al tocar los botones del menú, transiciones entre escenas, animaciones ambientales sutiles, botón para apagarlas, galería horizontal y diálogo de reserva por WhatsApp; ya optimizadas, estables en celular, empaquetadas en un zip listo para publicar gratis en Cloudflare Pages (o Netlify), con opción de imágenes en S3/CloudFront. Funciona en dos fases: primero escribe automáticamente los prompts de todas las imágenes (para Gemini / Nano Banana u otro generador) a partir de la descripción del negocio; después, cuando el usuario entrega las imágenes, arma la página completa y terminada. Usala siempre que el usuario diga "ln animada" o "landing animada", pida una landing, una página web o "página con scroll" para un negocio, emprendimiento, estudio, local o marca, que pida prompts de imágenes para una página, que diga "ya tengo las imágenes, armá la página", que mencione parallax, efecto de scroll, React para una landing, aunque no diga "landing page".
---

# Landing animada con scroll en capas

Esta skill arma, para cualquier negocio, una página que cuenta una historia a medida que se hace scroll, escena por escena, con fondos y recortes que se mueven a distinta velocidad.

**Hay dos plantillas probadas a fondo** (escritorio, celular, modo celular del inspector de Chrome, Netlify):

- **`assets/plantilla-react/`: la de siempre, salvo que el usuario pida otra cosa.** Usa React + Vite y arma el HTML de antemano al compilar. Suaviza el scroll de la rueda del mouse, se desliza sola hasta la galería al tocar "Trabajos" y deja las imágenes listas para S3 si algún día hace falta. Leé `references/react.md`.
- **`assets/plantilla/`: la versión estática** (HTML, CSS y JS, sin compilar). Usala solo si el usuario la pide, si no hay Node y no quiere instalarlo, o si va a editar la página a mano sin herramientas.

Las dos comparten el motor, el CSS y las soluciones descriptas en `references/motor.md`. **Partí siempre de una plantilla**: resuelven muchos problemas que costaron horas (ver "Problemas ya resueltos" en motor.md y react.md). Escribir la página de cero es la forma más segura de volver a romper algo.

Hablale al usuario en su idioma y no des por hecho que sabe programar. Explicale todo en palabras simples, sin jerga: decí "archivo comprimido" o "lo que baja al abrir la página", no "payload" ni "bundle".

## Las dos fases

### Fase 1: prompts de imágenes (automático)

Cuando el usuario describe el negocio, aunque sea en una línea ("una barbería en Lima que se llama Filo"), escribí directamente `prompts-imagenes.md` en la carpeta del proyecto. No hagas una ronda de preguntas antes: inventá con criterio lo que falte (estética, escenas, textos tentativos) y decí al final qué supusiste, para que lo corrija si quiere. Preguntá solo si no sabés ni el rubro.

Antes de escribirlo, leé `references/prompts.md`: tiene la estructura de escenas, las reglas de generación y cómo escribir cada prompt. Usá `references/ejemplo-prompts.md` como modelo de tono y detalle: es un ejemplo completo con una marca ficticia.

Al terminar, decile al usuario en pocas líneas cuántas imágenes son, dónde guardarlas (`imagenes/landing/`, con los nombres indicados) y que te avise cuando estén.

### Fase 2: armar la página terminada

Cuando el usuario entrega las imágenes, hacé todo de una, sin pedir confirmación en cada paso. El resultado tiene que ser la página **terminada**: con las animaciones andando, optimizada, probada en celular y con el zip listo para publicar.

Esta es la estructura del proyecto:

```
<proyecto>/
  imagenes/landing/        ← donde el usuario deja las imágenes (se optimizan acá)
  prompts-imagenes.md
  web/                     ← la plantilla React copiada
    public/imagenes/landing/   ← copia de las imágenes optimizadas (+ mini/)
  <nombre>-sitio.zip       ← lo que se sube a Cloudflare Pages (o Netlify)
```

1. **Inventario.**
   - Listá `imagenes/landing/` y comprobá contra la checklist de `prompts-imagenes.md` que estén todas.
   - Corré `scripts/optimizar-imagenes.ps1`. Ajusta tamaños, quita el fondo de color plano de los recortes y avisa si a un recorte le falta transparencia real.
   - Mirá cada imagen con la herramienta de lectura de imágenes, para saber dónde está el sujeto y dónde hay una zona calma para el texto. De eso dependen los encuadres y la posición de los textos.
2. **Miniaturas de la galería.** `scripts/miniaturas.ps1` genera las versiones livianas en `imagenes/landing/mini/`. Las tarjetas usan la miniatura y el visor grande usa la original.
3. **Node.**
   - Comprobá `node -v` (si no responde, agregá `C:\Program Files\nodejs` al `PATH` y volvé a probar).
   - Si Node no está instalado, pedile permiso al usuario para instalarlo (`winget install OpenJS.NodeJS.LTS`).
   - Si no quiere instalarlo, seguí con la plantilla estática (ver más abajo).
4. **Copiar la plantilla.**
   - Copiá `assets/plantilla-react/` completa a `<proyecto>/web/`.
   - Copiá las imágenes optimizadas (con `mini/`) a `web/public/imagenes/landing/`.
   - Corré `npm install` en `web/`.
5. **Adaptar.** El detalle está en `references/react.md` §6 y en `references/motor.md` §3.
   - Todo el contenido va en `src/content.js`: textos, marca, contacto, nombres de imágenes, trabajos de la galería, opciones de la reserva y el mensaje de WhatsApp.
   - En `index.html`: `<title>`, description, `lang`, fuentes (solo los pesos que se usan) y el `preload` de la portada.
   - En `src/styles.css`:
     - la paleta (variables de `:root`);
     - el encuadre de cada capa según dónde está el sujeto;
     - las animaciones ambientales, que tienen que tener sentido con lo que muestra cada imagen (las flores se mecen, una lámpara colgante hace de péndulo, un objeto sobre la mesa flota apenas).
   - El lado de cada texto (`pos-left`, `pos-right`, `pos-topleft`, `pos-center`) va en `src/components/Stage.jsx`, según la zona calma de cada fondo.
   - En `src/engine.js`: `MOTION_KEY` con el nombre del negocio, `MARKS` y `GROUPS` si cambiaste tramos, y el color de las partículas según el rubro.
   - El `name` de `package.json` con el nombre del negocio (es el nombre del zip).
   - Al final, buscá restos de "Estudio Norte" (la marca ficticia de la plantilla) en todo el proyecto.
6. **Compilar y probar** (ver "Cómo probar"). Probá siempre `web/dist` con el servidor local. No entregues sin haber mirado la página en escritorio y en celular.
7. **Zip.**
   - `web/armar-zip.ps1` compila y arma `<proyecto>/<name>-sitio.zip`.
   - Mandáselo al usuario y explicale dónde publicarlo según `references/publicar.md`:
     - **Cloudflare Pages** es la opción recomendada: es 100 % gratis, no pide tarjeta y el tráfico es ilimitado. Dale los pasos de ese archivo.
     - Si ya usa **Netlify**: el sitio → Deploys → arrastrar el zip.
     - En los dos casos, después abrir la página con Ctrl+F5.
   - No hace falta S3: con Cloudflare Pages las fotos ya salen gratis desde servidores en todo el mundo. `web/LEEME.md` explica S3 por si algún día lo pide.

Al final, contale en un párrafo corto:
- qué hiciste;
- qué tiene que completar él (por ejemplo la dirección, si no la dio);
- cuánto baja la página al abrirse.

**Con la plantilla estática** los pasos son los mismos con estas diferencias:
- Copiá `assets/plantilla/` (index.html, styles.css, app.js, _headers) directo en la carpeta del proyecto.
- Adaptá según `motor.md` §3: los textos van en index.html y los contactos en el `CONTACTO` de app.js.
- Probá la carpeta del proyecto.
- Armá el zip con `scripts/armar-zip.ps1 -Proyecto <carpeta> -Nombre <slug>`.

Esa versión no tiene scroll suavizado ni deslizamiento animado (la navegación usa el scroll nativo del navegador).

## Lo que la página tiene que tener (y la plantilla ya trae)

- **Animaciones para todos, por defecto.** No se respeta el `prefers-reduced-motion` del sistema. Es una decisión de diseño: con la opción de Windows "efectos de animación" apagada, la página se vería estática. El botón ★ deja elegir a cada visitante. No cambies esto sin que el usuario lo pida.
- **Botoncito para apagarlas** (★, a la izquierda de "Trabajos"). En celular "Trabajos" se oculta, así que queda junto a "Reservar turno".
  - Es un círculo chico con una estrellita. Al tocarlo, la página pasa a la versión quieta en el momento, sin recargar, y muestra un aviso corto ("Animaciones desactivadas").
  - La elección queda guardada en el navegador del visitante (`localStorage`, clave `MOTION_KEY`).
  - Es para celulares y computadoras viejas.
  - `?reducedMotion=1` y `?reducedMotion=0` siguen forzando cada modo.
- **Scroll fluido** (React):
  - Con mouse, la escena persigue al scroll con inercia, así la rueda no se siente a tirones.
  - En pantallas táctiles queda el scroll nativo del teléfono.
  - Con ★ apagado no hay inercia.
- **Deslizamiento al tocar "Trabajos"** (y la marca, hacia el inicio) (React):
  - La página viaja sola hasta esa parte, con aceleración y frenado suaves.
  - Antes de salir, pide las imágenes del camino.
  - Si el visitante toca la rueda o la pantalla, el viaje se corta.
- **Vida ambiental sin tocar nada.**
  - Animaciones CSS suaves en las capas: balanceo, respiración, péndulo, flotación, neón que parpadea, brillo en el título y latido en el botón principal.
  - Partículas en canvas: llovizna, polvo dorado en la luz y bruma al final.
  - Son sutiles: se notan, pero no distraen.
- **Estable en celular y en el modo celular del inspector de Chrome.** Al cambiar de tamaño, la ventana pasa un instante por un alto de 0. Sin las protecciones de `measure()` y `buildCurtain()`, la página entra en un bucle infinito y se cuelga. Nunca saques esos topes.
- **Optimizada.**
  - Al abrir solo baja la portada. El resto baja después del evento `load`, en el orden del recorrido.
  - La galería usa miniaturas.
  - Los estilos se escriben solo si cambian.
  - Las partículas se dibujan por lotes y se apagan cuando no se ven.
  - Las escenas fuera de su tramo llevan `display:none`.
  - `_headers` hace que Cloudflare Pages y Netlify guarden todo en caché.
  - En React, además, el HTML llega pre-armado, y el motor escribe directo en la página sin pasar por React en cada cuadro (ver react.md §3).
- **Publicación gratis**: el zip se sube tal cual a Cloudflare Pages (recomendado) o a Netlify. Ver `references/publicar.md`.
- **Opción S3 / CloudFront** (React, de pago por uso): `activar-s3.ps1` lo deja andando. Por defecto las imágenes van dentro del zip, junto con la página.
- **Reserva por WhatsApp.**
  - Un diálogo centrado y lindo, con chips y tarjetas de tamaño.
  - Valida los campos y arma el mensaje para `wa.me`.

## Cómo probar

`file://` no sirve para probar: el panel de vista previa no corre JavaScript ahí. Levantá el servidor local en segundo plano. Con React, servís la versión compilada:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "<skill>\scripts\servir.ps1" -Root "<proyecto>\web\dist" -Port 8765
```

Con la estática, servís la carpeta del proyecto. Después abrí `http://localhost:8765/`.

Ganchos que traen las dos plantillas:

- `?p=0.5` abre la página en ese punto del recorrido (de 0 a 1). Desde la consola, `window.landing.at(0.5)` salta ahí; en React, `window.landing.go('trabajos')` hace el deslizamiento.
- `?screenshot=1` congela las animaciones ambientales y el suavizado, para sacar capturas comparables.
- `?reducedMotion=1` muestra la versión quieta.

Revisá como mínimo:

1. **Escritorio 1440×810**, en cada escena:
   - portada;
   - cortinas cerradas;
   - cada escena con su texto visible;
   - galería en la mitad de su recorrido;
   - agenda y final.

   Ningún texto puede quedar encima del sujeto de un recorte.
2. **Celular 375×812**: lo mismo. Los textos van abajo con su degradado oscuro, y el texto final va centrado y completo.
3. **Prueba del cuelgue**: en escritorio, a mitad de las cortinas, cambiá el tamaño a 375×1 y después a 375×812. La página tiene que seguir respondiendo y la consola no puede tener errores.
4. **Animaciones vivas**: `document.getAnimations().length` tiene que ser mayor que 0, y el canvas `#ambient` tiene que tener píxeles dibujados.
5. **Carga**: con `performance.getEntriesByType('resource')`, antes del `load` solo tienen que bajar las imágenes de la portada y de las cortinas. Al rato tienen que haber bajado todas las demás (`document.querySelectorAll('img[data-src]').length === 0`).
6. **Botón de animaciones**:
   - En la galería, apagarlas la convierte en una grilla quieta, y prenderlas de nuevo vuelve a mover la tira.
   - Después de recargar, la elección se mantiene.
   - En celular, el botón entra en la barra junto a "Reservar turno".
7. **Deslizamiento** (React): desde arriba, tocá "Trabajos". Tiene que terminar en `MARKS.trabajos`.
8. **Reserva**:
   - Enviarla vacía marca los campos en rojo.
   - Completa, abre `wa.me/<número>?text=…`.
   - El visor de la galería muestra la imagen original.
9. Consola sin errores. En React, tampoco puede haber avisos de hidratación.

Si el panel del navegador informa `prefers-reduced-motion: reduce`, es la configuración de Windows del usuario: la página igual tiene que animarse. Si el panel no corre cuadros (porque la ventana no está a la vista), seguí lo que dice react.md §7.

## Scripts

Los scripts de `scripts/` son de PowerShell 5.1. Corrélos con `powershell -NoProfile -ExecutionPolicy Bypass -File <script> <parámetros>`. Para la versión React hace falta Node (ver Fase 2, paso 3).

| Script | Para qué |
|---|---|
| `scripts/optimizar-imagenes.ps1 -Carpeta <imagenes/landing>` | Achica las imágenes a 2000 px de ancho (las de la galería a 1600) y quita los fondos de color plano #00FF00 / #0000FF / #FF00FF de los recortes. Avisa si un recorte no tiene transparencia o si una imagen quedó pesada. Guarda una copia de los originales en `imagenes/originales/`. |
| `scripts/miniaturas.ps1 -Carpeta <imagenes/landing>` | Crea `mini/g1.jpg`… (880 px, calidad 84) para las tarjetas de la galería. |
| `scripts/servir.ps1 -Root <carpeta>` | Servidor local para probar. |
| `scripts/armar-zip.ps1 -Proyecto <carpeta> -Nombre <slug>` | Arma `<slug>-sitio.zip` de la **versión estática**, con barras `/`. El `Compress-Archive` de PowerShell 5.1 usa `\`, y con eso el hosting no encuentra las imágenes. |
| `web/armar-zip.ps1` (viene en la plantilla React) | Instala si hace falta, compila y arma el zip con `dist/`. |
| `web/activar-s3.ps1 -Bucket <b> -Region <r>` (viene en la plantilla React) | Hace todo de una: crea el bucket privado y CloudFront, sube las fotos, comprueba que respondan, conecta la página y rearma el zip. Antes, el usuario corre `aws configure` él mismo (ver react.md §5). |
| `web/subir-imagenes-s3.ps1 -Bucket <b> -Region <r>` (viene en la plantilla React) | Solo sube o actualiza las fotos con `aws s3 sync` (por ejemplo, para agregar trabajos nuevos). |

Windows puede leer WebP pero no guardarlo. Si las imágenes llegan en WebP y ya miden 2000 px o menos, el script las deja tal cual (WebP es lo más liviano). Si hay que achicarlas, salen en JPEG (fondos) o en PNG (recortes). En ese caso, cambiá las extensiones en `content.js` (React) o en `index.html` (estática).

Los `.ps1` que tengan tildes o eñes tienen que guardarse en UTF-8 **con BOM**, porque si no PowerShell 5.1 los lee mal.

## Cuidados

- **Claves de API**: si en la carpeta hay un `gemini.config` u otro archivo con claves, no lo leas ni lo muestres, y que nunca entre al zip. El usuario pone su clave él mismo.
- **Claves de AWS**: nunca las pidas ni las manejes. El usuario corre `aws configure` en su terminal, y a vos solo te da el nombre del bucket y la región. `activar-s3.ps1` crea recursos en su cuenta (que pueden tener costo) y publica las fotos: pedí permiso explícito antes de correrlo, o dejá que lo corra él.
- **Galería honesta**: lo ideal son fotos reales de trabajos del negocio. Si se usan imágenes generadas, avisá que son provisorias, porque mostrarlas como trabajos propios confunde a los clientes.
- **Las imágenes no llevan texto**: todo el texto va en la página, con tipografía real.
- Si el usuario después pide cambios chicos, editá sobre lo que ya está; no regeneres la página desde la plantilla.
