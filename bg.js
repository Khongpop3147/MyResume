/* ── bg.js — Pure Canvas 2D particle network + mouse connection ── */
(function () {

  const canvas = document.getElementById('bg-canvas');
  const ctx    = canvas.getContext('2d');

  // ── Config ──────────────────────────────────────────────────────
  const ACCENT       = 'rgba(200, 241, 53,';
  const DIM          = 'rgba(255, 255, 255,';
  const COUNT        = window.innerWidth < 768 ? 55 : 110;
  const CONNECT_D    = window.innerWidth < 768 ? 130 : 170;
  const MOUSE_REACH  = window.innerWidth < 768 ? 150 : 200; // how far mouse connects
  const SPEED        = 0.32;

  let W = canvas.width  = window.innerWidth;
  let H = canvas.height = window.innerHeight;

  // ── Particles ───────────────────────────────────────────────────
  const particles = Array.from({ length: COUNT }, () => ({
    x:  Math.random() * W,
    y:  Math.random() * H,
    z:  Math.random(),
    vx: (Math.random() - 0.5) * SPEED,
    vy: (Math.random() - 0.5) * SPEED,
    r:  Math.random() * 1.5 + 0.8,
  }));

  // ── Mouse ────────────────────────────────────────────────────────
  let mx = -9999, my = -9999; // start off-screen so no lines on load
  let mouseActive = false;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    mouseActive = true;
  });
  document.addEventListener('mouseleave', () => { mouseActive = false; });

  // Touch support
  document.addEventListener('touchstart', e => {
    mx = e.touches[0].clientX;
    my = e.touches[0].clientY;
    mouseActive = true;
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    mx = e.touches[0].clientX;
    my = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener('touchend', () => { mouseActive = false; });

  // ── Scroll ───────────────────────────────────────────────────────
  let scrollY = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

  // ── Resize ───────────────────────────────────────────────────────
  window.addEventListener('resize', () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  });

  // ── Helpers ──────────────────────────────────────────────────────
  function drawLine(x1, y1, x2, y2, alpha, thick, useAccent) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = useAccent
      ? `${ACCENT}${alpha.toFixed(3)})`
      : `${DIM}${alpha.toFixed(3)})`;
    ctx.lineWidth = thick;
    ctx.stroke();
  }

  function drawDot(x, y, r, alpha) {
    // Outer glow
    const grd = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
    grd.addColorStop(0, `${ACCENT}${(alpha * 0.7).toFixed(3)})`);
    grd.addColorStop(1, `${ACCENT}0)`);
    ctx.beginPath();
    ctx.arc(x, y, r * 5, 0, Math.PI * 2);
    ctx.fillStyle = grd;
    ctx.fill();
    // Core
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `${ACCENT}${alpha.toFixed(3)})`;
    ctx.fill();
  }

  // ── Draw loop ────────────────────────────────────────────────────
  function draw() {
    ctx.clearRect(0, 0, W, H);

    const offsetY = scrollY * 0.06;
    const screenMy = my; // mouse y in screen coords

    // ── Update particles ──
    for (const p of particles) {
      // Gentle mouse attraction
      if (mouseActive) {
        const dx = mx - p.x;
        const dy = screenMy - (p.y - offsetY);
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < MOUSE_REACH) {
          p.vx += dx * 0.000018;
          p.vy += dy * 0.000018;
        }
      }
      // Speed clamp
      const spd = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      if (spd > SPEED * 2.2) { p.vx *= 0.94; p.vy *= 0.94; }

      p.x += p.vx;
      p.y += p.vy;

      // Wrap edges
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10;
      if (p.y > H + 10) p.y = -10;
    }

    // ── Particle ↔ Particle lines ──
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      const ay = a.y - offsetY;
      for (let j = i + 1; j < particles.length; j++) {
        const b  = particles[j];
        const by = b.y - offsetY;
        const dx = a.x - b.x, dy = ay - by;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < CONNECT_D) {
          const t = 1 - d / CONNECT_D;
          drawLine(a.x, ay, b.x, by,
            t > 0.5 ? t * 0.5 : t * 0.22,
            t > 0.5 ? 0.8 : 0.35,
            t > 0.5
          );
        }
      }
    }

    // ── Mouse ↔ Particle lines ──
    if (mouseActive) {
      for (const p of particles) {
        const py = p.y - offsetY;
        const dx = mx - p.x;
        const dy = screenMy - py;
        const d  = Math.sqrt(dx * dx + dy * dy);

        if (d < MOUSE_REACH) {
          const t     = 1 - d / MOUSE_REACH;
          const alpha = t * 0.75;          // brighter than particle-particle
          const thick = 0.5 + t * 1.2;    // thicker near mouse

          // Gradient line: lime at mouse end, fades out at particle end
          const grad = ctx.createLinearGradient(mx, screenMy, p.x, py);
          grad.addColorStop(0, `${ACCENT}${alpha.toFixed(3)})`);
          grad.addColorStop(1, `${ACCENT}${(alpha * 0.15).toFixed(3)})`);

          ctx.beginPath();
          ctx.moveTo(mx, screenMy);
          ctx.lineTo(p.x, py);
          ctx.strokeStyle = grad;
          ctx.lineWidth   = thick;
          ctx.stroke();
        }
      }

      // Mouse glow dot
      const mg = ctx.createRadialGradient(mx, screenMy, 0, mx, screenMy, 28);
      mg.addColorStop(0,   `${ACCENT}0.18)`);
      mg.addColorStop(0.4, `${ACCENT}0.08)`);
      mg.addColorStop(1,   `${ACCENT}0)`);
      ctx.beginPath();
      ctx.arc(mx, screenMy, 28, 0, Math.PI * 2);
      ctx.fillStyle = mg;
      ctx.fill();
    }

    // ── Particle dots ──
    for (const p of particles) {
      drawDot(p.x, p.y - offsetY, p.r, 0.5 + p.z * 0.45);
    }

    requestAnimationFrame(draw);
  }

  // Fade in
  canvas.style.opacity = '0';
  canvas.style.transition = 'opacity 1.5s ease';
  setTimeout(() => { canvas.style.opacity = '1'; }, 300);

  draw();
})();
