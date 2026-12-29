const svgNS = "http://www.w3.org/2000/svg";
const spacing = 6; // CSS pixels per sample
const baseline = 20;

export type Spray = (x: number, y: number, speed: number, count: number) => void;

// Keep the surface in card-local coordinates so a swinging or tilted card
// carries its snow with it. Only collision tests need viewport coordinates.
export class Snowbank {
  readonly svg = document.createElementNS(svgNS, "svg");
  private path = document.createElementNS(svgNS, "path");
  private depth: number[] = [];
  private limit: number[] = [];
  private width = 0;
  private step = spacing;
  private originX = 0;
  private originY = 0;
  private slope = 0;
  private scale = 1;
  private dirty = false;
  private readonly small: boolean;
  private readonly phase = Math.random() * 6;
  visible = false;

  constructor(host: HTMLElement) {
    this.small = host.classList.contains("hero-social-link");
    this.svg.classList.add("winter-bank");
    this.svg.setAttribute("aria-hidden", "true");
    this.path.setAttribute("fill", "url(#winter-powder-fill)");
    this.svg.append(this.path);
    host.append(this.svg);
  }

  measure(spray?: Spray) {
    const width = this.svg.clientWidth;
    const matrix = this.svg.getScreenCTM();
    if (!matrix || width < 1) return false;
    if (width !== this.width) {
      const count = Math.ceil(width / spacing);
      this.width = width;
      this.step = width / count;
      this.limit = Array.from({ length: count + 1 }, (_, i) => {
        const x = i * this.step;
        const hills = Math.sin(this.phase + x / 23) + .7 * Math.sin(x / 8 + this.phase);
        const height = (this.small ? 8 : 12) + hills * (this.small ? 1 : 2.7) + Math.random() * 2;
        return height * Math.min(1, .25 + Math.min(i, count - i) * .4);
      });
      this.depth = this.limit.map(h => h * .74);
      this.dirty = true;
    }
    this.originX = matrix.e + baseline * matrix.c;
    this.originY = matrix.f + baseline * matrix.d;
    const slope = matrix.b / matrix.a;
    // A sharp swing throws a little snow off the lower edge.
    if (spray && this.small && Math.abs(slope - this.slope) > .035) {
      const edge = slope > 0 ? .85 : .15;
      this.brush(this.originX + width * edge, this.originY, slope * 800, spray);
    }
    this.slope = slope;
    this.scale = matrix.a;
    return true;
  }

  land(x: number, y: number, previousY: number, radius: number) {
    const dx = x - this.originX;
    if (dx < 0 || dx > this.width * this.scale) return false;
    const index = Math.round(dx / (this.step * this.scale));
    const surface = this.originY + dx * this.slope - this.depth[index] - radius;
    if (previousY > surface || y < surface) return false;
    this.depth[index] = Math.min(this.limit[index] + 2, this.depth[index] + radius * .8);
    this.dirty = true;
    return true;
  }

  brush(x: number, y: number, speed: number, spray: Spray) {
    const dx = x - this.originX;
    const surface = this.originY + dx * this.slope;
    const reach = this.small ? 19 : 32;
    if (dx < -reach || dx > this.width * this.scale + reach ||
        y < surface - 23 || y > surface + (this.small ? 36 : 12)) return;

    let removed = 0;
    for (let i = 0; i < this.depth.length; i++) {
      const distance = Math.abs(dx - i * this.step * this.scale) / reach;
      if (distance >= 1) continue;
      const loss = Math.max(0, this.depth[i] - this.limit[i] * (.13 + .87 * distance ** 2));
      this.depth[i] -= loss;
      removed += loss;
    }
    if (removed > 0) this.dirty = true;
    if (removed > 2) spray(x, surface - 5, speed, Math.min(14, Math.ceil(removed / 2)));
  }

  settle(dt: number) {
    // Loose powder slides from steep ridges into adjacent depressions.
    // Fine background snowfall slowly refills cleared patches between hits.
    const h = this.depth;
    for (let i = 0; i < h.length; i++) {
      const gap = this.limit[i] - h[i];
      if (Math.abs(gap) > .05) {
        h[i] += gap * dt * .32;
        this.dirty = true;
      }
      if (i === 0) continue;
      const slope = h[i] - h[i - 1];
      if (Math.abs(slope) <= 4) continue;
      const slide = (slope - Math.sign(slope) * 4) * dt * 6;
      h[i] -= slide;
      h[i - 1] += slide;
      this.dirty = true;
    }
    if (!this.dirty) return;
    this.dirty = false;
    // Join midpoints with quadratic arcs to avoid jagged piles at small sizes.
    let d = `M0 ${baseline + 3} Q0 ${baseline - h[0]} ${this.step / 2} ${baseline - (h[0] + h[1]) / 2}`;
    for (let i = 1; i < h.length - 1; i++) {
      d += ` Q${i * this.step} ${baseline - h[i]} ${(i + .5) * this.step} ${baseline - (h[i] + h[i + 1]) / 2}`;
    }
    d += ` Q${this.width} ${baseline - h[h.length - 1]} ${this.width} ${baseline + 3}`;
    d += ` Q${this.width} ${baseline + 6} ${this.width - 5} ${baseline + 3}`;
    d += ` Q${this.width / 2} ${baseline + 1} 5 ${baseline + 3} Q0 ${baseline + 6} 0 ${baseline + 3}Z`;
    this.path.setAttribute("d", d);
  }
}
