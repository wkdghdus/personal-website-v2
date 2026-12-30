# Personal Website

Luke Jang's personal site: a dated record of work and projects, drawn in ink on paper.

```sh
npm install
npm run dev      # work on it locally
npm run build    # write the finished site to dist/
npm run preview  # serve dist/ to check it
```

## Where things live

- `index.html`: the one page; the address decides what it shows (`?index`, `?read=about`, `?read=resume`, `?read=<slug>`)
- `content/entries.js`: the timeline entries and their short stories
- `content/full/<slug>.md`: the full text for an entry
- `content/resumes/`: the three résumés
- `src/main.js`: page layout, scrolling and switches
- `src/drawings.js`, `src/pen.js`, `src/paper.js`: the drawings, the ink strokes and the paper
- `src/markdown.js`: the small Markdown reader
- `GLOSSARY.md`: the words this project uses
