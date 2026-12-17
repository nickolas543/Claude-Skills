# Cómo escribir `prompts-imagenes.md`

El documento lo va a usar el usuario en Gemini (Nano Banana) u otro generador, copiando y pegando prompt por prompt. Tiene que poder seguirlo sin preguntarte nada. Hay un ejemplo completo en `ejemplo-prompts.md`: copiá su estructura y su nivel de detalle.

## Estructura del recorrido (la misma que espera la plantilla)

| Archivo | Escena | Qué es | Dónde va el texto |
|---|---|---|---|
| `s1-fondo` | 1. Portada | El exterior o la llegada al negocio. Arriba al centro tiene que haber zona calma, porque ahí va el nombre gigante. | Centro |
| `s1-flores` | 1. Portada | RECORTE de primer plano anclado a las dos esquinas de abajo (plantas, flores u objetos del rubro), sin pasar del 35 % inferior. | |
| `t1-cortinas` | Transición | RECORTE: dos paños verticales de borde a borde (25 % izquierdo y 25 % derecho, centro vacío). Pueden ser cortinas, puertas corredizas o persianas, lo que encaje con el rubro. | Frase de bienvenida |
| `s2-fondo` | 2. El lugar | El interior. Mitad izquierda calma; el interés en el tercio derecho. | Abajo a la izquierda |
| `s2-camilla` | 2. El lugar | RECORTE de plano medio: el mueble principal (silla, sillón, mesa, barra), anclado abajo a la derecha. | |
| `s2-lampara` | 2. El lugar | RECORTE de primer plano: algo colgante o cercano que entra por arriba a la izquierda, como máximo el 25 % del cuadro. | |
| `s3-fondo` | 3. El proceso o diseño | Vista cenital o detalle del oficio. Mitad derecha calma. | Derecha |
| `s3-tintas` | 3. El proceso o diseño | RECORTE de primer plano: herramientas o insumos en la esquina inferior izquierda, como máximo el 25 %. | |
| `s4-fondo` | 4. La técnica | Fondo desenfocado con bokeh. Mitad superior calma. | Arriba a la izquierda |
| `s4-maquina` | 4. La técnica | RECORTE: la herramienta en acción (una mano con guante, unas tijeras, un cuchillo), entrando desde abajo a la derecha. | |
| `g1` … `g6` | Galería | Trabajos o productos en formato 4:5. **Mejor fotos reales.** | |
| `s6a-fondo` | 5. Agenda | Un escritorio o mostrador. Mitad derecha calma. | Derecha |
| `s6a-libreta` | 5. Agenda | RECORTE: la agenda, la libreta o el teléfono, abajo a la izquierda. | |
| `s6-fondo` | 6. Final | Desde adentro hacia la puerta abierta, con otra luz (amanecer). Centro calmo. | Centro, con botones |
| `s6-marco` | 6. Final | RECORTE: el marco de la puerta muy cerca, en los bordes, con el centro vacío. | |

Los nombres de archivo son los de la plantilla. Mantenelos aunque el objeto sea otro (por ejemplo, `s2-camilla` puede ser un sillón de barbero): así no hay que tocar el código. Si querés nombres más claros, cambialos también en `index.html` al armar la página.

## Antes de los prompts: la idea en tres líneas

Arriba del documento contá el recorrido como una historia: "llegás de noche por la calle → entrás → ves cómo se hace → la herramienta en acción → los trabajos → reservás". Adaptala al rubro (una panadería puede ir del amanecer en la vereda → el horno → el amasado → la vitrina → los pedidos). Después escribí un **ancla de estilo**: una frase de fotografía cinematográfica con paleta, luz, grano y atmósfera. Va **al principio de cada prompt de fondo**. Es lo que hace que las 20 imágenes parezcan de la misma película.

Ejemplo de ancla (estudio de tatuajes):
> Fotografía cinematográfica nocturna en película de 35 mm, paleta de carbón profundo, rojo sangre de buey, latón envejecido y tono hueso, luz cálida de tungsteno en charcos de luz con sombras densas, grano sutil, atmósfera íntima y artesanal.

La paleta del ancla después es la paleta de la página: anotala, porque la vas a usar en las variables CSS.

## Reglas para el usuario (van en el documento)

1. Las escenas van en **16:9** y en la máxima resolución posible. La galería va en **4:5**.
2. Las capas de una misma escena se generan **en el mismo chat**, adjuntando el fondo como referencia, para que la luz coincida.
3. Los RECORTES primero se piden con **fondo transparente**. Si sale un cuadriculado dibujado (no es transparencia real), hay que regenerarlo con el **fondo de color plano** que indica el prompt. Ese color lo saca el script.
4. **Sin texto** en ninguna imagen.
5. Guardar todo en `imagenes/landing/` con el nombre indicado (png, jpg o webp).

## Cómo escribir cada prompt

**Fondo**: ancla de estilo + qué se ve + **dónde está la zona calma** ("La mitad izquierda es calma y en penumbra, con poco detalle (ahí va texto)") + dónde está el punto de interés + "Formato 16:9, sin texto, sin letras, sin logos, sin personas".

**Recorte**: "Usando la imagen adjunta como referencia de luz y color:" + el objeto + **a qué borde está anclado y por dónde sale del cuadro** + **cuánto ocupa como máximo** ("como máximo el 25 % del cuadro; el resto completamente vacío") + "sin contorno blanco brillante" + "Formato 16:9, fondo transparente PNG. Si no es posible la transparencia: fondo verde plano puro #00FF00 sin sombras ni degradados. Sin texto."

- El color de reemplazo tiene que contrastar con el objeto: verde `#00FF00` por defecto, azul `#0000FF` si el objeto es verde (plantas), magenta `#FF00FF` si tiene verdes y azules. Son los tres que reconoce `optimizar-imagenes.ps1`.
- Que el recorte salga por los bordes del cuadro es lo que lo hace creíble como primer plano, y lo que permite moverlo sin que se vea "cortado".
- Los límites de tamaño ("sin pasar del 35 % inferior") existen para que el recorte no tape el texto.

**Galería**: un prompt con huecos `[ZONA]`, `[ESTILO]`, `[MOTIVO]` y 6 ideas para variarlos. Arriba, el aviso de que lo ideal son fotos reales, porque mostrar imágenes generadas como trabajos propios confunde a los clientes.

## Cierre del documento

Una tabla checklist con cada archivo, su tipo (fondo, recorte o galería) y una casilla ☐. El usuario la va marcando, y en la fase 2 la usás para ver qué falta.
