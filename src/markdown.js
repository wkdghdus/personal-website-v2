// Turns the Markdown in content/ into page elements. Every run of text is its own .ink element, because the pen writes them one by one.
const safe = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MARKS = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)|\*([^*\s](?:[^*]*[^*\s])?)\*/;

export function inline(text, cls = ' class="ink"') {
  const m = text.match(MARKS);
  if (!m) return text && `<span${cls}>${safe(text)}</span>`;
  const [all, bold, code, words, to, slanted] = m;
  const inner = bold ? `<b>${inline(bold, cls)}</b>` : code ? `<code${cls}>${safe(code)}</code>`
    : words ? `<a href="${safe(to)}">${inline(words, cls)}</a>` : `<em>${inline(slanted, cls)}</em>`;
  return inline(text.slice(0, m.index), cls) + inner + inline(text.slice(m.index + all.length), cls);
}

const ITEM = /^(\s*)([-*]|\d+\.)\s+(.*)$/;
function list(lines) {
  const depth = lines[0].match(ITEM)[1].length, items = [];
  for (const line of lines) {
    const m = line.match(ITEM);
    if (m && m[1].length <= depth) items.push({ mark: /\d/.test(m[2]) ? m[2] : '•', text: m[3], under: [] });
    else if (m || items.at(-1).under.length) items.at(-1).under.push(line);
    else items.at(-1).text += ' ' + line.trim();
  }
  return `<ul>${items.map(({ mark, text, under }) => `<li><i class="ink" aria-hidden="true">${mark}</i>${inline(text)}${under.length ? list(under) : ''}</li>`).join('')}</ul>`;
}

// Tables and code can be wider than a phone, so they are ordinary text that scrolls sideways, not ink
function table(rows) {
  const cells = (row, tag) => `<tr>${row.replace(/^\||\|\s*$/g, '').split('|').map((c) => `<${tag}>${inline(c.trim(), '')}</${tag}>`).join('')}</tr>`;
  return `<div class="wide" tabindex="0"><table>${cells(rows[0], 'th')}${rows.slice(2).map((r) => cells(r, 'td')).join('')}</table></div>`;
}

export function markdown(source, pictures) {
  const lines = source.split('\n'), html = [];
  const take = (test) => { const from = i; while (i < lines.length && test(lines[i])) i++; return lines.slice(from, i); };
  let i = 0;
  while (i < lines.length) {
    const line = lines[i], heading = line.match(/^(#+) (.*)$/), picture = line.match(/^!\[(.*)\]\((?:.*\/)?(.+)\)$/);
    if (!line.trim() || /^---+$/.test(line)) i++;
    else if (line.startsWith('```')) {
      i++;
      html.push(`<pre class="wide" tabindex="0">${safe(take((l) => !l.startsWith('```')).join('\n'))}</pre>`);
      i++;
    } else if (heading) { const h = `h${Math.min(5, Math.max(2, heading[1].length) + 1)}`; html.push(`<${h}>${inline(heading[2])}</${h}>`); i++; }
    else if (picture) { html.push(`<img src="${pictures[`../content/full/${picture[2]}`]}" alt="${safe(picture[1])}">`); i++; }
    else if (line.startsWith('|')) html.push(table(take((l) => l.startsWith('|'))));
    else if (line.startsWith('> ')) html.push(`<blockquote>${inline(take((l) => l.startsWith('>')).map((l) => l.replace(/^>\s?/, '')).join(' '))}</blockquote>`);
    else if (ITEM.test(line)) html.push(list(take((l) => ITEM.test(l) || /^\s+\S/.test(l))));
    else html.push(`<p>${inline(take((l) => l.trim() && !/^(#+ |```|\||> |!\[|---+$)/.test(l) && !ITEM.test(l)).join(' '))}</p>`);
  }
  return html.join('\n');
}
