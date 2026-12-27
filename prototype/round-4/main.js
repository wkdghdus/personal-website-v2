// PROTOTYPE, round 4. Question: on one still sheet of book paper, with every strand running
// unbroken from one drawing into the next, is the line alone enough to carry the page?
// Units: 1000 = one screen height. Native scroll; the page slows while a drawing forms.
import '@fontsource/im-fell-double-pica/400.css';
import { paper } from './paper.js';
import { pull, draw, drawPart } from './pen.js';
import { chair, crow, walker } from './drawings.js';

const FONT = '"IM Fell Double Pica"';
const FOCUS = 560; // the pen tips stay near this height on screen
const DROP = 532; // from where the strands reach a drawing down to its feet
const GAP = 920; // from one drawing's feet to where the strands reach the next
const HOLD = 1170, SLOW = 0.2, BRAKE = 300, RELEASE = 400, FINISH = 1290; // scroll distances
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x) => Math.min(1, Math.max(0, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);

// ---- The page, top to bottom
const STRANDS = [
  { w: 4, at: 0, wave: 430, phase: 0, reach: 0.35, late: 0, peel: 0 }, // the one the eye follows
  { w: 1.9, at: -16, wave: 610, phase: 1.9, reach: 1, late: 26, peel: 64 },
  { w: 2.8, at: 13, wave: 520, phase: 3.6, reach: 0.8, late: 12, peel: 24 },
  { w: 1.5, at: -31, wave: 760, phase: 5.0, reach: 1.35, late: 58, peel: 104 },
  { w: 1.7, at: 29, wave: 690, phase: 0.8, reach: 1.2, late: 40, peel: 46 },
];
const scenes = [
  { ...chair(), scale: 0.56, text: ['Someone was', 'sitting here.'], x: 290, y: 320, from: 240 },
  { ...crow(), scale: 0.82, text: ['Listening, mostly.'], x: 290, y: 320, from: 240 },
  { ...walker(), scale: 0.6, text: ['And then', 'went on.'], x: -430, y: -220, from: -490 },
];
// One path per strand: out of the last drawing, through the weave, and on into the next
function strand({ w, at, wave, phase, reach, late, peel }, i, from, meet, startX, scene, width) {
  const pts = [], end = meet - peel;
  for (let y = from; y < end - 70; y += 46) {
    const k = (y - from) / (meet - from), open = k < 0.5 ? Math.sin(Math.PI * k) ** 0.8 : Math.sin(Math.PI * k) ** 1.5;
    const settle = (1 - k) ** 3 * startX + (1 - (1 - k) ** 3) * at;
    pts.push([settle + open * width * reach * Math.sin((y / wave) * 6.283 + phase), y]);
  }
  const on = scene.into[i].map(([x, y]) => [x * scene.scale, scene.feet + y * scene.scale]);
  const line = pull([...pts, ...on], { w });
  const turn = line.pts.findIndex((q) => q[1] > end);
  return { ...line, late, turn: turn < 0 ? line.pts.length : turn };
}
let from = 600, startX = [0, -120, 90, -200, 190], width = 190, meet = 1500;
for (const s of scenes) {
  s.top = from; s.meet = meet; s.feet = meet + DROP;
  s.lines = STRANDS.map((k, i) => strand(k, i, from, meet, startX[i], s, width));
  from = s.feet - 6; meet = s.feet + GAP; startX = [0, -150, 120, -260, 230]; width = 165;
}

// ---- Scroll distance -> page position. Full speed between drawings, a fifth of it while one forms.
const STEP = 2, path = [0];
const go = (speed) => path.push(path.at(-1) + speed * STEP);
const ramp = (a, b, length) => { for (let d = 0; d < length; d += STEP) go(a + (b - a) * smooth((d + STEP / 2) / length)); };
scenes.forEach((s, i) => {
  while (s.meet - path.at(-1) - FOCUS > BRAKE * (1 + SLOW) / 2) go(1);
  ramp(1, SLOW, BRAKE);
  s.arrive = path.length * STEP;
  const last = i === scenes.length - 1;
  for (let d = 0; d < (last ? FINISH : HOLD); d += STEP) go(SLOW);
  if (!last) ramp(SLOW, 1, RELEASE);
});
const LENGTH = (path.length - 1) * STEP;
const pageAt = (scroll) => { const i = Math.min(path.length - 2, Math.floor(scroll / STEP)); return path[i] + (path[i + 1] - path[i]) * (scroll / STEP - i); };

function words(ctx, text, x, y, size, p) {
  if (p <= 0) return;
  ctx.font = `${size}px ${FONT}`;
  [...text].forEach((ch, i) => {
    ctx.globalAlpha = clamp(p * 1.9 - (i / text.length) * 0.9);
    ctx.fillText(ch, x + ctx.measureText(text.slice(0, i + 1)).width - ctx.measureText(ch).width, y);
  });
  ctx.globalAlpha = 1;
}

function ink(ctx, scroll, cam, arrive) {
  const tip = Math.max(pageAt(scroll) + FOCUS, 600 + 110 * span(arrive, 0.6, 1));
  if (cam < 700) words(ctx, 'Luke Jang', -230, 500, 120, arrive);
  for (const s of scenes) {
    if (cam + 1000 < s.top || cam > s.feet + 480) continue;
    const u = scroll - s.arrive;
    s.lines.forEach((l, i) => {
      const y = tip - l.late * clamp((s.meet - tip) / 300);
      const n = l.pts.findIndex((q) => q[1] > y);
      const woven = n < 0 ? l.turn : Math.min(n, l.turn);
      drawPart(ctx, l, u <= 0 ? woven : Math.ceil(l.turn + (l.pts.length - l.turn) * span(u, 0, 810 + i * 70)));
    });
    ctx.save(); ctx.translate(0, s.feet); ctx.scale(s.scale, s.scale); draw(ctx, s.art, span(u, 140, 1190)); ctx.restore();
    s.text.forEach((row, i) => words(ctx, row, s.x, s.feet + s.y + i * 50, 46, span(tip, s.feet + s.from + i * 30, s.feet + s.from + 150 + i * 30)));
  }
}

// ---- Drawing it
const view = document.getElementById('view');
const print = paper(view);
const ctx = document.createElement('canvas').getContext('2d');
let lastKey = '';
function resize() {
  const d = Math.min(devicePixelRatio, 2);
  for (const c of [view, ctx.canvas]) { c.width = innerWidth * d; c.height = innerHeight * d; }
  document.getElementById('track').style.height = `${(LENGTH + 1000) * innerHeight / 1000}px`;
  lastKey = '';
}
addEventListener('resize', resize); resize();

let start, inkAt = null, before = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const at = Math.min(LENGTH, Math.max(0, scrollY / innerHeight * 1000));
  const dt = Math.min(50, now - before); before = now;
  inkAt = inkAt === null || still ? at : inkAt + (at - inkAt) * (1 - Math.exp(-dt / 110));
  if (Math.abs(at - inkAt) < 0.05) inkAt = at;
  const arrive = still ? 1 : span(now - start, 300, 3400);
  const key = [at, inkAt, arrive].join();
  if (key === lastKey) return; // a still page costs nothing
  lastKey = key;
  const k = view.height / 1000;
  const cam = Math.round(pageAt(at) * k) / k; // whole pixels, so the paper grain never shimmers
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, view.width, view.height);
  ctx.setTransform(k, 0, 0, k, view.width / 2, -cam * k);
  ink(ctx, inkAt, cam, arrive);
  print(ctx.canvas, cam);
}
document.fonts.load(`100px ${FONT}`).then(() => { start = performance.now(); requestAnimationFrame(frame); });
