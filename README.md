# Embedded Study Hub · MAKAUT 7th Semester

A complete, interactive, exam-focused study site for **Embedded Systems (MAKAUT, 7th Semester ECE)**. It turns the classroom notes, syllabus and previous-year questions into short, plain-English topics with diagrams, working simulations, formula cards, hidden-until-you-try PYQ answers and linked lecture videos.

Everything is static HTML, CSS and vanilla JavaScript. There is **no build step, no server and no API keys**.

## What is inside

| Item | Count | Notes |
| --- | --- | --- |
| Modules | 7 | Complete syllabus coverage, Module I to Module VII |
| Topics | 42 | Each is a focused lesson of roughly 15–35 minutes |
| PYQs with answers | 177 | Answer hidden behind a toggle, exam year and marks shown |
| Diagrams / circuits | 25 unique | Original inline SVG diagrams, 28 placements across 27 topics |
| Interactive simulations | 12 | LED resistor, CPU timing, power, baud rate, timers, I²C, CAN, RTOS latency, scheduling, round robin, watchdog, PIC16F873 ADC + PWM |
| Lecture video links | 19 unique videos | Every topic has a timed link into the course playlist |
| Study progress | Local | Mark topics studied; saved in the browser |

### Module map

| Module | Title | Topics |
| --- | --- | --- |
| I | Overview of Embedded Systems | 6 |
| II | Embedded Hardware | 6 |
| III | I/O Types, Timers & Serial Communication | 6 |
| IV | Interrupts and ISR | 5 |
| V | Embedded Software Design | 6 |
| VI | Real-Time Operating Systems (RTOS) | 6 |
| VII | PIC Microcontroller | 7 |

### Pages

- `#/home` — course overview, module cards, study plan and progress
- `#/module/<id>` — topic list for a module (for example `#/module/m7`)
- `#/topic/<id>` — full topic lesson: explanation, diagram, formula, solved example, simulation (where present), revision points, PYQs and lecture link
- `#/pyqs` — PYQ Vault: filter by module, search questions, reveal or hide all answers
- `#/labs` — all interactive simulations in one place

Extra features: global search (`/` to focus, searches topics, formulas and PYQs; selecting a PYQ deep-links to its card in the vault), light/dark theme toggle, mobile navigation drawer, and "mark as studied" progress tracking.

## Run locally

No installation is needed. From this folder:

```powershell
# Python 3
python -m http.server 8765 --bind 127.0.0.1

# or Node.js
npx serve -l 8765
```

Then open <http://127.0.0.1:8765/>.

Opening `index.html` directly from disk mostly works, but a small local server is recommended so that scripts and fonts load consistently.

## Deploy on Vercel

This folder is already a valid static deployment.

**Option A — Dashboard (drag and drop)**

1. Go to <https://vercel.com/new>.
2. Drag this folder (`embedded_study_hub`) into the upload area, or import its Git repository.
3. Framework preset: **Other**. Build command: leave empty. Output directory: leave empty (root).
4. Click **Deploy**.

**Option B — Vercel CLI**

```powershell
npm i -g vercel
cd web/embedded_study_hub
vercel        # preview deployment
vercel --prod # production deployment
```

`vercel.json` only sets long-lived caching for `assets/` and a few safe response headers. No rewrites are required because all routing uses URL hashes (`#/topic/m7-5`), which the browser handles without asking the server for another file.

After changing any CSS/JS/data file in production, bump the version query string (`?v=...`) in `index.html` (and in `styles.css` for `@import`-free assets if you add any) so returning visitors do not keep an old cached copy. Search engines and link previews should use the root URL.

## Analytics (Vercel Web Analytics)

This is a plain HTML/JS site, not a Next.js app, so it uses Vercel's **HTML snippet** rather than `@vercel/analytics/next` (that import is for Next.js only, and installing the npm package is not needed for the HTML integration).

The snippet is already in `index.html`:

```html
<script>
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
</script>
<script defer src="/_vercel/insights/script.js"></script>
```

Because the site is a hash-routed single page, `app.js` also reports later hash navigations with `window.va('pageview', { route, path })`. The first load is counted automatically, so it is not sent twice.

**To see data on Vercel:**

1. Open your project in the Vercel dashboard.
2. Go to **Analytics** (or **Web Analytics**) and click **Enable**.
3. Redeploy the project — pushing the commit that adds the snippet is enough. Enabling adds the `/_vercel/insights/*` routes on the next deployment.
4. Visit the production site, then open **Analytics → Visitors / Pages** in the dashboard. Data usually appears within a few minutes.

Notes:

- On `localhost` / `127.0.0.1` the `/_vercel/insights/script.js` request returns 404 — that is expected. The script only exists on Vercel deployments with Web Analytics enabled.
- The static snippet does not support custom events via npm `track()`; page views are tracked without cookies (visitors are identified by a daily rotating hash).
- No analytics data is collected in local development.

## Project structure

```text
embedded_study_hub/
├── index.html            App shell, topbar, sidebar, shared SVG arrow/grid defs
├── styles.css            All styling, responsive rules, light/dark themes
├── app.js                Hash router, views, search, PYQ vault, progress, theme
├── diagrams.js           window.Diagrams — original SVG diagrams and circuits
├── sims.js               window.Sims — the 12 interactive simulations
├── data/
│   └── m1.js … m7.js     Module content, one file per module
├── assets/img/           Wikimedia raster images used in two topics
├── README.md
└── vercel.json
```

### Data format (for editing or adding content)

Each `data/mN.js` registers one module:

```js
window.ESM.addModule({
  id: 'm1',            // module id
  num: '01',
  title: 'Overview of Embedded Systems',
  short: 'Overview',
  blurb: 'One-line description for cards',
  color: '#e25822',
  topics: [
    {
      id: 'm1-1',
      title: 'Topic title',
      minutes: 20,
      oneLiner: 'The single sentence to remember.',
      sections: [ { h: 'Heading', html: '<p>…</p>' } ],
      diagram: { id: 'diagram-id', caption: '…', note: '…' }, // or diagrams: [ ... ]
      formula: { label: '…', expr: '…', note: '…' },          // optional
      example: { title: '…', q: '…', steps: ['…'], ans: '…' },// optional
      sim: 'sim-id',                                          // optional
      revision: ['Point 1', 'Point 2'],
      video: { id: 'YouTubeVideoId', t: 125, label: 'Companion: …' },
      pyqs: [ { q: '…', year: '2023-24', marks: '5', ans: '<p>…</p>' } ]
    }
  ]
});
```

- **Diagrams:** add an entry under `window.Diagrams` in `diagrams.js` with an `id` matching `diagram.id`. SVGs use the shared markers `dgArrow`, `dgArrowAccent` and `dgArrowTeal`, plus the optional `dgGrid` pattern defined in `index.html`.
- **Simulations:** add an object under `window.Sims` in `sims.js` with `mount(host)` and optional `unmount()`. `app.js` calls `mount(host)` with the `.sim-mount` element. Reuse the existing helpers (`field`, `stat`) and markup patterns so styling stays consistent.
- **Answer HTML:** PYQ answers are HTML strings. Escape `<` as `&lt;` and `>` as `&gt;` for code such as register bit patterns.
- **Lecture links:** links are built as `https://www.youtube.com/watch?v=<id>&list=PLAX8izrRPFrbCTfNptl5ho7Dt6No152GA&t=<seconds>s`. Update both `id` and `t` if you find a better moment.

## Accuracy and caveats

- **Lecture videos:** the linked playlist is a companion course playlist; it does not contain dedicated PIC microcontroller lectures. Timed links point to the closest matching companion topic, so treat timestamps as starting points and labels as "Companion: …".
- **PIC ADC timing:** the simulation and Module VII notes use the real PIC16F873 `ADCS1:0` options (FOSC/2, FOSC/8, FOSC/32, FRC) rather than the notes' simplified FOSC/16 example. Acquisition time is shown separately (~2 µs) so sampling-rate estimates are not overstated.
- **Diagrams:** all SVG diagrams and circuits were drawn for this site; two raster images are credited/loaded from Wikimedia Commons (`assets/img/`). They are simplified for exam revision, not manufacturing schematics.
- **PYQ answers:** worked answers were cross-checked against the notes and standard device references. Where the original question is ambiguous, the answer states the assumption used. Always follow your university's current syllabus and your teacher's conventions for marks distribution.
- **Video availability:** linked videos belong to third parties and may be removed or region-restricted. The rest of the site works offline once loaded.
- **Progress and theme** are stored only in your browser's `localStorage`; nothing is sent anywhere.

## Browser support

Modern Chrome, Edge, Firefox and Safari (desktop and mobile). The site respects `prefers-reduced-motion` and remains usable without JavaScript only to the extent of the static shell — content requires JavaScript.
