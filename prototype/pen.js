// PROTOTYPE. A pen: turns a few control points into nervous, pressure-varying ink strokes.
let seed = 7;
export const reseed = (s) => { seed = s; };
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const jit = (a) => (rnd() - 0.5) * 2 * a;

// The hand aims along a few points; the nib is a small mass dragged behind it on a spring.
// So it cuts corners, overshoots, thins when fast, pools when slow, and runs past the end.
export function pen(aim, { w = 5, fast = 1, tight = 0.3, drag = 0.58, tremor = 1.6, past = 10, dry = 0 } = {}) {
  let [x, y] = aim[0], vx = 0, vy = 0, width = w * 1.1, len = 0, gap = 0;
  const pts = [[x, y, width]], ph = [rnd() * 9, rnd() * 9, rnd() * 9];
  const put = (tx, ty, k = 1) => {
    const s = pts.length * 0.21;
    tx += tremor * (Math.sin(s + ph[0]) + 0.6 * Math.sin(s * 2.7 + ph[1]));
    ty += tremor * (Math.sin(s * 1.2 + ph[2]) + 0.6 * Math.sin(s * 2.3 + ph[0]));
    vx = (vx + (tx - x) * tight) * drag; vy = (vy + (ty - y) * tight) * drag;
    x += vx; y += vy;
    const v = Math.hypot(vx, vy); len += v;
    const goal = w * Math.max(0.24, 1.5 - v / (7.5 * fast)) * k;
    width += (goal - width) * 0.3;
    if (gap <= 0 && dry && rnd() < dry) gap = 2 + rnd() * 7;
    pts.push([x, y, gap-- > 0 ? 0 : width]);
  };
  for (let i = 1; i < aim.length; i++) {
    const [ax, ay] = aim[i - 1], [bx, by] = aim[i], l = Math.hypot(bx - ax, by - ay) || 1;
    let t = 0;
    while (t < l) { // slow out of a corner, quick along the straight, slow into the next
      t += fast * (3.2 + 6.4 * Math.sin(Math.PI * Math.min(1, Math.max(0.06, t / l))));
      const u = Math.min(1, t / l); put(ax + (bx - ax) * u, ay + (by - ay) * u);
    }
  }
  const [ex, ey] = aim.at(-1), [qx, qy] = aim.at(-2), l = Math.hypot(ex - qx, ey - qy) || 1;
  for (let k = 1; k <= 6; k++) put(ex + ((ex - qx) / l) * past * (k / 6), ey + ((ey - qy) / l) * past * (k / 6), 1 - k / 7);
  return { pts, cost: Math.max(len / fast, 1), path: null };
}

// A long unhurried pull: even speed through a smooth path, never lifting. A point may carry its own width: [x, y, w]
export function pull(aim, { w = 3, tremor = 1.2, tight = 0.4 } = {}) {
  const path = [], wide = (p) => p[2] ?? w;
  for (let i = 0; i < aim.length - 1; i++) {
    const a = aim[Math.max(0, i - 1)], b = aim[i], c = aim[i + 1], d = aim[Math.min(aim.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 5));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      path.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)).concat(wide(b) + (wide(c) - wide(b)) * t));
    }
  }
  const ph = [rnd() * 9, rnd() * 9, rnd() * 9];
  let [x, y] = aim[0], vx = 0, vy = 0, len = 0;
  const pts = path.map(([tx, ty, tw], i) => {
    const s = i * 0.09;
    vx = (vx + (tx + tremor * Math.sin(s * 1.7 + ph[0]) - x) * tight) * 0.6; vy = (vy + (ty + tremor * Math.sin(s * 1.3 + ph[1]) - y) * tight) * 0.6;
    x += vx; y += vy; len += Math.hypot(vx, vy);
    return [x, y, tw * (1 + 0.3 * Math.sin(s * 0.5 + ph[2]) + 0.22 * Math.sin(s * 1.3 + ph[0]))];
  });
  return { pts, cost: Math.max(len, 1), path: null };
}

// Said once with weight, then again, faster and thinner and not quite in the same place
export const restate = (aim, { times = 2, loose = 7, w = 5, ...o } = {}) =>
  Array.from({ length: times }, (_, k) => pen(k ? aim.map(([x, y]) => [x + jit(loose), y + jit(loose)]) : aim, { ...o, w: k ? w * 0.42 : w, fast: (o.fast ?? 1) * (k ? 1.7 : 1), past: k ? 26 : 8, dry: k ? 0.05 : (o.dry ?? 0) }));

// Back-and-forth scribble that fills a polygon in one continuous stroke
export function scribble(poly, { angle = 1.2, gap = 8, w = 4, over = 7, dry = 0 } = {}) {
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
  return runs.map((r) => Object.assign(pen(r.map(([x, y]) => [x * ci - y * si, x * si + y * ci]), { w, fast: 2.2, tight: 0.55, drag: 0.6, past: 4, dry })));
}

// Black that starts as a held shape and ends as loose loops wandering out of it
export const mass = (poly, { w = 11, gap = 7, angle = 0.8, loose = 9 } = {}) => {
  const inside = new Path2D();
  poly.forEach(([x, y], i) => (i ? inside.lineTo(x, y) : inside.moveTo(x, y)));
  return [
    ...scribble(poly, { angle, gap, w: w * 1.15, over: 16 }).map((s) => Object.assign(s, { inside })),
    ...scribble(poly, { angle: angle + 0.5, gap: gap * 1.9, w: w * 0.7, over: loose }),
    ...scribble(poly, { angle: angle - 0.35, gap: gap * 3.4, w: w * 0.32, over: loose * 2.4 }),
  ];
};

// Diluted ink. Painted in red under the black; the shader turns red into wash.
export function wash(poly, cost = 260) {
  const shape = new Path2D();
  poly.forEach(([x1, y1], i) => { // a wet edge creeps along the paper, it does not curve neatly
    const [x2, y2] = poly[(i + 1) % poly.length], n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 11);
    for (let k = 0; k < n; k++) { const q = [x1 + ((x2 - x1) * k) / n + jit(4.5), y1 + ((y2 - y1) * k) / n + jit(4.5)]; i + k ? shape.lineTo(...q) : shape.moveTo(...q); }
  });
  shape.closePath();
  return { cost, paint(ctx, k) {
    ctx.save(); ctx.globalCompositeOperation = 'destination-over'; ctx.globalAlpha = k; ctx.fillStyle = '#f00'; ctx.fill(shape); ctx.restore();
  } };
}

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
      cost: (x1 - x0) / 2,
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
export const spare = (aim, w) => Object.assign(pen(aim, { w, tremor: 0.8, past: 4 }), { erase: true }); // paper left showing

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

// Draw one stroke up to its nth point
export function drawPart(ctx, s, n) {
  if (n >= s.pts.length) ctx.fill((s.path ??= ribbon(s.pts, s.pts.length)));
  else if (n > 1) ctx.fill(ribbon(s.pts, n));
}
