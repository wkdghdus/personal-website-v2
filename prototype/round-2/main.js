// PROTOTYPE, round 2. Question: does one vertical page, with a fixed focal point and
// sheets that uncover each other, feel like a website and keep the calm of round 1?
// Units: 1000 = one screen height. Paper moves 1:1 with native scroll; only the ink lags a little.
import '@fontsource/im-fell-double-pica/400.css';
import { paper } from './paper.js';
import { stroke, draw, drawTo } from './pen.js';
import { chair, crow, walker } from './drawings.js';

const FONT = '"IM Fell Double Pica"';
const FOCUS = 560; // the pen tip stays at this height on screen
const FEET = 1130; // where each drawing stands on its sheet
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x) => Math.min(1, Math.max(0, x));
const span = (t, a, b) => clamp((t - a) / (b - a));

// A sheet creeps while its drawing forms, then scrolls normally. u = 0 when it is fully uncovered.
const creep = (u) => {
  const x = clamp((u - 600) / 400);
  return 0.2 * (u + 1000) + 0.8 * (400 * (x ** 3 - x ** 4 / 2) + Math.max(0, u - 1000));
};
const thread = (from, to) => {
  const pts = [[0, from]];
  for (let y = from + 90, i = 1; y < to - 60; y += 90, i++) pts.push([24 * Math.sin(i * 1.7) + 12 * Math.sin(i * 0.6), y]);
  return stroke([...pts, [0, to]], { w: 3.8, wobble: 2, sharp: 0 });
};
const drawingSheet = (art, scale, text, { height = 2100, x = 90, y = 1400, from = 1290 } = {}) => {
  const line = thread(FEET + 58 * scale, height + 10);
  return {
    height, cam: creep,
    ink(ctx, u) {
      ctx.save(); ctx.translate(0, FEET); ctx.scale(scale, scale); draw(ctx, art, span(u, -620, 640)); ctx.restore();
      const tip = creep(u) + FOCUS;
      drawTo(ctx, line, tip);
      text.forEach((row, i) => words(ctx, row, x, y + i * 88, 84, span(tip, from + i * 40, from + 190 + i * 40)));
    },
  };
};
const first = thread(640, 1510);
const sheets = [
  { start: 0, height: 1500, cam: (u) => u, ink(ctx, u, arrive) { words(ctx, 'Luke Jang', -478, 520, 250, arrive); drawTo(ctx, first, 640 + Math.max(110 * span(arrive, 0.6, 1), u + FOCUS - 640)); } },
  { start: 1500, ...drawingSheet(chair(), 0.92, ['Someone was', 'sitting here.']) },
  { start: 4040, ...drawingSheet(crow(), 1.65, ['Listening, mostly.'], { y: 1500, from: 1370 }) },
  { start: 6580, ...drawingSheet(walker(), 0.95, ['And then', 'went on.'], { x: -620, y: 700, from: 720 }) },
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
