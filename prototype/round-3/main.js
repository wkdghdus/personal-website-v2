// PROTOTYPE, round 3. Question: with half-size drawings, a pen that has weight, five woven strands
// and stronger light, does the page breathe and feel hand-made?
// Units: 1000 = one screen height. Paper moves 1:1 with native scroll; only the ink lags a little.
import '@fontsource/im-fell-double-pica/400.css';
import { paper } from './paper.js';
import { pull, draw, drawTo } from './pen.js';
import { chair, crow, walker } from './drawings.js';

const FONT = '"IM Fell Double Pica"';
const FOCUS = 560; // the pen tip stays at this height on screen
const FEET = 1180; // where each drawing stands on its sheet
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x) => Math.min(1, Math.max(0, x));
const span = (t, a, b) => clamp((t - a) / (b - a));

// A sheet creeps while its drawing forms, then scrolls normally. u = 0 when it is fully uncovered.
const creep = (u) => {
  const x = clamp((u - 600) / 400);
  return 0.2 * (u + 1000) + 0.8 * (400 * (x ** 3 - x ** 4 / 2) + Math.max(0, u - 1000));
};
// Five strands of different weights. They meet at the sheet's edge, so each carries on across it.
const STRANDS = [
  { w: 4, at: 0, wave: 430, phase: 0, reach: 0.35 }, // the one the eye follows
  { w: 1.9, at: -16, wave: 610, phase: 1.9, reach: 1 },
  { w: 2.8, at: 13, wave: 520, phase: 3.6, reach: 0.8 },
  { w: 1.5, at: -31, wave: 760, phase: 5.0, reach: 1.35 },
  { w: 1.7, at: 29, wave: 690, phase: 0.8, reach: 1.2 },
];
function strands(from, to, starts, width = 165) {
  return STRANDS.map(({ w, at, wave, phase, reach }, i) => {
    const pts = [];
    for (let y = from; y < to; y += 46) {
      const k = (y - from) / (to - from), open = Math.sin(Math.PI * k) ** 0.8;
      const settle = (1 - k) ** 3 * starts[i] + (1 - (1 - k) ** 3) * at;
      pts.push([settle + open * width * reach * Math.sin((y / wave) * 6.283 + phase), y]);
    }
    return Object.assign(pull([...pts, [at, to], [at, to + 30]], { w }), { late: [0, 26, 12, 58, 40][i] });
  });
}
const flow = (ctx, set, tip) => set.forEach((s) => drawTo(ctx, s, tip - s.late));
const drawingSheet = ({ into, art, bundle }, scale, text, { x = 290, y = 1500, from = 1420 } = {}) => {
  const height = 2100;
  const out = strands(FEET - 2, height, [0, -150, 120, -260, 230]);
  return {
    height, cam: creep,
    ink(ctx, u) {
      ctx.save(); ctx.translate(0, FEET); ctx.scale(scale, scale);
      into.forEach((s, i) => { const held = s.held ??= s.pts.findIndex((q) => q[1] > s.pts[0][1] + bundle) / s.pts.length; draw(ctx, [s], held * span(u, -760, -570) + (1 - held) * span(u, -570 + i * 25, 260 + i * 70)); });
      draw(ctx, art, span(u, -430, 620));
      ctx.restore();
      const tip = creep(u) + FOCUS;
      flow(ctx, out, tip);
      text.forEach((row, i) => words(ctx, row, x, y + i * 50, 46, span(tip, from + i * 30, from + 150 + i * 30)));
    },
  };
};
const first = strands(600, 1500, [0, -120, 90, -200, 190], 190);
const sheets = [
  { start: 0, height: 1500, cam: (u) => u, ink(ctx, u, arrive) { words(ctx, 'Luke Jang', -230, 500, 120, arrive); flow(ctx, first, 600 + Math.max(110 * span(arrive, 0.6, 1), u + FOCUS - 600)); } },
  { start: 1500, ...drawingSheet(chair(), 0.56, ['Someone was', 'sitting here.']) },
  { start: 4040, ...drawingSheet(crow(), 0.82, ['Listening, mostly.']) },
  { start: 6580, ...drawingSheet(walker(), 0.6, ['And then', 'went on.'], { x: -430, y: 960, from: 690 }) },
];
const LENGTH = 7300;

function words(ctx, text, x, y, size, p) {
  if (p <= 0) return;
  ctx.font = `${size}px ${FONT}`;
  [...text].forEach((ch, i) => {
    ctx.globalAlpha = clamp(p * 1.9 - (i / text.length) * 0.9);
    ctx.fillText(ch, x + ctx.measureText(text.slice(0, i + 1)).width - ctx.measureText(ch).width, y);
  });
  ctx.globalAlpha = 1;
}

const view = document.getElementById('view');
const page = paper(view);
const layers = [0, 1].map(() => document.createElement('canvas').getContext('2d'));
const mouse = [0.5, 0.5], aim = [0.5, 0.5];
addEventListener('pointermove', (e) => { aim[0] = e.clientX / innerWidth; aim[1] = e.clientY / innerHeight; });
let lastKey = '';
function resize() {
  const d = Math.min(devicePixelRatio, 2);
  for (const c of [view, ...layers.map((l) => l.canvas)]) { c.width = innerWidth * d; c.height = innerHeight * d; }
  document.getElementById('track').style.height = `${(LENGTH + 1000) * innerHeight / 1000}px`;
  lastKey = '';
}
addEventListener('resize', resize); resize();

let start, inkAt = null, before = 0;
function frame(now) {
  const at = Math.min(LENGTH, Math.max(0, scrollY / innerHeight * 1000));
  const dt = Math.min(50, now - before); before = now;
  inkAt = inkAt === null || still ? at : inkAt + (at - inkAt) * (1 - Math.exp(-dt / 110));
  if (Math.abs(at - inkAt) < 0.05) inkAt = at;
  const arrive = still ? 1 : span(now - start, 300, 3400);
  mouse.forEach((m, i) => { mouse[i] += (aim[i] - m) * 0.04; });

  const top = sheets.findIndex((s) => s.height - s.cam(at - s.start) > -40);
  const front = sheets[top], back = sheets[top + 1];
  const CamF = front.cam(at - front.start);
  const Edge = back ? front.height - CamF : 9999;
  const CamB = back ? back.cam(Math.max(-1000, at - back.start)) : 0;
  const key = [at, inkAt, arrive].join();
  if (key !== lastKey) {
    const k = view.height / 1000;
    [[front, CamF], [back, CamB]].forEach(([s, cam], i) => {
      const c = layers[i];
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, view.width, view.height);
      c.setTransform(k, 0, 0, k, view.width / 2, -cam * k);
      if (i === 0 || (s && Edge < 1040)) s.ink(c, inkAt - s.start, arrive);
      page.upload(i, c.canvas);
    });
  }
  lastKey = key;
  page.render({ mouse, Time: still ? 0 : now / 1000, Day: at / LENGTH, Edge, CamF, CamB });
  requestAnimationFrame(frame);
}
document.fonts.load(`100px ${FONT}`).then(() => { start = performance.now(); requestAnimationFrame(frame); });
