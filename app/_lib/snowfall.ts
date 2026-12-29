import { Snowbank, type Spray } from "./snowbank";

type Flake = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  crystal: boolean;
};

// Draw the six branches once, then reuse them for the nearer flakes.
function iceCrystal() {
  const path = new Path2D();
  const arm = new Path2D("M0 0V-8 M-2.3 -6.6L0 -4.4L2.3 -6.6");
  for (let i = 0; i < 6; i++) {
    path.addPath(arm, new DOMMatrix().rotate(i * 60));
  }
  return path;
}

// Short-lived foreground particles follow ballistic arcs above the cards.
// Cap the number of simultaneous specks even on long, rapid swipes.
function powder(layer: HTMLElement): Spray {
  return (x, y, speed, count) => {
    for (let i = 0; i < count && layer.childElementCount < 64; i++) {
      const dot = document.createElement("i");
      const vx = speed * .28 + (Math.random() - .5) * 230;
      const vy = -45 - Math.random() * 125;
      const size = .4 + Math.random() * .7;
      const duration = .45 + Math.random() * .32;
      layer.append(dot);
      const animation = dot.animate(Array.from({ length: 11 }, (_, index) => {
        const t = duration * index / 10;
        const px = x + t * vx;
        const py = y + t * vy + 340 * t * t;
        return {
          transform: `translate(${px}px, ${py}px) scale(${size})`,
          opacity: Math.min(1, (10 - index) / 5),
        };
      }), duration * 1000);
      animation.onfinish = () => dot.remove();
    }
  };
}

export function snowfall(canvas: HTMLCanvasElement, layer: HTMLElement, dark: boolean) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx = context;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const crystal = iceCrystal();
  const spray = powder(layer);
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  const surfaces = [
    ".hero-social-link", ".orbit-feature", ".toolkit-card", ".experience-card",
    ".fieldnotes article", ".project-link", ".footer-panel",
    ".project-proof", ".case-checks > li", ".case-pilot",
    ".experience-evidence", ".testing-benchmark", ".payment-sequence", ".payment-trust-card",
  ];
  const banks = Array.from(document.querySelectorAll<HTMLElement>(surfaces.join(",")), host => new Snowbank(host));
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const bank = banks.find(item => item.svg === entry.target);
      if (bank) bank.visible = entry.isIntersecting;
    }
  }, { rootMargin: "40px" });
  banks.forEach(bank => visibility.observe(bank.svg));

  let width = 0;
  let height = 0;
  let flakes: Flake[] = [];
  let frame = 0;
  let last = 0;
  let elapsed = 0;
  let lastScroll = window.scrollY;
  let lastScrollTime = -Infinity;
  let scrollWind = 0;
  let gust = 0;
  let pointer: { x: number; y: number; time: number } | null = null;
  let touch: { x: number; y: number } | null = null;

  function interact(event: PointerEvent) {
    if (motion.matches || document.hidden || !event.isPrimary) return;
    const { clientX: x, clientY: y, timeStamp: time } = event;
    const finger = event.pointerType === "touch";
    // A phone swipe starts with pointerdown too. Wait for a confirmed tap
    // before applying an impulse, and let vertical gestures scroll freely.
    if (finger) {
      if (event.type === "pointerdown") {
        touch = { x, y };
        return;
      }
      if (!touch || Math.hypot(x - touch.x, y - touch.y) > 8) touch = null;
      if (!touch || event.type !== "pointerup") return;
    }
    const press = finger || event.type === "pointerdown";
    const previous = !press && pointer && time - pointer.time < 120 ? pointer : null;
    pointer = { x, y, time };
    const mx = previous ? x - previous.x : 0;
    const my = previous ? y - previous.y : 0;
    const distance = Math.hypot(mx, my);
    const strength = press ? 290 : Math.min(110, distance * 5);
    const reach = press ? 190 : 135;

    for (const f of flakes) {
      const dx = f.x - x;
      const dy = f.y - y;
      const r = Math.max(1, Math.hypot(dx, dy));
      if (r >= reach) continue;
      const impulse = strength * (1 - r / reach) ** 2;
      f.vx += impulse * (dx / r + mx / (distance || 1));
      f.vy += impulse * (dy / r + my / (distance || 1) - .32);
    }
    if (press) spray(x, y, 0, 16);
    const speed = previous ? mx * 1000 / Math.max(8, time - previous.time) : 0;
    for (const bank of banks) {
      if (bank.visible) bank.brush(x, y, Math.max(-400, Math.min(400, speed)), spray);
    }
  }

  function release() { pointer = touch = null; }
  window.addEventListener("pointermove", interact, options);
  window.addEventListener("pointerdown", interact, options);
  window.addEventListener("pointerup", event => {
    if (event.pointerType === "touch") interact(event);
    release();
  }, options);
  window.addEventListener("pointercancel", release, options);
  document.documentElement.addEventListener("pointerleave", release, options);
  window.addEventListener("scroll", () => {
    const delta = window.scrollY - lastScroll;
    lastScroll = window.scrollY;
    lastScrollTime = performance.now();
    if (!motion.matches) scrollWind = Math.max(-26, Math.min(26, scrollWind + delta * .12));
  }, options);

  function draw(dt: number) {
    ctx.clearRect(0, 0, width, height);
    elapsed += dt;
    // Ease into a gentle crosswind. Scroll distance never becomes fall speed.
    gust += (scrollWind - gust) * (1 - Math.exp(-dt * 5));
    scrollWind *= Math.exp(-dt * 3);
    const breeze = Math.sin(elapsed * .38) * 9;
    // A swipe also moves the hanging links. Avoid a second spray from
    // their spring animation while the page is moving.
    const shake = performance.now() - lastScrollTime > 450 ? spray : undefined;
    const active = dt ? banks.filter(bank => bank.visible && bank.measure(shake)) : [];
    for (const f of flakes) {
      const wave = Math.sin(f.phase + elapsed * .85);
      const oldY = f.y;
      // Linear drag carries each flake toward the local air speed. Larger
      // flakes are heavier and take longer to reach their terminal speed.
      const wind = breeze + wave * 15 + 5 + gust;
      const drag = 7 - f.radius;
      const gravity = 215;
      const response = 1 - Math.exp(-drag * dt);
      f.vx += (wind - f.vx) * response;
      f.vy += (gravity / drag - f.vy) * response;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x > width + 12) f.x = -12;
      if (f.x < -12) f.x = width + 12;
      if (f.y < -14) f.y = -14;
      if (f.y > height + 12 || (f.vy > 0 && active.some(b => b.land(f.x, f.y, oldY, f.radius)))) {
        f.y = -12;
        f.x = Math.random() * width;
        f.vx = wind;
        f.vy = 0;
        continue;
      }

      const edge = Math.abs(f.x / width - .5) * 2;
      ctx.globalAlpha = (.3 + .7 * edge) * (.74 + .2 * wave);
      if (f.crystal) {
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.phase + elapsed * .25 + f.vx * .012);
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
    for (const bank of active) bank.settle(dt);
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (now - last < 16) return;
    draw(Math.min(.05, (now - last) / 1000));
    last = now;
  }

  function resume() {
    cancelAnimationFrame(frame);
    layer.replaceChildren();
    release();
    gust = scrollWind = 0;
    lastScroll = window.scrollY;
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
    const count = Math.min(180, Math.ceil(width * height / 6400));
    flakes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0,
      vy: 35,
      phase: Math.random() * Math.PI * 2,
      radius: i % 11 === 0 ? 2 + Math.random() : .7 + Math.random() * 2.4,
      crystal: i % 11 === 0,
    }));
    draw(0);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  motion.addEventListener("change", resume, options);
  document.addEventListener("visibilitychange", resume, options);
  resume();
  return () => {
    observer.disconnect();
    visibility.disconnect();
    events.abort();
    banks.forEach(bank => bank.svg.remove());
    layer.replaceChildren();
    cancelAnimationFrame(frame);
  };
}
