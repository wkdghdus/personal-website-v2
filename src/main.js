// Units: 1000 = one screen height. The page is plain native scroll; only the ink catches up.
import '@fontsource/im-fell-double-pica/400.css';
import { paper } from './paper.js';
import { pull, draw, drawPart, reseed } from './pen.js';
import { seoul, middlesex, toronto } from './drawings.js';
import { entries, places } from '../content/entries.js';
import { markdown, inline } from './markdown.js';
import swe from '../content/resumes/swe.md?raw';
import data from '../content/resumes/data.md?raw';
import aiMl from '../content/resumes/ai-ml.md?raw';

const FONT = '"IM Fell Double Pica"'; // the name and the years, in rough ink; all other type is printed clean
const TOP = 1050; // the pen first touches the paper here, below the opening screen
const FOCUS = 560; // the pen tips stay near this height on screen
const LEAD = 400; // how much lower they start, so the line is there before the first words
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
let newest = !query.has('oldest'); // the order follows the reader from page to page
const href = (e) => `?read=${e.slug}${newest ? '' : '&oldest'}`;
const inOrder = (list) => (newest ? [...list].reverse() : list);

const credit = (e) => `<div class="by"><p class="ink">${e.by}</p><p class="ink">${e.when}</p></div>`; // what it was, then when

const choice = (label, options, chosen) => `<div class="choice" role="group" aria-label="${label}">${options.map(([value, words]) => `<button class="ink" value="${value}" aria-pressed="${value === chosen}">${words}</button>`).join('')}</div>`;

let years;

function homePage() {
  const listed = inOrder(entries);
  years = [...new Set(listed.map((e) => e.start.slice(0, 4)))]
    .map((year) => ({ year, entries: listed.filter((e) => e.start.startsWith(year)) }));
  main.className = 'home';
  main.innerHTML = `<h1 class="ink">Luke Jang</h1>
    <div class="side left tag"><p class="ink">Data, AI and ML</p><p class="ink">Own what you build</p></div>
    <div class="side right roles"><p class="ink">CS at Western University</p><p class="ink">Previously Data Engineer at TD</p></div>
    <p class="press">Scroll down</p>`
    + `<div class="side left" id="order">${choice('Order', [['newest', 'Newest first'], ['oldest', 'Oldest first']], newest ? 'newest' : 'oldest')}</div>`
    + years.map(({ year, entries }) => `<p class="year side left ink">${year}</p>` + entries.map((e) =>
      `<a class="entry side ${e.kind === 'Work' ? 'right' : 'left'}" href="${href(e)}"><h2 class="ink">${e.title}</h2>${credit(e)}<p class="line ink">${e.line}</p></a>`).join('') + `<p class="press place">${places[year].join('<br>')}</p>`).join('')
    + `<p class="links"><a class="ink" href="https://github.com/wkdghdus">GitHub</a> <a class="ink" href="https://www.linkedin.com/in/hoyeonjang/">LinkedIn</a> <a class="ink" href="https://medium.com/@h.lukejang">Medium</a></p>`;
}

function indexPage() {
  main.className = 'sheet';
  main.innerHTML = '<h1 class="ink">Index</h1>' + ['Work', 'Projects', 'Writing'].filter((kind) => entries.some((e) => e.kind === kind)).map((kind) => `<h2 class="ink">${kind}</h2>`
    + inOrder(entries.filter((e) => e.kind === kind)).map((e) => `<a class="row" href="${href(e)}"><span class="ink">${e.title}</span><span class="ink">${e.when}</span></a>`).join('')).join('');
}

const FULL = import.meta.glob('../content/full/*.md', { query: '?raw', import: 'default' }); // each is fetched only when its page is read
const PICTURES = import.meta.glob('../content/full/*.svg', { query: '?url', import: 'default', eager: true });

// The story, the way to its neighbours, then the full text for whoever wants it
async function readingPage(slug) {
  const i = entries.findIndex((e) => e.slug === slug), e = entries[i];
  main.className = 'sheet';
  const link = (x, words) => x ? `<a class="ink" href="${href(x)}">${words}: ${x.title}</a>` : '<span></span>';
  const next = `<div class="next">${link(entries[i - 1], 'Before')}${link(entries[i + 1], 'After')}</div>`;
  const full = markdown(await FULL[`../content/full/${slug}.md`](), PICTURES);
  main.innerHTML = `<h1 class="ink">${e.title}</h1>${credit(e)}
    <div class="body">${e.body.map((p) => p.startsWith('## ') ? `<h2>${inline(p.slice(3))}</h2>` : `<p>${inline(p)}</p>`).join('')}</div>
    ${e.link ? `<p><a class="ink" href="${e.link}">See the code on GitHub</a></p>` : ''}
    ${next}
    <div class="full"><h2 class="ink">In detail</h2>${full}</div>
    ${next}`;
  for (const picture of main.querySelectorAll('img')) picture.addEventListener('load', resize); // it pushes the words below it down
}

// Each résumé is a plain text file in resumes/: ## section, ### role or [project](its page here), - point, **bold**
const RESUMES = [['swe', 'SWE', swe], ['data', 'Data', data], ['ai-ml', 'AI/ML', aiMl]];
let resume = query.get('for') ?? 'swe';
const inked = (text) => text.split('**').map((t, i) => t && (i % 2 ? `<b class="ink">${t}</b>` : `<span class="ink">${t}</span>`)).join('');

function resumeBlock(block) {
  const lines = block.split('\n');
  if (block.startsWith('## ')) return `<h2 class="ink">${block.slice(3)}</h2>`;
  if (!block.startsWith('### ')) return lines.map((l) => `<p class="plain">${inked(l)}</p>`).join('');
  const [, title, slug] = lines[0].match(/^### \[?([^\]]+)\]?(?:\((.+)\))?$/);
  const points = lines.filter((l) => l.startsWith('- '));
  return `<h3>${slug ? `<a class="ink" href="${href({ slug })}">${title}</a>` : `<span class="ink">${title}</span>`}</h3>
    ${lines.slice(1, lines.length - points.length).map((l) => `<p class="ink">${l}</p>`).join('')}
    ${points.length ? `<ul>${points.map((l) => `<li><i class="ink" aria-hidden="true">•</i>${inked(l.slice(2))}</li>`).join('')}</ul>` : ''}`;
}

function resumePage() {
  main.className = 'sheet resume';
  main.innerHTML = `<h1 class="ink">Résumé</h1>${choice('Kind of résumé', RESUMES, resume)}`
    + RESUMES.find(([key]) => key === resume)[2].trim().split('\n\n').map(resumeBlock).join('');
}

function aboutPage() {
  const contacts = [['Email', 'h.lukejang@gmail.com', 'mailto:h.lukejang@gmail.com'], ['LinkedIn', 'hoyeonjang', 'https://www.linkedin.com/in/hoyeonjang/'],
    ['GitHub', 'wkdghdus', 'https://github.com/wkdghdus'], ['Medium', '@h.lukejang', 'https://medium.com/@h.lukejang']];
  main.className = 'sheet about';
  main.innerHTML = `<h1 class="ink">About</h1>
    <div class="body"><p class="ink">I’m Hoyeon Luke Jang, a computer science student at Western University. I work on data and AI systems: the pipelines that feed them, the retrieval that grounds them, and the monitoring that keeps them running. I spent 2026 as a data engineer intern at TD Bank in Toronto, and before that I built AI agents at Archisketch in Seoul.</p></div>
    <h2 class="ink">Contact</h2>
    ${contacts.map(([where, name, to]) => `<a class="row" href="${to}"><span class="ink">${where}</span><span class="ink">${name}</span></a>`).join('')}`;
}

const read = query.get('read');
if (isHome) homePage(); else if (query.has('index')) indexPage();
else if (read === 'resume') resumePage(); else if (read === 'about') aboutPage(); else await readingPage(read);
const home = document.getElementById('home');
home.hidden = isHome;
if (isHome) home.addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); });
function menu() {
  home.href = newest ? './' : './?oldest';
  for (const a of document.querySelectorAll('nav span a')) a.search = a.search.replace('&oldest', '') + (newest ? '' : '&oldest');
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
const DRAWINGS = { 2024: { ...seoul(), scale: 0.6 }, 2025: { ...middlesex(), scale: 0.6 }, 2026: { ...toronto(), scale: 0.6 } };
let scenes = [], LENGTH = 0, letters = [], mark = null;

// Points of a drawing, and any widths they carry, in the units of the page
const onPage = (points, { scale, feet }, squeeze = 1) => points.map(([x, y, w]) => [x * scale * squeeze, feet + y * scale, w && w * scale]);

// One path per strand: out of the last drawing, down beside the words, and on into the next
function strand({ w, at, wave, phase, reach, late, peel }, i, from, meet, lead, scene, width, lane) {
  const pts = [...lead], end = meet - peel, [leadX, leadY] = lead.at(-1), startX = leadX - at;
  for (let y = leadY + 60; y < end - 70; y += 46) {
    const open = smooth(span(y, from, from + 340)) * smooth(span(y, meet, meet - 440));
    const settle = (1 - span(y, from, from + 920)) ** 3 * startX;
    pts.push([(settle + at) * (1 - 0.6 * open * (lane !== 0)) + open * (lane + width * reach * Math.sin((y / wave) * 6.283 + phase)), y]);
  }
  const on = onPage(scene.into[i], scene);
  const line = pull([...pts, ...on], { w });
  const turn = line.pts.findIndex((q) => q[1] > end);
  return { ...line, late, turn: turn < 0 ? line.pts.length : turn };
}

function layHome(u) {
  const narrow = matchMedia('(max-width: 959px), (max-aspect-ratio: 5/4)').matches, // same as page.css
     half = innerWidth / u / 2;
  main.style.setProperty('--col', `${narrow ? innerWidth / 2 + 88 * u - 22 : Math.min(330, innerWidth / 2 - 255 * u - 28)}px`);
  const put = (el, y) => { el.style.top = `${y * u}px`; return y + el.offsetHeight / u; };
  const tagEnd = put(main.querySelector('.tag'), narrow ? 650 : 690);
  put(main.querySelector('.roles'), narrow ? tagEnd + 18 : 690);
  const yearEls = main.querySelectorAll('.year'), entryEls = [...main.querySelectorAll('.entry')], placeEls = main.querySelectorAll('.place');
  reseed(7);
  const lane = narrow ? 34 + 30 - half + 6 : 0;
  let from = TOP, leads = STRANDS.map(() => [[lane, TOP]]), y = 1130; // the first screen is left to the name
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
    const meet = Math.max(left, right, y + 480) + (narrow ? 250 : 130);
    const s = { ...DRAWINGS[group.year], top: from, meet, feet: meet + DROP };
    s.lines = STRANDS.map((k, i) => strand(k, i, from, meet, leads[i], s, narrow ? 34 : 165, lane));
    put(placeEls[g], s.feet + (!narrow ? 16 : g < years.length - 1 ? 170 : 56)); // beside the drawing, or on a phone below where the strands cross
    from = s.feet - 6; leads = s.out.map((points, i) => onPage(points, s, narrow && i ? 0.45 : 1)); y = s.feet + (narrow ? 330 : 300);
    return s;
  });
  const feet = scenes.at(-1).feet;
  LENGTH = feet - REST;
  put(main.querySelector('.links'), feet + (narrow ? 165 : 120));
  main.style.height = `${(LENGTH + 1000) * u}px`;
}

// Where the browser put each line of text, so the pen can write it in the same place
function readLetters(u) {
  const probe = document.createElement('canvas').getContext('2d'), range = document.createRange();
  const base = main.getBoundingClientRect();
  const at = (row) => [row.text, row.x.toFixed(1), row.y.toFixed(1)].join(), before = new Set(letters.map(at));
  letters = [...main.querySelectorAll('.ink')].flatMap((el) => {
    const node = el.firstChild, css = getComputedStyle(el), size = parseFloat(css.fontSize), rows = [];
    const face = `${css.fontStyle} ${css.fontWeight} SIZE ${css.fontFamily}`;
    probe.font = face.replace('SIZE', css.fontSize);
    const ascent = probe.measureText('x').fontBoundingBoxAscent;
    for (const word of node.data.matchAll(/[^\s-]+-*|-+/g)) { // a line may also break after a hyphen
      range.setStart(node, word.index); range.setEnd(node, word.index + word[0].length);
      const r = range.getClientRects()[0], row = rows.at(-1);
      if (row && Math.abs(row.top - r.top) < 3) row.text += (/\s/.test(node.data[word.index - 1]) ? ' ' : '') + word[0];
      else rows.push({ top: r.top, text: word[0], x: (r.left - innerWidth / 2) / u, y: (r.top - base.top + ascent) / u, size: size / u, face, clean: !css.fontFamily.includes('IM Fell') });
    }
    return rows;
  });
  for (const row of letters) row.fresh = !before.has(at(row)); // ink already in its place is not written again
  mark = null;
  const chosen = main.querySelector('[aria-pressed=true]')?.getBoundingClientRect();
  if (chosen) { // a stroke of the pen under the choice being read
    const a = (chosen.left - innerWidth / 2) / u, b = a + chosen.width / u, y = (chosen.bottom - base.top) / u - 5;
    mark = { y, fresh: true, ...pull([[a - 5, y + 2], [a + (b - a) * 0.4, y - 1], [b + 7, y + 1]], { w: 4.2 }) };
  }
}

// The lines with no ink in them: only their shape goes to the paper, which sinks it into the surface
function press(el, u, d) {
  const css = getComputedStyle(el), r = el.getBoundingClientRect(), pad = 12, lines = el.innerText.split('\n'), right = css.textAlign === 'right';
  const c = document.createElement('canvas'), k = c.getContext('2d');
  c.width = (r.width + pad * 2) * d; c.height = (r.height + pad * 2) * d;
  k.scale(d, d); k.font = `${css.fontSize} ${css.fontFamily}`; k.letterSpacing = css.letterSpacing; k.textBaseline = 'middle'; k.textAlign = right ? 'right' : 'left';
  lines.forEach((line, i) => k.fillText(line, right ? pad + r.width : pad, pad + r.height * (i + 0.5) / lines.length));
  return { shape: c, box: [r.left - pad, r.top + scrollY - pad, r.width + pad * 2, r.height + pad * 2].map((v) => v / u) };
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
  const reach = scroll + FOCUS + LEAD * (1 - smooth(span(scroll, 200, 1200)));
  const tip = TOP + (reach - TOP) * smooth(again); // after a change of order the pen starts over from the top
  const written = ({ y, fresh }) => Math.min(arrive, fresh ? again : 1, isHome && y > 1000 ? Math.max(span(scroll + 960, y, y + 130), +(scroll > LENGTH - 5)) : 1);
  const leaving = (row, a, b) => span(row.y - row.size * 0.4 - cam, a, b); // 1 until it nears the menu, then down to 0
  main.style.clipPath = `inset(${(cam + 85) * innerHeight / 1000}px 0 0)`; // underlines stop short of the menu too
  if (isHome) { // the name leaves the page as it arrives in the corner
    const there = 1 - leaving(letters[0], 90, 230);
    home.style.opacity = there; home.hidden = !there;
  }
  for (const row of letters) {
    if (row.y < cam - 20 || row.y - row.size > cam + 1000) continue;
    const p = written(row);
    const fade = isHome && row === letters[0] ? leaving(row, 90, 230) : leaving(row, 70, 115);
    if (p > 0 && fade > 0) write(ctx, row, p, fade);
  }
  if (mark && cam < mark.y - 85) {
    ctx.globalAlpha = span(mark.y - cam, 85, 135);
    drawPart(ctx, mark, Math.ceil(mark.pts.length * written(mark)));
    ctx.globalAlpha = 1;
  }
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
let lastKey = '', pressed = [], shown = null;
function resize() {
  const d = Math.min(devicePixelRatio, 2), u = innerHeight / 1000;
  for (const c of [view, ctx.canvas]) { c.width = innerWidth * d; c.height = innerHeight * d; }
  document.documentElement.style.setProperty('--u', `${u}px`);
  if (isHome) { layHome(u); pressed = [...main.querySelectorAll('.press')].map((el) => press(el, u, d)); } else LENGTH = Math.max(1, main.offsetHeight / u - 1000);
  readLetters(u);
  lastKey = '';
}

let turned = -Infinity, drift = 0;
function turn(e) {
  if (e.target.getAttribute('aria-pressed') !== 'false') return;
  const day = scrollY / LENGTH;
  if (isHome) {
    newest = !newest;
    history.replaceState(null, '', newest ? location.pathname : '?oldest');
    homePage(); menu();
  } else {
    resume = e.target.value;
    history.replaceState(null, '', `?read=resume&for=${resume}${newest ? '' : '&oldest'}`);
    resumePage();
  }
  resize(); listen();
  drift = (day - scrollY / LENGTH) / innerHeight * 1000; // the page may have changed length: let the sun ease over, not jump
  main.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
  turned = performance.now();
}
function listen() { main.querySelector('.choice')?.addEventListener('click', turn); }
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
    if (isHome) { // the paper holds one at a time, and no two are ever on screen together
      const off = ({ box }) => Math.abs(box[1] - cam - 500), near = pressed.reduce((a, b) => (off(b) < off(a) ? b : a));
      if (near !== shown) page.press(near.shape, near.box);
      shown = near;
    }
  }
  page.light(cam, at / LENGTH + drift * (1 - smooth(again)), still ? 12 : 12 + now / 1000, isHome ? 1 : 0.25);
}
const TEXT = getComputedStyle(document.body).fontFamily;
Promise.all([`20px ${FONT}`, `20px ${TEXT}`, `600 20px ${TEXT}`].map((f) => document.fonts.load(f))).then(() => {
  addEventListener('resize', resize); resize();
  start = performance.now(); requestAnimationFrame(frame);
});
