# César Muñoz: web personal

Web estática en HTML, CSS y JavaScript sin frameworks. Lista para GitHub Pages.

## Estructura

```
index.html        contenido: portada, bio, galería, pie
css/styles.css    estilos (paleta y tipografías arriba, en :root)
js/main.js        desenfoques al hacer scroll, aparición de fotos y lightbox
assets/img/       imágenes de prueba para sustituir
```

## Qué cambiar para el cliente

1. **Fotos**: sustituye los archivos de `assets/img/` por las fotos reales
   **con el mismo nombre**. Cada imagen de prueba lleva escrito su nombre y tamaño.
   - `portada.jpg`: foto de portada vertical, con César centrado y fondo
     oscuro liso. Sirve para ordenador y móvil.
   - `portada-recorte.png`: **la misma foto, del mismo tamaño, sin fondo**
     (PNG transparente). Va encima del nombre gigante para que el nombre quede
     detrás de él. Si cambias la portada, hay que rehacer también el recorte
     (por ejemplo, en iPhone: mantener pulsado sobre la persona en Fotos →
     Copiar, o con remove.bg).
   - `retrato-*.jpg` y `fotograma-*.jpg`: galería. En el carrusel todas se
     recortan a vertical 4:5 (centradas); en el lightbox se ven enteras.
   Tamaño recomendado: lado largo de 1600 a 2400 px, JPG calidad 75–80.
2. **Textos** en `index.html`:
   - la bio (marcada como texto provisional)
   - `alt` y `figcaption` de cada foto
   - la línea de representación del pie
3. **Menú** (diminuto, arriba en la portada; barra y pie): Instagram
   (`instagram.com/zesarm`), X (`x.com/zesarm`), Contacta (abre el correo
   `zesarm@sptalents.com`, el de colaboraciones de su perfil) y Galería.
   Confirma con el cliente qué correo quiere mostrar.

4. **Entrevistas y prensa** (sección `#prensa`, al final de la galería): cada
   entrevista es un `<li>` en `index.html`. Cambia el `href` por el enlace real
   (y añade `target="_blank" rel="noopener"`), el título, el medio, el año y la
   foto `assets/img/prensa-XX.jpg`. En ordenador la foto sigue al cursor; en
   móvil aparece debajo de cada enlace. Es una versión sin dependencias del
   componente EditorialHoverList (no hace falta React ni framer-motion).

Para añadir o quitar fotos, copia o borra un bloque `<figure class="shot …">`:
el anillo se recalcula solo para cualquier número de fotos.

## Efectos

- Portada en tres capas: la foto, el nombre gigante (Anton, estirado en alto)
  y César recortado encima, así el nombre queda detrás de él. La foto se funde
  con el negro por los lados y por abajo. Al bajar, todo se difumina.
- Paleta negra (`:root` en `css/styles.css`): negro, grafito, blanco cálido,
  gris cálido, bronce para los enlaces al pasar el ratón y rojo para el punto
  "en directo".
- Al llegar a la galería aparece una barra translúcida que difumina lo de debajo.
- La galería es un carrusel 3D en anillo que gira solo (se para con el ratón
  encima). Se puede arrastrar, usar las flechas o el teclado; al tocar una foto
  lateral viene al frente y la de delante se amplía. Las fotos tienen las
  esquinas curvas; solo la de delante está nítida y las de los lados se
  difuminan y oscurecen cuanto más lejos están. La velocidad es `speed` en `js/main.js`; el tamaño, `--card` en
  `css/styles.css`.
- Con el lightbox abierto, la página queda difuminada detrás.
- Si el visitante tiene activado "reducir movimiento", todo esto se desactiva.

## Publicar en GitHub Pages

1. Sube el contenido de esta carpeta a un repositorio.
2. En el repositorio: **Settings → Pages → Branch: main / (root) → Save**.
3. La web queda en `https://<usuario>.github.io/<repositorio>/`.

## Verlo en local

Abre `index.html` con doble clic. Las tipografías se cargan de Google Fonts, así
que hace falta conexión para verlas. Para servirla como en GitHub Pages:

```
npx serve .
```
