// PROTOTYPE. A pen: turns a few control points into nervous, pressure-varying ink strokes.
let seed = 7;
export const reseed = (s) => { seed = s; };
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const jit = (a) => (rnd() - 0.5) * 2 * a;

// Catmull-Rom through control points, resampled to even steps
function smooth(ctrl, step, sharp) {
  const out = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const a = ctrl[Math.max(0, i - 1)], b = ctrl[i], c = ctrl[i + 1], d = ctrl[Math.min(ctrl.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => sharp * (b[j] + (c[j] - b[j]) * t) + (1 - sharp) * 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  out.push(ctrl.at(-1));
  return out;
}

export function stroke(ctrl, { w = 3, wobble = 2, speed = 1, step = 5, sharp = 0.4 } = {}) {
  const raw = smooth(ctrl, step, sharp);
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

// Black built from short, hard strokes across the form, then a few hairlines that escape it
export const mass = (poly, { w = 10, gap = 6, angle = 0.8, rough = 26 } = {}) => {
  const inside = new Path2D();
  poly.forEach(([x, y], i) => (i ? inside.lineTo(x + jit(2.5), y + jit(2.5)) : inside.moveTo(x, y)));
  const held = [
    ...scribble(poly, { angle, gap, w, over: 14, speed: 14 }),
    ...scribble(poly, { angle: angle + 0.7, gap: gap * 1.7, w, over: 14, speed: 14 }),
  ].map((s) => Object.assign(s, { inside }));
  return [...held, ...scribble(poly, { angle: angle + 0.3, gap: gap * 8, w: 1.5, over: rough, speed: 10 })];
};

// A wide dry brush pulled side to side; `around` is a silhouette the brush leaves as bare paper
export function swash(x0, x1, y0, y1, around, band = 74) {
  const out = [];
  const keep = new Path2D();
  keep.rect(-5000, -5000, 10000, 10000);
  around.forEach(([x, y], i) => (i ? keep.lineTo(x, y) : keep.moveTo(x, y)));
  keep.closePath();
  for (let y = y0, row = 0; y < y1; y += band * 0.86, row++) {
    const back = row % 2, lean = jit(12), l = x0 + jit(46), r = x1 + jit(60);
    const bristles = Array.from({ length: Math.round(band / 3.2) }, (_, i) => {
      const dry = rnd() ** 2.2;
      return { y: y + i * 3.2, w: 3 + rnd() * 2.4, a: l + jit(14) + dry * 60, b: r - dry * 210 + jit(18), lift: rnd() > 0.8 ? 0.55 + rnd() * 0.4 : 2 };
    });
    out.push({
      cost: (x1 - x0) / 5,
      paint(ctx, k) {
        ctx.save(); ctx.clip(keep, 'evenodd');
        const path = new Path2D();
        for (const q of bristles) {
          const from = back ? q.b : q.a, to = back ? q.a : q.b;
          const part = (s, e) => { if (e > s) { const X = (t) => from + (to - from) * t, Y = (t) => q.y + lean * t + 5 * Math.sin(t * 5 + y);
            for (let t = s; t < e; t += 0.05) { const n = Math.min(e, t + 0.052); path.moveTo(X(t), Y(t)); path.lineTo(X(n), Y(n)); path.lineTo(X(n), Y(n) + q.w); path.lineTo(X(t), Y(t) + q.w); path.closePath(); } } };
          part(0, Math.min(k, q.lift)); part(q.lift + 0.07, k);
        }
        ctx.fill(path); ctx.restore();
      },
    });
  }
  return out;
}
export const spare = (ctrl, w) => Object.assign(stroke(ctrl, { w, wobble: 0.5 }), { erase: true }); // paper left showing

const clampUnit = (x) => Math.min(1, x);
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
    if (s.inside) { ctx.save(); ctx.clip(s.inside); }
    if (s.paint) s.paint(ctx, clampUnit(left / s.cost));
    else if (left >= s.cost) ctx.fill((s.path ??= ribbon(s.pts, s.pts.length)));
    else ctx.fill(ribbon(s.pts, Math.ceil((left / s.cost) * s.pts.length)));
    if (s.inside) ctx.restore();
    left -= s.cost;
  }
  ctx.globalCompositeOperation = 'source-over';
}

// Draw a downward line only as far as height y
export function drawTo(ctx, s, y) {
  let n = s.pts.findIndex((q) => q[1] > y);
  if (n < 0) n = s.pts.length;
  if (n > 1) ctx.fill(ribbon(s.pts, n));
}
