(() => {
  window.siteReady = true;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Fondo fijo: cuanto más se baja, más se difumina hasta un color liso ---------- */
  const root = document.documentElement;
  const front = document.querySelector(".front");
  const bar = document.querySelector(".bar");
  let ticking = false;
  const clamp01 = (n) => Math.min(Math.max(n, 0), 1);

  function onScroll() {
    const y = window.scrollY;
    const h = front ? front.offsetHeight : window.innerHeight;
    // El fondo llega al color liso tras bajar 1,3 pantallas
    root.style.setProperty("--bg", clamp01(y / (h * 1.3)).toFixed(3));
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

  /* ---------- Galería: cada foto se enfoca al entrar en pantalla ---------- */
  const shots = [...document.querySelectorAll(".shot")];

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );
    shots.forEach((s) => io.observe(s));
  } else {
    shots.forEach((s) => s.classList.add("is-visible"));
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
      if (thumb && previewImg.getAttribute("src") !== thumb.getAttribute("src")) {
        previewImg.src = thumb.getAttribute("src");
      }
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

  /* ---------- Lightbox ---------- */
  const box = document.querySelector(".lightbox");
  if (!box || typeof box.showModal !== "function") return; // sin <dialog>: la página sigue siendo usable

  const img = box.querySelector(".lightbox__img");
  const caption = box.querySelector(".lightbox__caption");
  const count = box.querySelector(".lightbox__count");
  let current = 0;
  let opener = null;

  const items = shots.map((shot) => {
    const i = shot.querySelector("img");
    const cap = shot.querySelector("figcaption");
    return { src: i.currentSrc || i.src, alt: i.alt, caption: cap ? cap.textContent : "" };
  });

  function show(index) {
    current = (index + items.length) % items.length;
    const item = items[current];
    img.classList.add("is-loading");
    img.onload = () => img.classList.remove("is-loading");
    img.src = item.src;
    img.alt = item.alt;
    caption.textContent = item.caption;
    count.textContent = `${current + 1} / ${items.length}`;
    new Image().src = items[(current + 1) % items.length].src; // precarga la siguiente
  }

  function open(index, trigger) {
    opener = trigger;
    show(index);
    box.showModal();
    document.body.style.overflow = "hidden";
  }

  box.addEventListener("close", () => {
    document.body.style.overflow = "";
    if (opener) opener.focus();
  });

  shots.forEach((shot, i) => {
    shot.querySelector(".shot__open").addEventListener("click", (e) => open(i, e.currentTarget));
  });

  box.querySelector(".lightbox__close").addEventListener("click", () => box.close());
  box.querySelector(".lightbox__prev").addEventListener("click", () => show(current - 1));
  box.querySelector(".lightbox__next").addEventListener("click", () => show(current + 1));

  // Clic fuera de la imagen cierra
  box.addEventListener("click", (e) => {
    if (e.target === box || e.target.classList.contains("lightbox__figure")) box.close();
  });

  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") show(current + 1);
    if (e.key === "ArrowLeft") show(current - 1);
  });

  // Deslizar en móvil
  let startX = null;
  box.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    startX = null;
  });
})();
