(() => {
  const clamp01 = (n) => Math.min(Math.max(n, 0), 1);
  const range = (p, a, b) => clamp01((p - a) / (b - a));

  /* ---------- Escena: el nombre se abre y la figura gira con el scroll ---------- */
  const stage = document.querySelector(".stage");
  const canvas = stage.querySelector(".stage__figure");
  const ctx = canvas.getContext("2d");
  const total = Number(stage.dataset.frames);
  const path = stage.dataset.path;

  // Precarga de fotogramas; se dibuja el primero en cuanto llega
  const frames = Array.from({ length: total }, (_, i) => {
    const img = new Image();
    img.decoding = "async";
    img.src = `${path}${String(i).padStart(3, "0")}.png`;
    if (i === 0) img.onload = () => draw(true);
    return img;
  });

  let current = -1;

  function sizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    current = -1;
  }

  function paint(i) {
    // Si el fotograma aún no ha llegado, usa el más cercano ya cargado
    let img = frames[i];
    for (let d = 1; !(img && img.complete && img.naturalWidth) && d < total; d++) {
      img = frames[(i - d + total) % total];
    }
    if (!img || !img.naturalWidth) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  }

  function progress() {
    const top = stage.offsetTop;
    const len = stage.offsetHeight - window.innerHeight;
    return clamp01((window.scrollY - top) / len);
  }

  function draw(force) {
    const p = progress();
    // 0–25 %: el nombre se abre. 12–88 %: vuelta completa. 30–45 %: titulares.
    stage.style.setProperty("--split", range(p, 0, 0.25).toFixed(3));
    stage.style.setProperty("--labels", range(p, 0.3, 0.45).toFixed(3));
    const i = Math.round(range(p, 0.12, 0.88) * (total - 1));
    if (force || i !== current) { current = i; paint(i); }
  }

  /* ---------- Acreditación: se endereza al entrar en pantalla ---------- */
  const pase = document.querySelector(".pase");
  function tilt() {
    const r = pase.getBoundingClientRect();
    const t = range(window.innerHeight - r.top, 0, window.innerHeight * 0.8);
    pase.style.setProperty("--tilt", t.toFixed(3));
  }

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { draw(); tilt(); ticking = false; });
  }, { passive: true });

  window.addEventListener("resize", () => { sizeCanvas(); draw(true); });

  sizeCanvas();
  draw(true);
  tilt();
})();
