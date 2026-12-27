// Interactive 3D Habit Momentum Flywheel Canvas (Cue -> Action -> Proof -> Identity)
export function initSpecsCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle = 0.4;
  let hoverBoost = 0;
  let rafId = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const onEnter = () => {
    hoverBoost = 0.012;
  };
  const onLeave = () => {
    hoverBoost = 0;
  };

  const parent = canvas.parentElement;
  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize, { passive: true });
  resize();

  const rings = [
    { rx: 0.94, ry: 0.94, tilt: 0.48, speed: 1.0, accent: false },
    { rx: 0.78, ry: 0.78, tilt: -0.64, speed: -0.75, accent: true },
    { rx: 0.61, ry: 0.61, tilt: 1.08, speed: 1.25, accent: false },
    { rx: 0.44, ry: 0.44, tilt: 0.22, speed: -1.1, accent: true },
  ];

  const draw = () => {
    resize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const strokeMain = isDark
      ? 'rgba(240, 239, 234, 0.2)'
      : 'rgba(17, 18, 17, 0.16)';
    const strokeAccent = isDark
      ? 'rgba(214, 92, 72, 0.85)'
      : 'rgba(196, 62, 42, 0.82)';

    const cx = w * 0.72;
    const cy = h * 0.44;
    const baseRadius = Math.min(w, h) * 0.36;

    if (!prefersReduced) {
      angle += 0.0055 + hoverBoost;
    }

    const segments = 64;

    rings.forEach((ring, idx) => {
      const rotZ = ring.tilt + angle * ring.speed * 0.25;
      const rotX = 0.78 + Math.sin(angle * 0.4 + idx) * 0.18;
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const cosZ = Math.cos(rotZ);
      const sinZ = Math.sin(rotZ);

      ctx.beginPath();
      ctx.lineWidth = ring.accent
        ? Math.max(1.8, w / 340)
        : Math.max(1.1, w / 460);
      ctx.strokeStyle = ring.accent ? strokeAccent : strokeMain;

      for (let s = 0; s <= segments; s++) {
        const t = (s / segments) * Math.PI * 2;
        const x0 = Math.cos(t) * ring.rx * baseRadius;
        const y0 = Math.sin(t) * ring.ry * baseRadius;

        const y1 = y0 * cosX;
        const z1 = y0 * sinX;

        const x2 = x0 * cosZ - y1 * sinZ;
        const y2 = x0 * sinZ + y1 * cosZ;

        const persp = 1 / (1 - z1 / (baseRadius * 4.5));
        const px = cx + x2 * persp;
        const py = cy + y2 * persp;

        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Orbiting milestone node representing daily session completion
      const nodeT = angle * ring.speed + idx * 1.65;
      const nx0 = Math.cos(nodeT) * ring.rx * baseRadius;
      const ny0 = Math.sin(nodeT) * ring.ry * baseRadius;
      const ny1 = ny0 * cosX;
      const nz1 = ny0 * sinX;
      const nx2 = nx0 * cosZ - ny1 * sinZ;
      const ny2 = nx0 * sinZ + ny1 * cosZ;
      const npersp = 1 / (1 - nz1 / (baseRadius * 4.5));
      const npx = cx + nx2 * npersp;
      const npy = cy + ny2 * npersp;

      ctx.beginPath();
      ctx.fillStyle = ring.accent ? strokeAccent : strokeMain;
      ctx.arc(npx, npy, ring.accent ? Math.max(3.5, w / 150) : Math.max(2.4, w / 210), 0, Math.PI * 2);
      ctx.fill();
    });

    if (!prefersReduced) {
      rafId = requestAnimationFrame(draw);
    }
  };

  rafId = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(rafId);
    parent?.removeEventListener('pointerenter', onEnter);
    parent?.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
  };
}
