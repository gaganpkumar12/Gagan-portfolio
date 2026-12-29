type Flake = {
  x: number;
  y: number;
  radius: number;
  phase: number;
  crystal: boolean;
};

// Draw the six branches once, then reuse them for the nearer flakes.
function iceCrystal() {
  const path = new Path2D();
  for (let i = 0; i < 6; i++) {
    const arm = new Path2D("M0 0V-8 M-2.3 -6.6L0 -4.4L2.3 -6.6");
    path.addPath(arm, new DOMMatrix().rotate(i * 60));
  }
  return path;
}

export function snowfall(canvas: HTMLCanvasElement, dark: boolean) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx = context;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const crystal = iceCrystal();
  let width = 0;
  let height = 0;
  let flakes: Flake[] = [];
  let frame = 0;
  let last = 0;
  let elapsed = 0;

  function draw(delta: number) {
    ctx.clearRect(0, 0, width, height);
    elapsed += delta;
    const breeze = Math.sin(elapsed * .38) * 9;
    for (const f of flakes) {
      const wave = Math.sin(f.phase + elapsed * .85);
      f.x += (breeze + wave * 12 + 5) * delta;
      f.y += (14 + f.radius * 13) * delta;
      if (f.x > width + 12) f.x = -12;
      if (f.x < -12) f.x = width + 12;
      if (f.y > height + 12) {
        f.y = -12;
        f.x = Math.random() * width;
      }

      // Keep the central column quiet behind the headline and body copy.
      const edge = Math.abs(f.x / width - .5) * 2;
      ctx.globalAlpha = (.3 + .7 * edge) * (.74 + .2 * wave);
      if (f.crystal) {
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.phase + elapsed * .25);
        ctx.scale(f.radius * .38, f.radius * .38);
        ctx.stroke(crystal);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = dark || f.radius > 2 ? "#fff" : "#79aecd";
        ctx.fill();
      }
    }
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (now - last < 32) return;
    draw(Math.min(.06, (now - last) / 1000));
    last = now;
  }

  function resume() {
    cancelAnimationFrame(frame);
    if (!document.hidden && !motion.matches) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function resize() {
    const ratio = Math.min(1.5, window.devicePixelRatio);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineCap = "round";
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = dark ? "#c7eaff" : "#5793bf";
    const count = Math.min(170, Math.ceil(width * height / 7200));
    flakes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      phase: Math.random() * Math.PI * 2,
      radius: i % 11 === 0 ? 2 + Math.random() : .7 + Math.random() * 2.4,
      crystal: i % 11 === 0,
    }));
    draw(0);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  motion.addEventListener("change", resume);
  document.addEventListener("visibilitychange", resume);
  resume();
  return () => {
    observer.disconnect();
    motion.removeEventListener("change", resume);
    document.removeEventListener("visibilitychange", resume);
    cancelAnimationFrame(frame);
  };
}
