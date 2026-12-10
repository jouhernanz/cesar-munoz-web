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
   - `portada.jpg`: portada (ordenador y móvil), vertical 2:3, con
     fondo gris liso de estudio. En ordenador va abajo a la izquierda, más pequeña
     (unos 2/3 de alto), y se funde con el fondo por todos los lados; el nombre va en el hueco libre de la derecha.
     (`portada-ancha.jpg` y `portada-movil.jpg` son las portadas antiguas,
     ya sin usar.)
   - `galeria-01.jpg` … `galeria-23.jpg`: galería (23 fotos). En el carrusel todas se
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
   (y añade `target="_blank" rel="noopener"`), el título, el año de publicación
   y la foto. Para un vídeo de YouTube la foto es su miniatura:
   `https://i.ytimg.com/vi/ID/maxresdefault.jpg` (width 1280, height 720), o
   `oar2.jpg` para un Short vertical (1080 × 1920). En ordenador la foto sigue al cursor; en
   móvil aparece debajo de cada enlace. Es una versión sin dependencias del
   componente EditorialHoverList (no hace falta React ni framer-motion).
   **Vídeos propios** (como VIDEOBOOK 2024): el archivo va en `assets/video/` y
   el enlace lleva `data-video` y `data-poster` (la miniatura); se abre en un
   reproductor dentro de la página. Sube vídeos en MP4 (H.264), mejor de menos
   de 50 MB.

Para añadir o quitar fotos, copia o borra un bloque `<figure class="shot …">`:
el anillo se recalcula solo para cualquier número de fotos.

## Efectos

- Portada: la foto de César abajo a la izquierda, fundida con el fondo por todos
  los lados, y su nombre en el hueco de la derecha
  (en móvil, la foto arriba y el nombre debajo, centrado).
  La foto está fija: al bajar se queda detrás de toda la página, difuminada
  y más oscura, como fondo.
- Tipografías: el nombre es un logotipo en imagen: CÉSAR sobre MUÑOZ,
  en serif de alto contraste con remates afilados (la cola de la M baja por
  debajo de la línea). Se recortó del fondo crema de la imagen original y se
  pasó a verde salvia claro (`#86ab8f`, `--hoja`). Está en `assets/img/logo-cesar-munoz.png` (y `@2x`), con
  fondo transparente, y llena el hueco libre de la derecha de la portada.
  Archivo Expanded (ancha, de palo seco) para todo el texto de la web:
  menú, botones, textos, títulos y pie.
  "Ver galería" va sin borde: solo las palabras y la flecha.
- Paleta 60-30-10 (`:root` en `css/styles.css`), sacada de la foto de portada:
  60 % negro (`#000`; detrás de la foto, una luz gris del color de su
  fondo para que no se note el borde), 30 % verde salvia (su traje:
  barra, pie, botones de la galería y texto secundario) y 10 % azafrán
  (`#ffb21e`), el único color vivo: botón "Ver galería", títulos pequeños,
  contador, enlaces al pasar el ratón y el punto "en directo". El texto es el
  blanco de su camiseta.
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

- Programas de televisión en prensa (El tiempo justo, Así es la vida, Fiesta):
  solo el nombre del programa va en verde: `<span class="press__show">`.
  El tiempo justo (vídeo y fotos) y Fiesta (solo fotos) abren un álbum:
  `data-album` apunta a un `<script type="application/json" id="album-…">` al
  final de `index.html`; las fotos están en `assets/img/el-tiempo-justo/` y
  `assets/img/fiesta/` (01.jpg, 02.jpg…).
- Galería: un clic en cualquier foto la amplía.
- Encuadre de cada miniatura de prensa en el móvil: `style="--pos: X% Y%"`
  en la imagen. Cabaret usa además un recorte solo de la cara en el móvil
  (`<picture>` con `cabaret-cara.jpg`).
- `biografia.html`: entradilla y créditos (programa, papel, cadena) y formación.
- Pie: aviso de privacidad (sin cookies, sin analítica, sin datos guardados).
- «Secretos de la tele Lo que nadie te cuenta»: `assets/video/secretos-de-la-tele.mp4`,
  foto del botón `assets/img/secretos-de-la-tele-boton.jpg` y fotograma del vídeo
  `assets/img/secretos-de-la-tele.jpg`.
