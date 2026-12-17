# Landing con scroll en capas — React

Landing de una sola página con escenas en capas, animaciones ambientales, galería, reserva por WhatsApp y botón ★ para apagar las animaciones, hecha con **React + Vite**.

## Lo que trae

- **Scroll suavizado** con la rueda del mouse: la página no salta a tirones de 100 px; se desliza con inercia.
- **Click en "Trabajos"** (y en el logo): la página se desliza sola, suave, hasta la galería. Si el usuario toca la rueda o la pantalla durante el viaje, el deslizamiento se cancela y manda el usuario.
- **HTML pre-armado** (prerender): el texto y la portada ya vienen escritos en el HTML, así que la primera imagen aparece enseguida aunque la página use React.
- **Imágenes configurables**: por defecto van dentro del zip junto con la página; opcionalmente, desde Amazon S3 / CloudFront.

En celulares el scroll sigue siendo el nativo del teléfono (ya es suave y no conviene tocarlo). Con el botón ★ apagado no hay suavizado ni deslizamiento: todo es inmediato.

## Comandos (desde esta carpeta)

| Qué | Comando |
|---|---|
| Ver la página mientras se edita | `npm run dev` |
| Compilar | `npm run build` |
| Compilar y armar el zip para publicar | `powershell -NoProfile -ExecutionPolicy Bypass -File armar-zip.ps1` |

El zip queda en la carpeta de arriba y se llama `<nombre>-sitio.zip` (el `name` de `package.json`).

## Publicar la página

### Cloudflare Pages (recomendado: 100 % gratis, sin tarjeta, tráfico sin límite)

1. **Cuenta**: dash.cloudflare.com → *Sign up* (mail y contraseña) y confirmar el mail. Si ofrece agregar un dominio, saltealo.
2. **Proyecto**: menú izquierdo → **Workers & Pages** → **Create** → pestaña **Pages** → la opción de subir archivos (*Upload assets* / *Drag and drop your files*), no la de Git. Poné un nombre (será `nombre.pages.dev`) → **Create project**.
3. **Subir**: arrastrá el zip (o, si no lo acepta, la carpeta `dist`) → **Deploy site**.
4. Abrí la dirección que te muestra y apretá Ctrl+F5.
5. **Actualizar**: en el proyecto → **Create deployment** → arrastrá el zip nuevo.
6. **Dominio propio**: pestaña **Custom domains** del proyecto.

### Netlify (gratis con cupo mensual: si se agota, pausa la página)

Netlify → el sitio → *Deploys* → arrastrar el zip → abrir con Ctrl+F5.

## Dónde se cambian las cosas

- **Textos, teléfono, Instagram, dirección, trabajos de la galería, opciones de reserva:** `src/content.js`
- **Estilos:** `src/styles.css`
- **Motor de scroll y animaciones:** `src/engine.js`
- **Imágenes:** `public/imagenes/landing/` (las miniaturas en `mini/`)

## Imágenes en S3 + CloudFront (opcional, de pago por uso)

No hace falta si publicás en Cloudflare Pages: ahí las fotos ya salen gratis de servidores en todo el mundo. S3 pide tarjeta y puede cobrar (para una landing, centavos). Si lo usás, creá una alerta de gasto en *Billing → Budgets*.

### Forma rápida (un solo comando)

1. **Cuenta de AWS** (aws.amazon.com). Pide tarjeta para abrirla.
2. **Clave de acceso**: en la consola de AWS → IAM → Usuarios → crear un usuario con permisos `AmazonS3FullAccess` y `CloudFrontFullAccess` → *Credenciales de seguridad* → *Crear clave de acceso* (tipo "CLI").
3. **Instalar y configurar AWS CLI** en tu terminal (si no está: `winget install --id Amazon.AWSCLI -e --scope machine`). `aws configure` te pide la clave, la clave secreta, la región (`us-east-1`) y el formato (`json`). Tus claves no se comparten con nadie:
   ```
   aws configure
   ```
4. **Activar todo**: crea el bucket privado, CloudFront delante, sube las fotos, espera a que CloudFront esté activo (5 a 15 minutos), comprueba que una foto responde, escribe `.env.production` y vuelve a armar el zip:
   ```
   powershell -NoProfile -ExecutionPolicy Bypass -File activar-s3.ps1 -Bucket mi-negocio-imagenes -Region us-east-1
   ```
   El nombre del bucket tiene que ser único en todo AWS: si ya existe, probá agregándole algo (`mi-negocio-imagenes-1`). Si algo se corta, se puede correr de nuevo: lo ya creado queda anotado en `aws-recursos.json` y no se duplica.
5. **Subir el zip nuevo a tu hosting.** Pesa mucho menos porque ya no lleva las fotos.

Para cambiar o agregar fotos después: copialas a `public/imagenes/landing/` y corré `subir-imagenes-s3.ps1` (abajo). Las visitas ven la foto nueva en hasta un día (es la caché).

### Paso a paso a mano

1. **Crear el bucket** en la consola de AWS (por ejemplo en `us-east-1`).
2. **Recomendado: ponerle CloudFront delante.** S3 solo, sin CloudFront, sirve desde un único lugar del mundo y suele ser *más lento* que un hosting con CDN para visitantes lejos de esa región. CloudFront lo reparte desde servidores cercanos a cada visitante.
3. **Configurar AWS CLI** (lo hacés vos, tus claves nunca se comparten): `aws configure`
4. **Subir las imágenes:**
   ```
   powershell -NoProfile -ExecutionPolicy Bypass -File subir-imagenes-s3.ps1 -Bucket NOMBRE-DEL-BUCKET -Region us-east-1
   ```
5. **Crear `.env.production`** en esta carpeta con la dirección (siempre terminada en `/`):
   ```
   VITE_IMG_BASE=https://TU-DISTRIBUCION.cloudfront.net/landing/
   ```
6. **Volver a armar el zip** con `armar-zip.ps1`. Al detectar que las imágenes están afuera, el zip sale sin la carpeta de imágenes (mucho más liviano) y la página agrega una conexión anticipada al servidor de imágenes.

Para volver a tener las fotos dentro del zip, borrá `.env.production` y armá el zip de nuevo.
