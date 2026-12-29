# VimDojo

**English** | [Español](README.es.md)

An interactive, **zero-dependency, 100% local & offline** web game to master Vim muscle memory on real code — wrapped in a handcrafted **16-Bit Neo-Dojo / Retro CRT Arcade** aesthetic.

**Live demo (GitHub Pages):** https://davidpablos.github.io/vimdojo/

## Why VimDojo?

- **Bilingual (`EN` / `ES`):** auto-detects browser language on first visit, with an instant toggle in the top bar.
- **Free, local, no accounts:** no paywalls, no trackers, no backend. All progress lives in `localStorage`.
- **Live Vim Grammar Visualizer:** breaks down pending commands in real time across 4 slots — `[COUNT] + [OPERATOR] + [i/a] + [MOTION / OBJECT]` — and suggests valid continuations (`ci"`, `ci(`, `ci{`, `ciw`).
- **Anti-bad-habit Sensei Coach + Par scoring (1–3★):** blocks arrow keys by default (`NO ←↑↓→`), catches `hjkl`/`x`/`Backspace` spamming and empty `i`/`Esc` loops, enables **relative line numbers (`REL`)**, and compares your exact sequence against the optimal solution.
- **38 progressive stages across 7 belts:** White → Yellow → Orange → Green → Blue → Purple → Black over real JS, Python, Bash, JSON, HTML, and Linux config snippets.
- **Procedural Drills (weak-spot weighting):** infinite drills generated automatically with extra weight on categories where you miss Par or trigger Coach warnings.
- **Free Sandbox + Custom JSON stages:** paste your own challenges (e.g., Nginx, SSH, Bash scripts) directly from **STATS**.
- **Mobile-ready preview:** slide-out `☰ DOJO` drawer, dismissible PC recommendation banner, and a touchable mechanical keyboard with a `⇧` layer for Vim symbols (`$`, `^`, `{`, `}`, `"`, `/`, etc.).
- **Isolated from the host:** zero `node_modules`, zero external fonts or CDNs, strict CSP (`connect-src 'none'`), and ready to run in a read-only non-root container.

## Run locally (no install required)

Requires Node.js 18+ (tested on Node 26):

```bash
node scripts/serve.mjs
```

Open `http://127.0.0.1:4173` in your browser.

## Run isolated in a container (Docker / Podman)

```bash
docker compose up --build
# or with Podman:
podman compose up --build
```

The container runs as an unprivileged user (`1000:1000`) with `read_only: true`, `cap_drop: [ALL]`, `no-new-privileges:true`, and binds exclusively to `127.0.0.1:4173`.

## GitHub Pages CI/CD

[`.github/workflows/pages.yml`](.github/workflows/pages.yml) runs `node --test tests/*.test.mjs` on Node 22 for every push and pull request targeting `main`. Only when all tests pass on `main` does it package a clean static artifact (`index.html`, `styles/`, `src/`, and `.nojekyll`) and deploy to **GitHub Pages**.

To enable it: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Run automated tests

Executes the full suite covering the Vim engine, live grammar parser, Sensei coach, i18n completeness, all **38 campaign stages**, and **30 procedural drills**:

```bash
node --test tests/*.test.mjs
```

## Supported Vim commands

| Category | Commands |
| :--- | :--- |
| Movement | `h`, `j`, `k`, `l`, `0`, `^`, `$`, `gg`, `G`, `<n>G`, `{`, `}`, `%` |
| Words | `w`, `b`, `e`, `W`, `B`, `E` |
| Sniper | `f`, `F`, `t`, `T`, `;`, `,` |
| Search | `/`, `?`, `n`, `N`, `*`, `#` |
| Modes & Insert | `i`, `a`, `I`, `A`, `o`, `O`, `Esc`, `Ctrl+[` |
| Quick editing | `x`, `X`, `r<char>`, `s`, `S`, `D`, `C`, `Y`, `J`, `~` |
| Operators | `d`, `c`, `y`, `>`, `<` + doubled forms `dd`, `cc`, `yy`, `>>`, `<<` |
| Text Objects | `iw`/`aw`, `iW`/`aW`, `i"`/`a"`, `i'`/`a'`, `` i` ``/`` a` ``, `i(`/`a(`, `i[`/`a[`, `i{`/`a{`, `it`/`at` |
| Visual & extras | `v`, `V`, `p`, `P`, `u`, `Ctrl+r`, `.` (dot repeat), counts (`3w`, `5j`, `2dw`, `d2w`) |

## Custom stages (JSON format)

Open **STATS** and paste a JSON object or array of stage definitions:

```json
{
  "title": "Switch Nginx port",
  "language": "conf",
  "filename": "nginx.conf",
  "teaches": ["f", "c", "w"],
  "brief": "Change port 80 to 443.",
  "initialLines": ["  listen 80;"],
  "initialCursor": { "row": 0, "col": 0 },
  "goal": {
    "type": "text",
    "expectedLines": ["  listen 443;"]
  },
  "optimalSolution": {
    "keys": ["f", "8", "c", "w", "4", "4", "3", "Escape"],
    "display": "f8cw443<Esc>",
    "explanation": "Jump to 8 with f8 and change the word with cw."
  }
}
```

## Project structure

```text
vimdojo/
├── index.html              # Portable CSP + app shell
├── styles/main.css         # 16-Bit Neo-Dojo theme & responsive layout
├── scripts/serve.mjs       # Hardened static HTTP server (CSP, no dotfiles)
├── Dockerfile & compose.yml
├── .github/workflows/pages.yml
├── src/
│   ├── engine/             # motions.js, vimEngine.js, grammar.js, coach.js
│   ├── content/            # campaign.js (38 stages), drills.js
│   ├── i18n/               # i18n.js, campaignEn.js (ES/EN translations)
│   ├── state/storage.js    # localStorage persistence + custom JSON levels
│   ├── ui/                 # pixelArt.js, sound.js, editorView.js, grammarHud.js,
│   │                       # keyboardMap.js, sidebarView.js, modals.js
│   └── main.js
└── tests/                  # node:test suites
```
