# El motor de la página y cómo adaptarlo

Este documento usa los nombres de archivo de la plantilla estática (index.html, app.js, styles.css). En la plantilla React el motor y el CSS son los mismos, pero están repartidos en otros archivos: `app.js` → `src/engine.js`, textos de index.html → `src/content.js` y `src/components/*.jsx`, y la navegación `data-go` → `go()`. La tabla de equivalencias está en `react.md` §2.

Contenido:
1. Cómo funciona (en una pantalla)
2. Mapa de la plantilla
3. Cómo adaptar la plantilla
4. Optimizaciones que ya trae (no las pierdas)
5. Problemas ya resueltos (y cómo no volver a romperlos)

---

## 1. Cómo funciona

- El escenario `.stage` es fijo y ocupa la pantalla. Debajo hay un espaciador `#track` con alto `(L + 1) × alto de pantalla`, que es lo que hace scroll.
- `u = scrollY / alto de pantalla` dice en qué "pantalla" del recorrido estamos (de 0 a `L`, que en la plantilla es 14,2).
- **Todo lo que se mueve es una función pura de `u`.** Si el usuario vuelve para atrás, se deshace igual. No hay estados que se acumulen.
- `k(u, a, b, curva)` da 0 antes de `a`, 1 después de `b` y una curva suave en el medio. Casi todo el `render()` es: "entre tal y tal pantalla, llevá esta capa de este valor a este otro".
- Cada escena (`#s1` … `#s6`, `#gal`) tiene un tramo de `u` donde existe. Fuera de ese tramo lleva la clase `.off` (`display:none`), así el navegador no la pinta.
- Las capas (`.layer`) tienen 8 % de sobrante por lado (`top/left: -8%`, `116%` de tamaño, `object-fit: cover`) para que el movimiento nunca deje ver un borde.
- Transiciones entre escenas:
  - Calle → estudio: **cortinas**. Cada lado es una tira de paños repetidos (uno al derecho, uno espejado) que se desliza sin deformarse. Hay una frase que aparece con las cortinas cerradas.
  - Las demás: **recortes con `clip-path`**. Una hoja que sube desde abajo (`inset`), un iris circular (`circle`) o un barrido lateral.
  - Galería: un panel que sube y después una tira horizontal de tarjetas que corre de lado con el scroll.
- **Vida ambiental**: animaciones CSS que usan las propiedades sueltas `rotate`, `translate` y `scale`. Esas se suman al `transform` que escribe el JavaScript sin pisarlo. Por eso las capas pueden balancearse mientras el scroll las mueve. Están todas bajo `:root:not(.rm):not(.shot)`.
- **Partículas**: un canvas `#ambient` con llovizna en la portada, polvo dorado en los interiores y bruma fría al final. Su intensidad también depende de `u`. Cuando no hay nada que dibujar, el bucle se apaga solo.
- **Puntero**: con mouse, las capas se corren unos píxeles según la profundidad (`d` en `T()`). En pantallas táctiles, con `?screenshot=1` y con las animaciones apagadas está desactivado.
- **Modo quieto en vivo (`RM`)**: `RM` es una variable (no una constante). Arranca según `?reducedMotion` o lo guardado en `localStorage` (`MOTION_KEY`). `setMotion()`, que se llama desde el botón `#motion-toggle`, hace todo esto:
  - Cambia `RM` y la clase `.rm` del `<html>`.
  - Guarda la elección.
  - **Borra todos los estilos en línea que escribió `put()`** (recorre el `memo`) para que el otro modo empiece de cero. Sin esto quedaban opacidades y desplazamientos del modo anterior, por ejemplo la tira de la galería corrida dentro de la grilla quieta.
  - Pone el puntero en cero y fuerza volver a medir la galería.
  - Las partículas se detienen solas: `tick()` limpia el canvas y corta si `RM`, y `.rm .ambient` está oculto.
  - Si agregás algo nuevo que dependa de `RM`, escribilo con `put()` para que el cambio de modo lo limpie.

## 2. Mapa de la plantilla

**index.html**
- `#topbar`: marca (`data-go="inicio"`), botón "Trabajos" (`data-go="trabajos"`) y "Reservar turno" (`data-open="reserva"`).
- `#s1` portada:
  - `#s1-bg` (fondo, carga inmediata con `fetchpriority="high"`).
  - `#s1-glow` (resplandor de neón hecho con CSS).
  - `.hero` (título).
  - `#s1-near` (primer plano). Tiene la misma imagen dos veces (`.bunch.left` y `.bunch.right`), cada una recortada a su mitad con `clip-path`, para que cada ramo se mueva por su cuenta.
- `#s2` … `#s4`, `#s5`, `#s6`: `-bg` (fondo), `-mid`/`-near` (recortes), `.shade-*` (oscurecido para que se lea el texto) y `.copy.pos-*` (texto).
- `#gal`: `.strip` con `.gal-intro` y 6 `figure.card`. Cada imagen tiene `data-src` = miniatura y `data-full` = original.
- `#s6` además tiene `.actions` (Reservar, WhatsApp `[data-wa]`, Instagram `[data-ig]`) y el pie `#foot` con `[data-dir]`.
- `canvas#ambient`, `.curtains#cur` (los paños los crea el JS) y `#cur-line` (la frase de las cortinas).
- `dialog#reserva`: a la izquierda la foto (`.bk-art`) y a la derecha el formulario (`.bk-form`). Campos: nombre, idea, zona (chips), tamaño (tarjetas). El botón envía por WhatsApp.
- `dialog#lightbox`: el visor de la galería.

**app.js**
- `CONTACTO`: el número de WhatsApp (solo dígitos, con código de país), el usuario de Instagram sin @ y la dirección.
- `L` y `MARKS`: largo del recorrido y la pantalla a la que salta cada botón de navegación.
- `put()` / `on()` / `T()` / `copy()` / `reveal()`: escriben estilos solo si cambiaron.
- `GROUPS`: la fila de carga escalonada. Cada grupo tiene la pantalla `at` a partir de la cual se pide sí o sí, aunque la fila no haya llegado.
- `buildCurtain()` / `measure()`: medidas, con las protecciones contra el alto 0.
- `render()`: la línea de tiempo. Hay un bloque comentado por escena, y cada uno tiene su tramo `u > a && u < b`.
- `ambient`: las partículas. Lleva la cantidad, los colores, los niveles por tramo y el dibujo por lotes.
- El bucle (`frame`/`request`), el cambio de tamaño agrupado, la navegación, los diálogos, el formulario y el arranque.

**styles.css**
- `:root`: la paleta (`--carbon`, `--oxblood`, `--brass`, `--bone`…) y las tipografías.
- El orden de las escenas en z-index: s1 = 1 … s6 = 7, partículas = 15, cortinas = 20.
- El encuadre de cada capa por id: `object-position` (qué parte de la imagen se ve) y `transform-origin` (desde dónde escala o rota; tiene que estar en el borde donde el recorte está "anclado").
- El bloque de la reserva (`.dlg.booking`, `.bk`, `.chips`, `.sizes`, `.btn.wa`).
- `@media (max-width: 760px)`: los textos abajo con degradado, el diálogo a pantalla completa, el grano más liviano y los botones sin `backdrop-filter`.
- `@media (max-aspect-ratio: 1/1) .layer.fitw`: en pantallas verticales, el primer plano de la portada se ajusta al ancho para que no se corte.
- "Vida ambiental": todas las animaciones CSS.
- `.rm …`: la versión quieta. Ahí la galería pasa a ser una grilla.

## 3. Cómo adaptar la plantilla

Mantené la estructura (6 escenas + cortinas + galería) salvo que el negocio pida otra cosa. Es la que está probada. Si cambiás la cantidad de escenas, ajustá a la vez el HTML, los tramos de `render()`, los z-index, `MARKS`, `GROUPS`, los niveles de partículas y la animación de cada capa.

1. **Marca y textos**: `<title>`, meta description, `theme-color`, `.wordmark`, `.hero`, cada `.copy`, la frase de las cortinas, los pasos de la agenda, el pie, los textos de la reserva y los `alt` de cada fondo (describen la escena; los recortes llevan `alt=""`).
2. **Paleta**: cambiá solo las variables de `:root`. Revisá después los `rgba(...)` sueltos que repiten esos colores (sombras, degradados, el latido del botón y el color de las partículas en app.js).
3. **Tipografías**: elegí un par (una con carácter para los títulos y una legible para el texto). Pedí a Google Fonts solo los pesos que de verdad usa el CSS: buscá los `font-weight` antes de recortar. Mantené el `<link>` normal (bloqueante) para que la página no cambie de letra al cargar.
4. **Imágenes**: reemplazá los nombres en `src`, `data-src`, `data-full`, el `preload` de la portada y `CUR_SRC`. Solo la portada (`#s1-bg`, `.bunch`) lleva `src` directo; todo lo demás va con `data-src` y `decoding="async"`.
5. **Encuadres**: mirá cada imagen. El `object-position` de un fondo apunta al sujeto (así no se corta en celular). El de un recorte apunta al borde donde está anclado (por ejemplo `0 100%` si sale de abajo a la izquierda), y su `transform-origin` va en ese mismo borde.
6. **Textos sobre zona calma**: cada `.copy` va del lado donde el fondo está vacío y oscuro, y nunca encima del sujeto de un recorte. En la plantilla, `.pos-left` queda abajo a la izquierda (arriba estaba la lámpara). Si hace falta, subí la opacidad del `.shade-*` de esa escena.
7. **Si la portada no tiene dos ramos**: si el primer plano es un solo objeto, sacá la duplicación `.bunch` y usá una `<img class="layer" id="s1-near">` común (ajustando el CSS y la animación).
8. **Animaciones ambientales**: una por capa, coherente con lo que es. Un objeto colgante hace de péndulo, un objeto apoyado flota apenas, una planta se mece, un fondo respira y un cartel de neón parpadea. Que la amplitud sea de alrededor de 1° o 0,5 %. Si un id ya tiene una animación y le agregás otra, van **juntas en la misma regla** (`animation: a …, b …`); si no, una pisa a la otra.
9. **Partículas**: la llovizna va en la calle o en exteriores de noche, el polvo dorado en interiores con luz cálida y la bruma en el cierre. Para otros rubros cambiá el color (`'238,198,132'`) o los tramos en `levels()`. Si una escena no tiene sentido con partículas, dejá su nivel en 0.
10. **Reserva**: adaptá los campos al rubro (zona y tamaño son de tatuajes; en una barbería serían servicio y día, en un restaurante cantidad de personas y horario) y el mensaje que se arma en el `submit`. Mantené la validación y que el mensaje vaya a `wa.me`.
11. **`GROUPS` y `MARKS`**: si movés tramos, que cada `at` de `GROUPS` quede más o menos 1,2 pantallas antes de que empiece su escena, y que `MARKS` apunte a un momento donde el texto de esa escena se ve entero.

## 4. Optimizaciones que ya trae (no las pierdas)

Resultado medido en una página real: al abrir pasó de bajar 20 imágenes (5,3 MB) a bajar 3 (783 KB). El recorrido completo pasó de 5,3 MB a 3,9 MB.

- **Carga escalonada**:
  - Solo la portada usa `src`; lo demás usa `data-src`.
  - Después del `load` (con 150 ms de margen), `loadAll()` pide escena por escena en orden de recorrido.
  - `loadAhead()` adelanta en la fila la escena que viene si el usuario baja rápido.
  - `img.decode()` prepara cada imagen antes de que aparezca.
  - Abrir la reserva fuerza su foto.
- **Galería**: miniaturas JPEG de 880 px (unos 130 KB cada una) en las tarjetas, y la original solo en el visor (`dataset.full`).
- **Fuentes**: solo los pesos usados.
- **Escribir estilos solo si cambian**: `put()` guarda el último valor por elemento y propiedad. `on()` y la barra superior hacen lo mismo con las clases.
- **Medidas cacheadas**:
  - El ancho de la tira y los centros de las tarjetas se miden una sola vez cuando la galería ya es visible (oculta mide 0), y se invalidan en `measure()`.
  - Nunca leas `offsetLeft`/`offsetWidth` dentro de `render()`: obliga a recalcular el diseño en cada cuadro.
- **Partículas**:
  - Se dibujan por lotes de transparencia con `Path2D` (4 niveles de lluvia y 6 de polvo), en lugar de un trazo por gota.
  - La resolución del canvas está limitada a 1,5×.
  - En celular hay la mitad de partículas.
  - El bucle se apaga cuando no hay nada visible.
  - `resize()` no reinicia las partículas si el tamaño no cambió.
- **Escenas apagadas** con `display:none` fuera de su tramo, y `will-change: transform` solo en las capas.
- **Celular**:
  - No hay `mix-blend-mode` sobre toda la pantalla (el grano va en modo normal).
  - No hay `backdrop-filter`.
  - No hay parallax de puntero.
- **Netlify**: `_headers` deja las imágenes en caché un día (y una semana más mientras revalida). El CSS y el JS se revisan siempre, para que los cambios se vean enseguida.

## 5. Problemas ya resueltos (y cómo no volver a romperlos)

| Síntoma | Causa | Arreglo que ya está en la plantilla |
|---|---|---|
| La página se cuelga al pasar al modo celular del inspector de Chrome | Durante un instante `innerHeight` vale 0. El ancho de cada paño de cortina daba 0, la cantidad de paños daba infinito y el `for` nunca terminaba. | En `buildCurtain`, `cw = max(40, …)` y `n = min(14, …)`. `measure()` devuelve `false` (y no toca nada) si la ventana mide menos de 120 px. El `resize` está agrupado en un `requestAnimationFrame`. `u` se calcula con la protección `vh > 0`. |
| En celular la página salta al aparecer o desaparecer la barra del navegador | Ese cambio de alto dispara `resize`. | Con pantalla táctil, si el ancho no cambió y el alto cambió menos de 160 px, no se vuelve a medir. |
| La página se ve estática en Netlify | Windows tenía apagados los "efectos de animación" y la página respetaba `prefers-reduced-motion`. | Las animaciones se muestran a todos y lo quieto queda solo con `?reducedMotion=1`. |
| La vista previa `file://` no se mueve | El panel no corre JavaScript en archivos locales. | Probar siempre con `scripts/servir.ps1` en `localhost`. |
| La galería no corre de lado | Se medía `scrollWidth` mientras estaba con `display:none` (mide 0). | Medición diferida con `stripShift = -1`, y `.strip { width: max-content }`. |
| Las cortinas se ven estiradas o borrosas | Antes se estiraba una sola imagen con `scaleX`. | Paños repetidos y espejados que se deslizan. El paño del centro siempre va al derecho. |
| El diálogo de reserva no queda centrado | El reseteo `* { margin: 0 }` le saca el `margin: auto` nativo al `<dialog>`. | `.dlg { margin: auto }` |
| El diálogo se desborda en pantallas de 810 px de alto | Había demasiado relleno. | Espaciados compactos. Hay que verificar que `scrollHeight` sea igual a `clientHeight` a 1440×810. |
| Una animación no corre | Otra regla con un id más específico tiene su propio `animation` y la pisa. | Las dos animaciones van combinadas en la misma regla (ver `#s1-glow`). |
| El texto queda encima de un recorte | Se eligió el lado sin mirar la imagen. | Elegirlo mirando la zona calma. En celular, el texto va abajo con un `::before` de degradado. |
| El texto final se corta en celular | Usaba la posición de escritorio. | `.copy.pos-center { top: 50%; translate: 0 -55% }` en el bloque de celular. |
| La grilla de la versión quieta se desborda | La tira seguía con `max-content`. | `.rm .strip { width: auto }` y tarjetas con ancho limitado. |
| Netlify no muestra las imágenes subidas en zip | `Compress-Archive` (PowerShell 5.1) guarda las rutas con `\`. | `scripts/armar-zip.ps1` usa la API `ZipFile` de .NET con `/`. |
| PowerShell rechaza un comando en línea con `.Replace('\','/')` o con `$(...)` dentro de comillas | Problemas al interpretar el comando. | Poner la lógica en un archivo `.ps1` y usar `-f` para armar textos. |
