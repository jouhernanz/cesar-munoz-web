(() => {
  window.siteReady = true;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Fondo fijo: cuanto más se baja, más se difumina hasta un color liso ---------- */
  const root = document.documentElement;
  const front = document.querySelector(".front");

  /* El borde de foco solo con teclado: al tocar o hacer clic (p. ej. abrir y
     cerrar una foto en el móvil) no aparece alrededor de los botones */
  addEventListener("pointerdown", () => root.classList.add("con-puntero"), true);
  addEventListener("keydown", (e) => {
    if (e.key === "Tab" || e.key.startsWith("Arrow")) root.classList.remove("con-puntero");
  }, true);
  const bar = document.querySelector(".bar");
  let ticking = false;
  const clamp01 = (n) => Math.min(Math.max(n, 0), 1);

  function onScroll() {
    const y = window.scrollY;
    const h = front ? front.offsetHeight : window.innerHeight;
    if (front && !reduceMotion) front.style.setProperty("--p", clamp01(y / (h * 0.7)).toFixed(3));
    if (bar) bar.classList.toggle("is-shown", y > h * 0.85);
    ticking = false;
  }

  /* ---------- Menú: "Contacta" se despliega ---------- */
  document.querySelectorAll(".menu__row[aria-controls]").forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      panel.classList.toggle("is-open", open);
    });
  });

  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  /* ---------- Galería: carrusel 3D en anillo ----------
     Gira solo; se puede arrastrar, usar las flechas o el teclado.
     Al soltar se detiene en la foto más cercana. Tocar la de delante la amplía. */
  const gallery = document.querySelector(".gallery");
  const ring = gallery.querySelector(".ring");
  const shots = [...gallery.querySelectorAll(".shot")];
  const capText = gallery.querySelector(".gallery__text");
  const capCount = gallery.querySelector(".gallery__count");
  const n = shots.length;
  const step = 360 / n;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  let angle = 0;          // giro actual del anillo, en grados
  let target = null;      // giro al que se dirige (al pulsar flechas o soltar)
  let velocity = 0;       // inercia tras arrastrar
  let paused = false;     // ratón encima o lightbox abierto
  let inView = false;
  let dragging = false;
  let frontIdx = -1;
  const speed = 9;        // grados por segundo en reposo
  const lightboxOpen = () => document.querySelector(".lightbox")?.open;

  function layout() {
    // offsetWidth es el ancho real de la foto. getBoundingClientRect mide el
    // anillo ya girado en 3D y da otro número: en el iPhone, cada vez que la
    // barra del navegador cambia de tamaño (resize) el radio encogía un poco
    // más hasta que las fotos acababan amontonadas.
    const card = ring.offsetWidth || 200;
    // Radio para que las fotos queden casi tocándose, con un pequeño hueco
    const radius = (card * 1.12) / (2 * Math.tan(Math.PI / n));
    gallery.style.setProperty("--step", `${step}deg`);
    gallery.style.setProperty("--radius", `${radius}px`);
    ring.dataset.radius = radius;
    shots.forEach((s, i) => s.style.setProperty("--i", i));
  }

  function render() {
    const radius = Number(ring.dataset.radius);
    ring.style.transform = `translateZ(${-radius}px) rotateY(${-angle}deg)`;
    let best = 0;
    let bestCos = -2;
    shots.forEach((s, i) => {
      const rel = ((i * step - angle) * Math.PI) / 180;
      const c = Math.cos(rel); // 1 de frente, -1 detrás
      if (c > bestCos) { bestCos = c; best = i; }
      // Solo la de delante queda nítida: las de los lados se difuminan
      // y se apagan cuanto más se alejan, y las de atrás casi desaparecen
      const away = 1 - c; // 0 de frente, 2 detrás
      const light = 0.3 + 0.7 * Math.max(0, c);
      const blur = Math.min(away * 9, 10);
      s.style.filter = `brightness(${light.toFixed(3)}) blur(${blur.toFixed(2)}px)`;
      s.style.opacity = (0.15 + 0.85 * Math.max(0, c) ** 1.5).toFixed(3);
    });
    if (best !== frontIdx) {
      if (frontIdx >= 0) shots[frontIdx].classList.remove("is-front");
      frontIdx = best;
      shots[frontIdx].classList.add("is-front");
      capText.textContent = shots[frontIdx].querySelector("figcaption").textContent;
      capCount.textContent = `${frontIdx + 1} / ${n}`;
      shots.forEach((s, i) => {
        const btn = s.querySelector(".shot__open");
        btn.tabIndex = i === frontIdx ? 0 : -1; // con teclado solo se enfoca la de delante
      });
    }
  }

  const nearest = (a) => Math.round(a / step) * step;

  let last = performance.now();
  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!dragging) {
      if (target !== null) {
        angle += (target - angle) * Math.min(1, dt * 7);
        if (Math.abs(target - angle) < 0.05) { angle = target; target = null; }
      } else if (Math.abs(velocity) > 0.5) {
        angle += velocity * dt;
        velocity *= Math.pow(0.04, dt); // frena poco a poco
        if (Math.abs(velocity) <= 0.5) { velocity = 0; target = nearest(angle); }
      } else if (!paused && !reduce.matches && !lightboxOpen()) {
        angle += speed * dt;
      }
    }
    render();
    if (inView) requestAnimationFrame(tick);
  }

  function start() {
    last = performance.now();
    requestAnimationFrame(tick);
  }

  function goTo(steps) {
    velocity = 0;
    target = nearest(target ?? angle) + steps * step;
  }

  gallery.querySelectorAll(".gallery__nav").forEach((b) =>
    b.addEventListener("click", () => goTo(Number(b.dataset.step)))
  );

  gallery.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { goTo(1); e.preventDefault(); }
    if (e.key === "ArrowLeft") { goTo(-1); e.preventDefault(); }
  });

  // Pausa mientras el ratón está encima (no en táctil)
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    gallery.addEventListener("pointerenter", () => (paused = true));
    gallery.addEventListener("pointerleave", () => (paused = false));
  }

  // Arrastrar para girar
  const stage = gallery.querySelector(".ring__stage");
  let dragX0 = 0;
  let startAngle = 0;
  let moved = 0;
  let downShot = null; // foto donde empezó la pulsación
  let dragLastX = 0;
  let dragLastT = 0;
  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    dragging = true;
    moved = 0;
    downShot = e.target.closest(".shot");
    dragX0 = dragLastX = e.clientX;
    startAngle = angle;
    dragLastT = performance.now();
    velocity = 0;
    target = null;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragX0;
    moved = Math.max(moved, Math.abs(dx));
    if (moved > 6) gallery.classList.add("is-dragging");
    const card = ring.getBoundingClientRect().width;
    angle = startAngle - (dx / card) * step * 1.1;
    const now = performance.now();
    const dtm = Math.max(now - dragLastT, 1);
    velocity = (-(e.clientX - dragLastX) / card) * step * 1.1 * (1000 / dtm);
    dragLastX = e.clientX;
    dragLastT = now;
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    gallery.classList.remove("is-dragging");
    velocity = Math.max(-400, Math.min(400, velocity));
    if (Math.abs(velocity) < 20) { velocity = 0; target = nearest(angle); }
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  // Un arrastre no cuenta como clic. Un clic en cualquier foto la amplía
  // (y, si era una lateral, el carrusel la trae al frente por detrás)
  stage.addEventListener("click", (e) => {
    if (moved > 6) {
      e.stopPropagation();
      e.preventDefault();
      return;
    }
    // Con el puntero capturado, el clic llega al escenario y no a la foto:
    // se lo pasamos al botón de la foto donde empezó la pulsación
    if (!e.target.closest(".shot__open") && downShot) {
      e.stopPropagation();
      const target = downShot;
      downShot = null;
      target.querySelector(".shot__open").click();
      return;
    }
    const shot = e.target.closest(".shot");
    if (shot && !shot.classList.contains("is-front")) {
      const i = shots.indexOf(shot);
      let d = Math.round(((i * step - angle) % 360 + 540) % 360 - 180) / step;
      goTo(Math.round(d));
    }
  }, true);

  layout();
  render();
  window.addEventListener("resize", () => { layout(); render(); });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) gallery.classList.add("is-visible");
      const was = inView;
      inView = entry.isIntersecting;
      if (inView && !was) start();
    }, { rootMargin: "0px 0px -10% 0px" }).observe(gallery);
  } else {
    gallery.classList.add("is-visible");
    inView = true;
    start();
  }

  /* ---------- Entrevistas y prensa: foto flotante que sigue al cursor ----------
     Versión sin dependencias del componente EditorialHoverList (framer-motion):
     muelle con rigidez 250 y amortiguación 25, como su useSpring. */
  const press = document.querySelector(".press");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (press && finePointer) {
    const preview = press.querySelector(".press__preview");
    const previewImg = preview.querySelector("img");
    const STIFFNESS = 250, DAMPING = 25;
    let tx = 0, ty = 0, x = 0, y = 0, vx = 0, vy = 0;
    let running = false, last = 0, visible = false;

    const place = () => { preview.style.transform = `translate3d(${x}px, ${y}px, 0)`; };

    function step(now) {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      vx += (-STIFFNESS * (x - tx) - DAMPING * vx) * dt;
      vy += (-STIFFNESS * (y - ty) - DAMPING * vy) * dt;
      x += vx * dt;
      y += vy * dt;
      place();
      if (Math.abs(x - tx) + Math.abs(y - ty) + Math.abs(vx) + Math.abs(vy) > 0.2) {
        requestAnimationFrame(step);
      } else {
        x = tx; y = ty; place();
        running = false;
      }
    }

    function moveTo(nx, ny) {
      tx = nx; ty = ny;
      if (!visible || reduceMotion) { x = tx; y = ty; vx = vy = 0; place(); return; }
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); }
    }

    function show(item) {
      const thumb = item.querySelector(".press__thumb");
      if (!thumb) { hide(); return; } // enlace sin foto: no se enseña la vista previa
      if (thumb && previewImg.getAttribute("src") !== thumb.getAttribute("src")) {
        previewImg.src = thumb.getAttribute("src");
      }
      // mismo encuadre que la miniatura (p. ej. desde arriba, para no cortar el pelo)
      if (thumb) previewImg.style.objectPosition = thumb.style.getPropertyValue("--pos").trim();
      // las miniaturas de vídeo horizontales se enseñan apaisadas, sin recortar
      const wide = thumb && Number(thumb.getAttribute("width")) > Number(thumb.getAttribute("height"));
      preview.classList.toggle("is-wide", !!wide);
      preview.classList.add("is-visible");
      visible = true;
    }

    function hide() {
      preview.classList.remove("is-visible");
      visible = false;
    }

    press.addEventListener("pointermove", (e) => moveTo(e.clientX + 24, e.clientY - 120));

    press.querySelectorAll(".press__item").forEach((item) => {
      item.addEventListener("pointerenter", (e) => { moveTo(e.clientX + 24, e.clientY - 120); show(item); });
      item.addEventListener("pointerleave", hide);
      // Con teclado: la foto aparece junto al enlace enfocado
      item.addEventListener("focus", () => {
        const r = item.getBoundingClientRect();
        hide();
        moveTo(Math.min(r.right - 300, window.innerWidth - 300), r.top - 120);
        show(item);
      });
      item.addEventListener("blur", hide);
    });

    window.addEventListener("scroll", () => { if (visible && !press.matches(":hover")) hide(); }, { passive: true });
  }

  /* ---------- Reproductor de vídeo (videobook) ---------- */
  const vbox = document.querySelector(".videobox");
  if (vbox && typeof vbox.showModal === "function") {
    const video = vbox.querySelector("video");
    let vOpener = null;
    document.querySelectorAll("a[data-video]").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        vOpener = link;
        video.poster = link.dataset.poster || "";
        video.src = link.getAttribute("href");
        vbox.showModal();
        document.body.style.overflow = "hidden";
        video.play().catch(() => {}); // si el navegador no deja empezar solo, queda el botón de play
      });
    });
    vbox.querySelector(".videobox__close").addEventListener("click", () => vbox.close());
    vbox.addEventListener("click", (e) => { if (e.target === vbox) vbox.close(); }); // clic fuera
    vbox.addEventListener("close", () => {
      video.pause();
      video.removeAttribute("src"); // deja de descargar
      video.load();
      document.body.style.overflow = "";
      if (vOpener) vOpener.focus();
    });
  }

  /* ---------- Lightbox ---------- */
  const box = document.querySelector(".lightbox");
  if (!box || typeof box.showModal !== "function") return; // sin <dialog>: la página sigue siendo usable

  const img = box.querySelector(".lightbox__img");
  const vid = box.querySelector(".lightbox__video");
  const caption = box.querySelector(".lightbox__caption");
  const count = box.querySelector(".lightbox__count");
  let current = 0;
  let opener = null;

  // La galería; los álbumes de los programas (vídeo y fotos) usan el mismo visor
  const gallery_items = shots.map((shot) => {
    const i = shot.querySelector("img");
    const cap = shot.querySelector("figcaption");
    return { src: i.currentSrc || i.src, alt: i.alt, caption: cap ? cap.textContent : "" };
  });
  let items = gallery_items;

  function stopVideo() {
    vid.pause();
    vid.removeAttribute("src");
    vid.load();
  }

  function showItem(index) {
    current = (index + items.length) % items.length;
    const item = items[current];
    if (item.video) {
      img.hidden = true;
      vid.hidden = false;
      vid.poster = item.poster || "";
      vid.src = item.video;
      vid.play().catch(() => {}); // si el navegador no deja empezar solo, queda el botón de play
    } else {
      if (!vid.hidden) { stopVideo(); vid.hidden = true; }
      img.hidden = false;
      img.classList.add("is-loading");
      img.onload = () => img.classList.remove("is-loading");
      img.src = item.src;
      img.alt = item.alt;
    }
    caption.textContent = item.caption;
    count.textContent = `${current + 1} / ${items.length}`;
    const next = items[(current + 1) % items.length];
    if (next.src) new Image().src = next.src; // precarga la siguiente
  }

  function openBox(list, index, trigger) {
    items = list;
    opener = trigger;
    showItem(index);
    box.showModal();
    document.body.style.overflow = "hidden";
  }

  box.addEventListener("close", () => {
    if (!vid.hidden) { stopVideo(); vid.hidden = true; }
    document.body.style.overflow = "";
    if (opener) opener.focus();
  });

  shots.forEach((shot, i) => {
    shot.querySelector(".shot__open").addEventListener("click", (e) => openBox(gallery_items, i, e.currentTarget));
  });

  // Botones de prensa con álbum (El tiempo justo, Fiesta)
  document.querySelectorAll("a[data-album]").forEach((link) => {
    const data = document.getElementById(link.dataset.album);
    if (!data) return;
    const list = JSON.parse(data.textContent);
    link.addEventListener("click", (e) => {
      e.preventDefault();
      openBox(list, 0, link);
    });
  });

  box.querySelector(".lightbox__close").addEventListener("click", () => box.close());
  box.querySelector(".lightbox__prev").addEventListener("click", () => showItem(current - 1));
  box.querySelector(".lightbox__next").addEventListener("click", () => showItem(current + 1));

  // Clic fuera de la imagen cierra
  box.addEventListener("click", (e) => {
    if (e.target === box || e.target.classList.contains("lightbox__figure")) box.close();
  });

  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") showItem(current + 1);
    if (e.key === "ArrowLeft") showItem(current - 1);
  });

  // Deslizar en móvil
  let startX = null;
  box.addEventListener("touchstart", (e) => {
    startX = e.target === vid ? null : e.touches[0].clientX; // en el vídeo, el dedo es para sus controles
  }, { passive: true });
  box.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) showItem(current + (dx < 0 ? 1 : -1));
    startX = null;
  });
})();
