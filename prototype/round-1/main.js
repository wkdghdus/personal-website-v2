// PROTOTYPE. Question: does ink + light on paper carry the vibe, and do layers help it?
// Two variants on one page, switchable via ?variant=A (one sheet) or ?variant=B (layered sheets).
import Lenis from 'lenis';
import '@fontsource/im-fell-double-pica/400.css';
import { paper } from './paper.js';
import { draw } from './pen.js';
import { chair, bird, pole, walker, line } from './drawings.js';

const FONT = '"IM Fell Double Pica"';
const NAMES = { A: 'One sheet', B: 'Layers' };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let variant = new URLSearchParams(location.search).get('variant') === 'B' ? 'B' : 'A';

const clamp = (x) => Math.min(1, Math.max(0, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const ease = (x) => x * x * x * (x * (x * 6 - 15) + 10);

const art = { chair: chair(), bird: bird(), pole: pole(), walker: walker() };

function words(ctx, text, x, y, size, p) {
  if (p <= 0) return;
  ctx.font = `${size}px ${FONT}`;
  [...text].forEach((ch, i) => {
    ctx.globalAlpha = clamp(p * 1.9 - (i / text.length) * 0.9);
    ctx.fillText(ch, x + ctx.measureText(text.slice(0, i + 1)).width - ctx.measureText(ch).width, y);
  });
  ctx.globalAlpha = 1;
}
function place(ctx, strokes, x, y, s, p) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); draw(ctx, strokes, p); ctx.restore();
}

// ---- Variant A: one large sheet, and a camera that follows the line across it (world units)
const thread = [
  { a: 0.0, b: 0.2, s: line([[560, 838], [760, 812], [980, 850], [1220, 822], [1500, 900], [1900, 1190], [2250, 1392], [2560, 1420], [2900, 1408], [3230, 1412]]) },
  { a: 0.36, b: 0.52, s: line([[3230, 1412], [3560, 1390], [3800, 1270], [3850, 1100], [3750, 1030], [3680, 1120], [3790, 1190], [3930, 960], [4080, 640], [4500, 596], [4900, 560], [5290, 478]]) },
  { a: 0.6, b: 0.78, s: line([[5290, 478], [5560, 560], [5620, 900], [5500, 1500], [5380, 2100], [5200, 2620], [4900, 2740], [4400, 2752], [3800, 2736], [3300, 2756]]) },
  { a: 0.8, b: 0.93, s: line([[3300, 2756], [2700, 2730], [2200, 2760], [1700, 2700], [1420, 2560], [1500, 2420], [1660, 2480], [1580, 2640], [1240, 2700], [900, 2690]]) },
];
const shots = [ // t, x, y, zoom
  [0.0, 1020, 720, 1], [0.05, 1060, 740, 1], [0.19, 2640, 1010, 1.12], [0.3, 2820, 1010, 0.98], [0.37, 2900, 1010, 0.98],
  [0.5, 4440, 520, 1.45], [0.6, 4640, 640, 0.86], [0.65, 4700, 700, 0.86],
  [0.76, 4350, 2380, 1.2], [0.85, 4080, 2370, 0.94], [0.88, 3900, 2400, 0.92], [1.0, 2950, 1660, 0],
];
function cameraAt(t, aspect) {
  const whole = Math.min(aspect * 1000 / 5700, 1000 / 3250);
  const i = Math.max(0, shots.findLastIndex((s) => s[0] <= t)), a = shots[i], b = shots[Math.min(i + 1, shots.length - 1)];
  const k = a === b ? 0 : ease(span(t, a[0], b[0]));
  const za = a[3] || whole, zb = b[3] || whole;
  const zoom = za * Math.pow(zb / za, k);
  // pan in step with zoom, so pulling back never swerves
  const m = Math.abs(za - zb) < 1e-3 ? k : zb < 0.5 ? (1 / zoom - 1 / za) / (1 / zb - 1 / za) : k;
  return { cam: [a[1] + (b[1] - a[1]) * m, a[2] + (b[2] - a[2]) * m], zoom };
}
function sheetA(ctx, t, arrive) {
  words(ctx, 'Luke Jang', 540, 770, 250, arrive);
  thread.forEach(({ a, b, s }) => draw(ctx, s, span(t, a, b)));
  place(ctx, art.chair, 2640, 1400, 0.95, span(t, 0.13, 0.32));
  words(ctx, 'Someone was', 3080, 960, 84, span(t, 0.27, 0.33));
  words(ctx, 'sitting here.', 3080, 1050, 84, span(t, 0.29, 0.35));
  place(ctx, art.pole, 5290, 820, 1, span(t, 0.5, 0.6));
  place(ctx, art.bird, 4460, 590, 0.95, span(t, 0.47, 0.57));
  words(ctx, 'Listening, mostly.', 4130, 900, 84, span(t, 0.55, 0.63));
  place(ctx, art.walker, 4330, 2740, 0.95, span(t, 0.7, 0.84));
  words(ctx, 'And then', 3530, 2260, 84, span(t, 0.79, 0.85));
  words(ctx, 'went on.', 3530, 2350, 84, span(t, 0.81, 0.87));
}

// ---- Variant B: the reader stays put; thin sheets are lifted away (screen units, 1000 tall)
const CUTS = [0.17, 0.44, 0.72]; // where each sheet starts to lift
const LIFT = 0.1;
const sheetsB = [
  (ctx, W, t, arrive) => { words(ctx, 'Luke Jang', W / 2 - 480, 540, 250, arrive); draw(ctx, line0(W), span(t, 0, 0.15)); },
  (ctx, W, t) => { draw(ctx, line1(W), span(t, 0.12, 0.3)); place(ctx, art.chair, W * 0.34, 850, 0.9, span(t, 0.12, 0.38)); words(ctx, 'Someone was', W * 0.6, 470, 84, span(t, 0.29, 0.36)); words(ctx, 'sitting here.', W * 0.6, 560, 84, span(t, 0.31, 0.38)); },
  (ctx, W, t) => { draw(ctx, line2(W), span(t, 0.39, 0.54)); place(ctx, art.pole, W * 0.86, 560, 1, span(t, 0.42, 0.62)); place(ctx, art.bird, W * 0.36, 366, 1.2, span(t, 0.42, 0.62)); words(ctx, 'Listening, mostly.', W * 0.2, 740, 84, span(t, 0.58, 0.66)); },
  (ctx, W, t) => { draw(ctx, line3(W), span(t, 0.67, 0.82)); place(ctx, art.walker, W * 0.63, 870, 0.95, span(t, 0.69, 0.92)); words(ctx, 'And then', W * 0.18, 440, 84, span(t, 0.87, 0.94)); words(ctx, 'went on.', W * 0.18, 530, 84, span(t, 0.89, 0.96)); },
];
const perWidth = (f) => { let w, v; return (W) => (W === w ? v : ((w = W), (v = f(W)))); };
const line0 = perWidth((W) => line([[W / 2 - 460, 610], [W / 2 - 200, 584], [W / 2 + 60, 622], [W / 2 + 400, 600], [W + 40, 850]]));
const line1 = perWidth((W) => line([[-40, 850], [W * 0.25, 862], [W * 0.6, 850], [W * 0.85, 800], [W + 40, 380]]));
const line2 = perWidth((W) => line([[-40, 380], [W * 0.2, 388], [W * 0.5, 374], [W * 0.86, 240], [W * 0.95, 300], [W + 40, 870]]));
const line3 = perWidth((W) => line([[-40, 870], [W * 0.3, 884], [W * 0.62, 868], [W + 40, 880]]));

// ---- Page
const view = document.getElementById('view');
const track = document.getElementById('track');
const page = paper(view);
const layers = [0, 1].map(() => document.createElement('canvas').getContext('2d'));
const lenis = still ? null : new Lenis({ lerp: 0.065, wheelMultiplier: 0.8 });
const mouse = [0.5, 0.5], aim = [0.5, 0.5];
addEventListener('pointermove', (e) => { aim[0] = e.clientX / innerWidth; aim[1] = e.clientY / innerHeight; });
let dirty = true, lastKey = '';
function resize() {
  const d = Math.min(devicePixelRatio, 2);
  for (const c of [view, ...layers.map((l) => l.canvas)]) { c.width = innerWidth * d; c.height = innerHeight * d; }
  track.style.height = '1300vh';
  dirty = true;
}
addEventListener('resize', resize); resize();

function frame(now) {
  lenis?.raf(now);
  const t = clamp(scrollY / (track.offsetHeight - innerHeight));
  const arrive = still ? 1 : span(now - start, 300, 3400);
  mouse.forEach((m, i) => { mouse[i] += (aim[i] - m) * 0.04; });
  const unit = view.height / 1000, W = view.width / unit;
  let cam = [0, 0], zoom = 1, lift = 0;
  const key = `${variant}${t.toFixed(6)}${arrive}`;
  const stale = dirty || key !== lastKey;
  if (variant === 'A') {
    ({ cam, zoom } = cameraAt(t, W / 1000));
    if (stale) {
      const c = layers[0], k = unit * zoom;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, view.width, view.height);
      c.setTransform(k, 0, 0, k, view.width / 2 - cam[0] * k, view.height / 2 - cam[1] * k);
      sheetA(c, t, arrive);
      page.upload(0, c.canvas);
      if (dirty) page.upload(1, layers[1].canvas);
    }
  } else {
    const top = CUTS.filter((c) => t >= c + LIFT).length;
    lift = top < CUTS.length ? ease(span(t, CUTS[top], CUTS[top] + LIFT)) : 0;
    if (stale) [top, top + 1].forEach((s, i) => {
      const c = layers[i];
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, view.width, view.height);
      c.setTransform(unit, 0, 0, unit, 0, 0);
      sheetsB[s]?.(c, W, t, arrive);
      page.upload(i, c.canvas);
    });
  }
  dirty = false; lastKey = key;
  page.render({ cam, zoom, lift, mouse, time: still ? 0 : now / 1000, day: t, layers: variant === 'B' ? 1 : 0 });
  requestAnimationFrame(frame);
}
let start;
document.fonts.load(`100px ${FONT}`).then(() => { start = performance.now(); requestAnimationFrame(frame); });

if (import.meta.env.DEV) {
  const bar = document.createElement('div');
  bar.id = 'switch';
  const flip = () => {
    variant = variant === 'A' ? 'B' : 'A';
    history.replaceState(null, '', `?variant=${variant}`);
    label.textContent = `${variant}: ${NAMES[variant]}`; dirty = true;
  };
  const label = Object.assign(document.createElement('span'), { textContent: `${variant}: ${NAMES[variant]}` });
  const button = (text, name) => { const b = Object.assign(document.createElement('button'), { textContent: text, onclick: flip }); b.setAttribute('aria-label', name); return b; };
  bar.append(button('←', 'Previous version'), label, button('→', 'Next version'));
  document.body.append(bar);
  addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') flip(); });
}
