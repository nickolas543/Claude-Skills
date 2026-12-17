# Estudio Norte: prompts para las imágenes de la landing

La página va a ser una historia con scroll en capas (parallax 2.5D). Cada escena tiene un **fondo** y una o dos **capas recortadas** que se mueven a otra velocidad al hacer scroll. Eso da la sensación de profundidad.

El recorrido es: llegás de noche por la calle → entrás al estudio → ves cómo nace un diseño → la máquina en acción → los trabajos → reservás turno.

---

## Reglas para generar (leelas una vez)

1. **Formato:** todas las imágenes de escena en **16:9** y a la **máxima resolución** que te dé (4K si podés). La galería va en **4:5**.
2. **Consistencia:** generá todas las capas de una misma escena **en el mismo chat**. Para las capas recortadas, **adjuntá el fondo de esa escena** como referencia, así la luz coincide.
3. **Capas recortadas (las que dicen "RECORTE"):** pedile primero **fondo transparente**. Si no te devuelve transparencia real (a veces aparece un cuadriculado dibujado, que no sirve), regenerala con el **fondo de color plano** que indica cada prompt. Yo después quito ese color.
4. **Sin texto:** las imágenes no llevan letras. El nombre "Estudio Norte" y todos los textos los pongo yo en la página con tipografía.
5. **Guardado:** poné cada imagen en `imagenes/landing/` con el nombre de archivo indicado (el formato puede ser png, jpg o webp).

### Ancla de estilo (ya va incluida al principio de cada prompt)

> Fotografía cinematográfica nocturna en película de 35 mm, paleta de carbón profundo, rojo sangre de buey, latón envejecido y tono hueso, luz cálida de tungsteno en charcos de luz con sombras densas, grano sutil, atmósfera íntima y artesanal.

---

## Escena 1: Portada ("La calle")

En pantalla va el título gigante **ESTUDIO NORTE** en el centro, con las flores del primer plano tapándolo apenas por abajo.

### `s1-fondo` (fondo, opaco)
```
Fotografía cinematográfica nocturna en película de 35 mm, paleta de carbón profundo, rojo sangre de buey, latón envejecido y tono hueso, luz cálida de tungsteno en charcos de luz con sombras densas, grano sutil, atmósfera íntima y artesanal. Un callejón urbano estrecho después de la lluvia, adoquines mojados que reflejan la luz, al fondo en el centro la puerta de vidrio de un pequeño estudio de tatuajes iluminada desde adentro con luz cálida, un letrero de neón rojo apagado sin letras legibles. La mitad superior de la imagen es calma, oscura y con poco detalle (ahí va un título grande). Formato 16:9, sin texto, sin letras, sin logos, sin personas.
```

### `s1-flores` (RECORTE, primer plano)
Adjuntá `s1-fondo` como referencia.
```
Usando la imagen adjunta como referencia de luz y color: un arreglo de peonías y hojas oscuras de estilo tatuaje tradicional japonés pero fotografiado como flores reales, muy cerca de la cámara, anclado a las esquinas inferior izquierda e inferior derecha, saliendo por los bordes del cuadro, con la parte superior de las flores sin pasar del 35 % inferior de la imagen. El resto del cuadro (al menos el 70 %) totalmente vacío. Iluminación cálida lateral coherente con la referencia, sin contorno blanco brillante. Formato 16:9, fondo transparente PNG. Si no es posible la transparencia: fondo azul plano puro #0000FF sin sombras ni degradados. Sin texto.
```

---

## Transición 1 → 2: Cortinas

Al seguir bajando, se cierran unas cortinas de terciopelo y al abrirse ya estás adentro del estudio.

### `t1-cortinas` (RECORTE)
```
Fotografía cinematográfica en película de 35 mm, luz cálida de tungsteno, tono rojo sangre de buey. Dos cortinas de terciopelo rojo oscuro pesadas y simétricas, una ocupando el 25 % izquierdo y otra el 25 % derecho del cuadro, de arriba abajo, con pliegues profundos y brillo suave de terciopelo. El 50 % central completamente vacío. Formato 16:9, fondo transparente PNG. Si no es posible la transparencia: fondo verde plano puro #00FF00 sin sombras ni degradados. Sin texto.
```

---

## Escena 2: El estudio

Texto: *"Un espacio para vos"* + una línea sobre el estudio. El texto va a la izquierda.

### `s2-fondo` (fondo, opaco)
```
Fotografía cinematográfica nocturna en película de 35 mm, paleta de carbón profundo, rojo sangre de buey, latón envejecido y tono hueso, luz cálida de tungsteno en charcos de luz con sombras densas, grano sutil, atmósfera íntima y artesanal. Interior de un estudio de tatuajes boutique: paredes de color carbón con láminas de diseños de tatuaje enmarcadas (sin texto legible), plantas, estantes de madera con frascos de tinta, piso de madera oscura. La mitad izquierda de la imagen es calma y en penumbra, con poco detalle (ahí va texto). El punto de interés está en el tercio derecho. Formato 16:9, sin texto, sin personas.
```

### `s2-camilla` (RECORTE, plano medio)
Adjuntá `s2-fondo`.
```
Usando la imagen adjunta como referencia de cámara, escala y luz: una camilla de tatuaje de cuero negro gastado con detalles de latón, apoyada en el piso, ubicada en el tercio inferior derecho del cuadro y saliendo por el borde inferior y el derecho. La parte de arriba de la camilla no supera el 40 % inferior de la imagen. El resto del cuadro vacío. Sin contorno blanco brillante. Formato 16:9, fondo transparente PNG. Si no es posible la transparencia: fondo verde plano puro #00FF00 sin sombras. Sin texto.
```

### `s2-lampara` (RECORTE, primer plano)
Adjuntá `s2-fondo`.
```
Usando la imagen adjunta como referencia de luz: una lámpara articulada de latón envejecido, muy cerca de la cámara y ligeramente desenfocada, colgando desde la esquina superior izquierda y saliendo por el borde superior y el izquierdo, con su luz cálida encendida. Ocupa como máximo el 25 % del cuadro; el resto completamente vacío. Formato 16:9, fondo transparente PNG. Si no es posible la transparencia: fondo verde plano puro #00FF00 sin sombras. Sin texto.
```

---

## Escena 3: El diseño

Texto: *"Cada pieza empieza en papel"* + una línea sobre diseños personalizados. El texto va a la derecha.

### `s3-fondo` (fondo, opaco)
```
Fotografía cinematográfica en película de 35 mm, paleta de carbón profundo, rojo sangre de buey, latón envejecido y tono hueso, luz cálida de tungsteno con sombras densas, grano sutil, atmósfera íntima y artesanal. Vista cenital de una mesa de dibujo de madera oscura con bocetos de tatuajes a lápiz y tinta (una golondrina, una serpiente, flores), papel de calco, lápices y una goma. Los bocetos ocupan la mitad izquierda; la mitad derecha es madera lisa en penumbra, calma y con poco detalle (ahí va texto). Formato 16:9, sin texto ni letras escritas, sin personas.
```

### `s3-tintas` (RECORTE, primer plano)
Adjuntá `s3-fondo`.
```
Usando la imagen adjunta como referencia de luz y ángulo cenital: un grupo de frascos de tinta de tatuaje de vidrio y algunos pinceles, muy cerca de la cámara y algo desenfocados, anclados a la esquina inferior izquierda y saliendo por esos bordes. Ocupan como máximo el 25 % del cuadro; el resto completamente vacío. Etiquetas de los frascos lisas, sin texto. Formato 16:9, fondo transparente PNG. Si no es posible la transparencia: fondo verde plano puro #00FF00 sin sombras. Sin texto.
```

---

## Escena 4: La máquina

Texto: *"Precisión en cada línea"* + una línea sobre higiene y técnica. El texto va arriba a la izquierda.

### `s4-fondo` (fondo, opaco)
```
Fotografía cinematográfica en película de 35 mm, paleta de carbón profundo, rojo sangre de buey, latón envejecido y tono hueso, luz cálida de tungsteno, grano sutil. Fondo de estudio de tatuajes muy desenfocado con bokeh cálido de lámparas, superficie de trabajo cubierta con film protector y algunos vasitos de tinta en el tercio inferior. Toda la mitad superior oscura y calma (ahí va texto). Formato 16:9, sin texto, sin personas.
```

### `s4-maquina` (RECORTE, plano medio)
Adjuntá `s4-fondo`.
```
Usando la imagen adjunta como referencia de luz: una mano con guante de nitrilo negro sosteniendo una máquina de tatuar rotativa moderna de metal, en primer plano medio, entrando desde el borde derecho e inferior del cuadro, ubicada en el cuadrante inferior derecho. Reflejos cálidos en el metal. El resto del cuadro vacío. Sin contorno blanco brillante. Formato 16:9, fondo transparente PNG. Si no es posible la transparencia: fondo verde plano puro #00FF00 sin sombras. Sin texto.
```

---

## Escena 5: Galería de trabajos

**Importante:** acá lo ideal son **fotos reales de tatuajes hechos por el estudio**. Mostrar trabajos generados por IA como si fueran propios confunde a los clientes. Si tenés fotos reales, usá esas (6 fotos, idealmente verticales) y no generes nada de esta sección. Los prompts de abajo son solo para tener algo provisorio mientras armamos la página.

Nombres: `g1` a `g6`. Formato 4:5.
```
Fotografía de portafolio de un tatuaje recién terminado y cicatrizado sobre [ZONA: antebrazo / hombro / pantorrilla / costillas / espalda / mano], estilo [ESTILO: línea fina / tradicional americano / blackwork / realismo en negro y grises / japonés / ornamental], diseño de [MOTIVO]. Luz cálida suave de estudio, fondo oscuro desenfocado, piel natural con textura real, foco nítido en el tatuaje. Formato 4:5, sin texto, sin marcas de agua.
```
Ideas para variar los 6: golondrina en línea fina · serpiente con rosas tradicional · mandala blackwork · retrato realista en grises · koi japonés · ornamental en la mano.

---

## Escena 6: Final ("Reservá tu turno")

Texto: *"Tu próxima pieza empieza acá"* + botones **Reservar turno** y **WhatsApp / Instagram**. El texto va centrado.

### `s6-fondo` (fondo, opaco)
```
Fotografía cinematográfica en película de 35 mm, paleta de carbón profundo, rojo sangre de buey, latón envejecido y tono hueso, grano sutil. Vista desde adentro de un pequeño estudio de tatuajes hacia su puerta de vidrio abierta, afuera el callejón al amanecer con luz azul suave, adentro luz cálida de tungsteno. El centro de la imagen es calmo y con poco detalle (ahí va el texto y los botones). Formato 16:9, sin texto, sin personas.
```

### `s6-marco` (RECORTE, primer plano)
Adjuntá `s6-fondo`.
```
Usando la imagen adjunta como referencia de luz: el marco de una puerta de madera oscura muy cerca de la cámara, ocupando el 15 % izquierdo y el 15 % derecho del cuadro y una franja fina arriba, con una planta colgante en la esquina superior derecha. El centro completamente vacío. Formato 16:9, fondo transparente PNG. Si no es posible la transparencia: fondo magenta plano puro #FF00FF sin sombras. Sin texto.
```

---

## Checklist

| Archivo | Tipo | Listo |
|---|---|---|
| s1-fondo | fondo | ☐ |
| s1-flores | recorte | ☐ |
| t1-cortinas | recorte | ☐ |
| s2-fondo | fondo | ☐ |
| s2-camilla | recorte | ☐ |
| s2-lampara | recorte | ☐ |
| s3-fondo | fondo | ☐ |
| s3-tintas | recorte | ☐ |
| s4-fondo | fondo | ☐ |
| s4-maquina | recorte | ☐ |
| g1 … g6 | galería (mejor fotos reales) | ☐ |
| s6-fondo | fondo | ☐ |
| s6-marco | recorte | ☐ |
