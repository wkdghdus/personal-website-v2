// PROTOTYPE. A pen: turns a few control points into nervous, pressure-varying ink strokes.
let seed = 7;
export const reseed = (s) => { seed = s; };
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const jit = (a) => (rnd() - 0.5) * 2 * a;

// Catmull-Rom through control points, resampled to even steps
function smooth(ctrl, step = 5) {
  const out = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const a = ctrl[Math.max(0, i - 1)], b = ctrl[i], c = ctrl[i + 1], d = ctrl[Math.min(ctrl.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  out.push(ctrl.at(-1));
  return out;
}

export function stroke(ctrl, { w = 3, wobble = 2, speed = 1, step = 5 } = {}) {
  const raw = smooth(ctrl, step);
  const p = [rnd() * 9, rnd() * 9, rnd() * 9];
  let len = 0;
  const pts = raw.map(([x, y], i) => {
    if (i) len += Math.hypot(x - raw[i - 1][0], y - raw[i - 1][1]);
    const s = len / 34;
    const pressure = 0.72 + 0.34 * Math.sin(s * 0.7 + p[0]) + 0.26 * Math.sin(s * 1.9 + p[1]);
    return [
      x + wobble * (Math.sin(s * 1.3 + p[1]) + 0.5 * Math.sin(s * 3.1 + p[2])),
      y + wobble * (Math.sin(s * 1.1 + p[2]) + 0.5 * Math.sin(s * 2.7 + p[0])),
      Math.max(0.35, pressure) * w,
    ];
  });
  return { pts, cost: Math.max(len / speed, 1), path: null };
}

// Contour gone over more than once, never landing in the same place
export const contour = (ctrl, { times = 2, loose = 4, ...o } = {}) =>
  Array.from({ length: times }, (_, k) => stroke(ctrl.map(([x, y]) => [x + jit(k ? loose : 0), y + jit(k ? loose : 0)]), { ...o, w: (o.w ?? 3) * (k ? 0.55 : 1) }));

// Back-and-forth scribble that fills a polygon in one continuous stroke
export function scribble(poly, { angle = 1.2, gap = 8, w = 4, over = 7, speed = 7 } = {}) {
  const c = Math.cos(-angle), s = Math.sin(-angle);
  const rot = poly.map(([x, y]) => [x * c - y * s, x * s + y * c]);
  const ys = rot.map((q) => q[1]);
  const runs = [];
  let flip = false, run = [], lastMid = null;
  for (let y = Math.min(...ys) + gap / 2; y < Math.max(...ys); y += gap * (0.7 + rnd() * 0.6)) {
    const xs = [];
    rot.forEach(([x1, y1], i) => {
      const [x2, y2] = rot[(i + 1) % rot.length];
      if ((y1 > y) !== (y2 > y)) xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
    });
    if (xs.length < 2) continue;
    xs.sort((a, b) => a - b);
    let best = [xs[0], xs[1]];
    for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > best[1] - best[0]) best = [xs[i], xs[i + 1]];
    const mid = (best[0] + best[1]) / 2;
    if (lastMid !== null && (mid < best[0] || Math.abs(mid - lastMid) > 90)) { if (run.length > 1) runs.push(run); run = []; }
    lastMid = mid;
    const a = [best[0] - rnd() * over, y + jit(gap * 0.4)], b = [best[1] + rnd() * over, y + jit(gap * 0.4)];
    run.push(...(flip ? [b, a] : [a, b]));
    flip = !flip;
  }
  if (run.length > 1) runs.push(run);
  const ci = Math.cos(angle), si = Math.sin(angle);
  return runs.map((r) => stroke(r.map(([x, y]) => [x * ci - y * si, x * si + y * ci]), { w, wobble: 1, speed, step: 9 }));
}

// Near-solid black with a few flecks of paper left in it, and a rough edge
export const mass = (poly, { w = 8, gap = 6.5, angle = 1.2, rough = 9 } = {}) => [
  ...scribble(poly, { angle, gap, w, over: 1, speed: 12 }),
  ...scribble(poly, { angle: angle + 0.45, gap: gap * 1.3, w: w * 0.9, over: 2, speed: 12 }),
  ...scribble(poly, { angle: angle - 0.25, gap: gap * 4, w: w * 0.4, over: rough, speed: 12 }),
];
export const spare = (ctrl, w) => Object.assign(stroke(ctrl, { w, wobble: 0.5 }), { erase: true }); // paper left showing

function ribbon(pts, upto) {
  const path = new Path2D();
  for (let i = 1; i < upto; i++) {
    const [x1, y1, w1] = pts[i - 1], [x2, y2, w2] = pts[i];
    const l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l / 2, ny = (x2 - x1) / l / 2;
    const ex = ((x2 - x1) / l) * w2 * 0.35, ey = ((y2 - y1) / l) * w2 * 0.35;
    path.moveTo(x1 + nx * w1 - ex, y1 + ny * w1 - ey);
    path.lineTo(x2 + nx * w2 + ex, y2 + ny * w2 + ey);
    path.lineTo(x2 - nx * w2 + ex, y2 - ny * w2 + ey);
    path.lineTo(x1 - nx * w1 - ex, y1 - ny * w1 - ey);
    path.closePath();
  }
  return path;
}

// Draw a list of strokes, in order, up to progress p (0..1)
export function draw(ctx, strokes, p) {
  if (p <= 0) return;
  strokes.total ??= strokes.reduce((s, q) => s + q.cost, 0);
  let left = Math.min(p, 1) * strokes.total;
  for (const s of strokes) {
    if (left <= 0) break;
    ctx.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over';
    if (left >= s.cost) ctx.fill((s.path ??= ribbon(s.pts, s.pts.length)));
    else ctx.fill(ribbon(s.pts, Math.ceil((left / s.cost) * s.pts.length)));
    left -= s.cost;
  }
  ctx.globalCompositeOperation = 'source-over';
}
