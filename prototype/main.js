// PROTOTYPE, round 13. Question: does the story read either way, oldest or newest first?
// Units: 1000 = one screen height. The page is plain native scroll; only the ink catches up.
import '@fontsource/im-fell-double-pica/400.css';
import { paper } from './paper.js';
import { pull, draw, drawPart, reseed } from './pen.js';
import { chair, crow, walker } from './drawings.js';
import { entries } from './content.js';

const FONT = '"IM Fell Double Pica"'; // the name and the years, in rough ink; all other type is printed clean
const FOCUS = 560; // the pen tips stay near this height on screen
const DROP = 532; // from where the strands reach a drawing down to its feet
const REST = 760; // where the last drawing's feet settle on screen
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x) => Math.min(1, Math.max(0, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);

// ---- The words
const main = document.getElementById('page');
const query = new URLSearchParams(location.search);
const isHome = !query.has('index') && !query.has('read');
let newest = query.has('newest'); // the order follows the reader from page to page
const href = (e) => `?read=${e.slug}${newest ? '&newest' : ''}`;
const inOrder = (list) => (newest ? [...list].reverse() : list);

let years;

function homePage() {
  const now = entries.at(-1), listed = inOrder(entries);
  years = [...new Set(listed.map((e) => e.start.slice(0, 4)))]
    .map((year) => ({ year, entries: listed.filter((e) => e.start.startsWith(year)) }));
  main.className = 'home';
  main.innerHTML = `<h1 class="ink">Luke Jang</h1>
    <p class="side left ink" data-y="690">Data, AI and machine learning. Own what you build.</p>
    <p class="side right" data-y="690"><a class="ink" href="${href(now)}">Now building ${now.title}</a></p>`
    + `<div class="side left" id="order" role="group" aria-label="Order">${['Oldest first', 'Newest first'].map((words, i) => `<button class="ink" aria-pressed="${newest === !!i}">${words}</button>`).join('')}</div>`
    + years.map(({ year, entries }) => `<p class="year side left ink">${year}</p>` + entries.map((e) =>
      `<a class="entry side ${e.kind === 'Work' ? 'right' : 'left'}" href="${href(e)}"><h2 class="ink">${e.title}</h2><p class="by ink">${e.by}, ${e.when}</p><p class="line ink">${e.line}</p></a>`).join('')).join('')
    + `<div class="end"><p class="ink">And then</p><p class="ink">went on.</p></div>
    <p class="links"><a class="ink" href="https://github.com/wkdghdus">GitHub</a> <a class="ink" href="https://www.linkedin.com/in/hoyeonjang/">LinkedIn</a> <a class="ink" href="https://medium.com/@h.lukejang">Medium</a></p>`;
}

function indexPage() {
  main.className = 'sheet';
  main.innerHTML = '<h1 class="ink">Index</h1>' + ['Work', 'Projects', 'Writing'].map((kind) => `<h2 class="ink">${kind}</h2>`
    + inOrder(entries.filter((e) => e.kind === kind)).map((e) => `<a class="row" href="${href(e)}"><span class="ink">${e.title}</span><span class="ink">${e.when}</span></a>`).join('')).join('');
}

function readingPage(slug) {
  const i = entries.findIndex((e) => e.slug === slug), e = entries[i];
  const placeholder = { about: 'About', resume: 'Résumé' }[slug];
  main.className = 'sheet';
  if (!e) { main.innerHTML = `<h1 class="ink">${placeholder}</h1><div class="by"></div><div class="body"><p class="ink">This page is a placeholder for now.</p></div>`; return; }
  const link = (x, words) => x ? `<a class="ink" href="${href(x)}">${words}: ${x.title}</a>` : '<span></span>';
  main.innerHTML = `<h1 class="ink">${e.title}</h1><p class="by ink">${e.by}, ${e.when}</p>
    <div class="body">${e.body.map((p) => `<p class="ink">${p}</p>`).join('')}</div>
    ${e.link ? `<p><a class="ink" href="${e.link}">See the code on GitHub</a></p>` : ''}
    <div class="next">${link(entries[i - 1], 'Before')}${link(entries[i + 1], 'After')}</div>`;
}

if (isHome) homePage(); else if (query.has('index')) indexPage(); else readingPage(query.get('read'));
const home = document.getElementById('home');
home.hidden = isHome;
function menu() {
  home.href = newest ? './?newest' : './';
  for (const a of document.querySelectorAll('nav span a')) a.search = a.search.replace('&newest', '') + (newest ? '&newest' : '');
}
menu();

// ---- The strands and drawings, laid out around the words
const STRANDS = [
  { w: 4, at: 0, wave: 430, phase: 0, reach: 0.35, late: 0, peel: 0 }, // the one the eye follows
  { w: 1.9, at: -16, wave: 610, phase: 1.9, reach: 1, late: 26, peel: 64 },
  { w: 2.8, at: 13, wave: 520, phase: 3.6, reach: 0.8, late: 12, peel: 24 },
  { w: 1.5, at: -31, wave: 760, phase: 5.0, reach: 1.35, late: 58, peel: 104 },
  { w: 1.7, at: 29, wave: 690, phase: 0.8, reach: 1.2, late: 40, peel: 46 },
];
const chairArt = { ...chair(), scale: 0.56 }, crowArt = { ...crow(), scale: 0.82 }, walkerArt = { ...walker(), scale: 0.6 };
let scenes = [], LENGTH = 0, letters = [], mark = null;

// One path per strand: out of the last drawing, down beside the words, and on into the next
function strand({ w, at, wave, phase, reach, late, peel }, i, from, meet, startX, scene, width, lane) {
  const pts = [], end = meet - peel;
  for (let y = from; y < end - 70; y += 46) {
    const open = smooth(span(y, from, from + 340)) * smooth(span(y, meet, meet - 440));
    const settle = (1 - span(y, from, from + 920)) ** 3 * startX;
    pts.push([(settle + at) * (1 - 0.6 * open * (lane !== 0)) + open * (lane + width * reach * Math.sin((y / wave) * 6.283 + phase)), y]);
  }
  const on = scene.into[i].map(([x, y]) => [x * scene.scale, scene.feet + y * scene.scale]);
  const line = pull([...pts, ...on], { w });
  const turn = line.pts.findIndex((q) => q[1] > end);
  return { ...line, late, turn: turn < 0 ? line.pts.length : turn };
}

function layHome(u) {
  const narrow = innerWidth < 820, half = innerWidth / u / 2;
  main.style.setProperty('--col', `${narrow ? innerWidth / 2 + 88 * u - 22 : Math.min(330, innerWidth / 2 - 255 * u - 28)}px`);
  const put = (el, y) => { el.style.top = `${y * u}px`; return y + el.offsetHeight / u; };
  main.querySelectorAll('[data-y]').forEach((el, i) => put(el, narrow ? 680 + i * 85 : +el.dataset.y));
  const yearEls = main.querySelectorAll('.year'), entryEls = [...main.querySelectorAll('.entry')];
  reseed(7);
  let from = 600, startX = narrow ? [-170, -190, -160, -205, -185] : [0, -120, 90, -200, 190], y = narrow ? 835 : 820;
  scenes = years.map((group, g) => {
    // words first: each side of the strands fills on its own, and the drawing waits for both
    let left = put(yearEls[g], y) + 90;
    if (g === 0) left = put(document.getElementById('order'), left - 72) + 90;
    let right = y + 10, last = y;
    for (const el of entryEls.splice(0, group.entries.length)) {
      if (narrow) { last = left = put(el, left) + 110; continue; }
      const isLeft = el.classList.contains('left'), top = Math.max(isLeft ? left : right, last + 150);
      const bottom = put(el, top); last = top;
      if (isLeft) left = bottom + 110; else right = bottom + 110;
    }
    const art = g === years.length - 1 ? walkerArt : [chairArt, crowArt][g % 2];
    const meet = Math.max(left, right, from + 780) + (narrow ? 250 : 130);
    const s = { ...art, top: from, meet, feet: meet + DROP };
    s.lines = STRANDS.map((k, i) => strand(k, i, from, meet, startX[i], s, narrow ? 34 : 165, narrow ? 34 + 30 - half + 6 : 0));
    from = s.feet - 6; startX = narrow ? [0, -80, 60, -120, 110] : [0, -150, 120, -260, 230]; y = s.feet + (narrow ? 330 : 300);
    return s;
  });
  const feet = scenes.at(-1).feet;
  LENGTH = feet - REST;
  put(main.querySelector('.end'), feet - 262); put(main.querySelector('.links'), feet + 120);
  main.style.height = `${(LENGTH + 1000) * u}px`;
}

// Where the browser put each line of text, so the pen can write it in the same place
function readLetters(u) {
  const probe = document.createElement('canvas').getContext('2d'), range = document.createRange();
  const base = main.getBoundingClientRect();
  letters = [...main.querySelectorAll('.ink')].flatMap((el) => {
    const node = el.firstChild, css = getComputedStyle(el), size = parseFloat(css.fontSize), rows = [];
    const face = `${css.fontWeight} SIZE ${css.fontFamily}`;
    probe.font = face.replace('SIZE', css.fontSize);
    const ascent = probe.measureText('x').fontBoundingBoxAscent;
    for (const word of node.data.matchAll(/[^\s-]+-*|-+/g)) { // a line may also break after a hyphen
      range.setStart(node, word.index); range.setEnd(node, word.index + word[0].length);
      const r = range.getClientRects()[0], row = rows.at(-1);
      if (row && Math.abs(row.top - r.top) < 3) row.text += (/\s/.test(node.data[word.index - 1]) ? ' ' : '') + word[0];
      else rows.push({ top: r.top, text: word[0], x: (r.left - innerWidth / 2) / u, y: (r.top - base.top + ascent) / u, size: size / u, face, clean: !css.fontFamily.includes('IM Fell'), flips: isHome && !el.closest('h1, [data-y]') });
    }
    return rows;
  });
  const chosen = main.querySelector('[aria-pressed=true]')?.getBoundingClientRect();
  if (chosen) { // a stroke of the pen under the order being read
    const a = (chosen.left - innerWidth / 2) / u, b = a + chosen.width / u, y = (chosen.bottom - base.top) / u - 5;
    mark = pull([[a - 5, y + 2], [a + (b - a) * 0.4, y - 1], [b + 7, y + 1]], { w: 4.2 });
  }
}

function write(ctx, { text, x, y, size, face, clean }, p, fade) {
  ctx.font = face.replace('SIZE', `${size}px`);
  ctx.fillStyle = clean ? '#00f' : '#000'; // blue tells the paper to leave these letters alone
  ctx.globalAlpha = fade;
  if (p >= 1) {
    ctx.fillText(text, x, y);
    ctx.globalAlpha = 1; ctx.fillStyle = '#000'; return;
  }
  [...text].forEach((ch, i) => {
    ctx.globalAlpha = fade * clamp(p * 1.9 - (i / text.length) * 0.9);
    ctx.fillText(ch, x + ctx.measureText(text.slice(0, i + 1)).width - ctx.measureText(ch).width, y);
  });
  ctx.globalAlpha = 1; ctx.fillStyle = '#000';
}

function ink(ctx, scroll, cam, arrive, again) {
  const reach = Math.max(scroll + FOCUS, 600 + 110 * span(arrive, 0.6, 1));
  const tip = 600 + (reach - 600) * smooth(again); // after a change of order the pen starts over from the top
  for (const row of letters) {
    if (row.y < cam - 20 || row.y - row.size > cam + 1000) continue;
    const p = Math.min(arrive, row.flips ? again : 1, isHome && row.y > 1000 ? Math.max(span(scroll + 960, row.y, row.y + 130), +(scroll > LENGTH - 5)) : 1);
    const fade = span(row.y - row.size * 0.4 - cam, 55, 100); // gone before it reaches the menu
    if (p > 0 && fade > 0) write(ctx, row, p, fade);
  }
  if (mark && cam < 1000) drawPart(ctx, mark, Math.ceil(mark.pts.length * Math.min(again, span(arrive, 0.6, 1))));
  for (const s of scenes) {
    if (cam + 1000 < s.top || cam > s.feet + 100) continue;
    const u = tip - s.meet; // how far the page has moved since the strands got here
    s.lines.forEach((l, i) => {
      const y = tip - l.late * clamp((s.meet - tip) / 300);
      const n = l.pts.findIndex((q) => q[1] > y);
      const woven = n < 0 ? l.turn : Math.min(n, l.turn);
      drawPart(ctx, l, u <= 0 ? woven : Math.ceil(l.turn + (l.pts.length - l.turn) * span(u, 0, 300 + i * 22)));
    });
    ctx.save(); ctx.translate(0, s.feet); ctx.scale(s.scale, s.scale); draw(ctx, s.art, span(u, -50, 325)); ctx.restore();
  }
}

// ---- Drawing it
const view = document.getElementById('view');
const page = paper(view);
const ctx = document.createElement('canvas').getContext('2d');
let lastKey = '';
function resize() {
  const d = Math.min(devicePixelRatio, 2), u = innerHeight / 1000;
  for (const c of [view, ctx.canvas]) { c.width = innerWidth * d; c.height = innerHeight * d; }
  document.documentElement.style.setProperty('--u', `${u}px`);
  if (isHome) layHome(u); else LENGTH = Math.max(1, main.offsetHeight / u - 1000);
  readLetters(u);
  lastKey = '';
}

let turned = -Infinity;
function turn(e) {
  if (e.target.getAttribute('aria-pressed') !== 'false') return;
  newest = !newest;
  history.replaceState(null, '', newest ? '?newest' : location.pathname);
  homePage(); menu(); resize(); listen();
  main.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
  turned = performance.now();
}
function listen() { document.getElementById('order')?.addEventListener('click', turn); }
listen();

let start, inkAt = null, before = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const at = Math.min(LENGTH, Math.max(0, scrollY / innerHeight * 1000));
  const dt = Math.min(50, now - before); before = now;
  inkAt = inkAt === null || still ? at : inkAt + (at - inkAt) * (1 - Math.exp(-dt / 190));
  if (Math.abs(at - inkAt) < 0.05) inkAt = at;
  const arrive = still ? 1 : isHome ? span(now - start, 300, 3400) : span(now - start, 0, 700);
  const again = still ? 1 : span(now - turned, 0, 1100);
  const key = [at, inkAt, arrive, again].join();
  const k = view.height / 1000;
  const cam = Math.round(at * k) / k; // whole pixels, so the paper grain never shimmers
  if (key !== lastKey) {
    lastKey = key;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, view.width, view.height);
    ctx.setTransform(k, 0, 0, k, view.width / 2, -cam * k);
    ink(ctx, inkAt, cam, arrive, again);
    page.ink(ctx.canvas);
  }
  page.light(cam, at / LENGTH, still ? 12 : 12 + now / 1000, isHome ? 1 : 0.25);
}
Promise.all([FONT, getComputedStyle(document.body).fontFamily].map((f) => document.fonts.load(`20px ${f}`))).then(() => {
  addEventListener('resize', resize); resize();
  start = performance.now(); requestAnimationFrame(frame);
});
