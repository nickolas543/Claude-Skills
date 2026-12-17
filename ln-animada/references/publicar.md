# Dónde publicar la página

El zip que arma la skill (`<nombre>-sitio.zip`) es una página de archivos estáticos: HTML, CSS, JS e imágenes, más `_headers` para la caché. Se puede subir tal cual a cualquiera de estas opciones.

## Recomendado: Cloudflare Pages (100 % gratis, sin tarjeta)

- Es gratis y no pide tarjeta, así que no hay forma de que le cobren algo por error.
- Los pedidos a archivos estáticos son **ilimitados** en el plan gratis, con una política de uso razonable. Tiene CDN mundial, así que las fotos salen de un servidor cerca de cada visitante.
- Respeta el archivo `_headers` (la misma sintaxis que Netlify), así que la caché de imágenes y de `/assets/*` funciona igual.
- Tiene un límite de 20.000 archivos por sitio y de 25 MiB por archivo. Una landing usa unos 30 archivos.
- Con Cloudflare Pages **no hace falta S3**: las imágenes ya salen de su CDN gratis. No le propongas S3 a un usuario que quiere algo gratis.

Pasos para el usuario (dáselos así, en castellano simple; los nombres de los botones pueden variar un poco):

1. **Cuenta**: entrar a dash.cloudflare.com → *Sign up*, con mail y contraseña, y confirmar el mail. Si ofrece agregar un dominio, saltearlo.
2. **Proyecto**: menú izquierdo → **Workers & Pages** → **Create** (o *Create application*) → pestaña **Pages** → la opción de subir archivos (*Upload assets* o *Drag and drop your files*), **no** la de conectar Git. Escribir el nombre del proyecto, por ejemplo `filo-barberia`, que da la dirección `filo-barberia.pages.dev`, y tocar **Create project**.
3. **Subir**: arrastrar el zip. Si no lo acepta, descomprimirlo y arrastrar la carpeta (o la carpeta `web/dist`). Después tocar **Deploy site**.
4. **Abrir** la dirección que muestra y apretar Ctrl+F5. Si el nombre estaba tomado, Cloudflare le agrega algo al final.
5. **Actualizar** más adelante: entrar al proyecto → **Create deployment** (o *Create new deployment*) → arrastrar el zip nuevo.
6. **Dominio propio**: en el proyecto, pestaña **Custom domains**.

Si el usuario se traba en algún paso, pedile una captura de pantalla: la interfaz de Cloudflare cambia seguido.

## Netlify (gratis, con cupo)

- El plan gratis da 300 créditos por mes. Si se agotan **no cobra, pero pausa la página** hasta el mes siguiente. En el foro de Netlify de 2026 hay quejas de páginas pausadas por error aunque les quedaban créditos.
- Para subir: Netlify → el sitio → *Deploys* → arrastrar el zip → abrir con Ctrl+F5.
- Sigue siendo válido si el usuario ya lo usa. Si pregunta por algo "100 % gratis" o "que no se caiga", recomendá Cloudflare Pages.

## S3 + CloudFront (opcional, de pago por uso)

- No es gratis: pide tarjeta, y S3 ya no tiene una capa gratis fija para las cuentas nuevas. Para una landing cuesta centavos o nada (CloudFront tiene una parte gratis mensual), pero puede cobrar.
- Solo tiene sentido si el usuario lo pide expresamente o ya tiene infraestructura en AWS. Se activa con `activar-s3.ps1`; el detalle está en `react.md` §5.
- Si lo usa, recomendale crear una alerta de gasto en *Billing → Budgets* (por ejemplo de 1 dólar).

Los datos de precios y límites corresponden a 2026. Si el usuario pregunta por costos actuales, buscalos de nuevo antes de afirmar números.
