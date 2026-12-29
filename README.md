# VimDojo

Juego web interactivo, en español, **100% local y sin dependencias** para aprender Vim desarrollando memoria muscular sobre código real, con estética **16-Bit Neo-Dojo / Retro CRT Arcade**.

**Demo online (GitHub Pages):** https://davidpablos.github.io/vimdojo/

## ¿Qué aporta frente a otros juegos de Vim?

- **Gratis, local, en español y sin cuentas:** sin paywalls ni rastreadores. Todo el progreso vive en `localStorage`.
- **Gramática de Vim en vivo:** visualiza en tiempo real las 4 piezas (`[CONTEO] + [OPERADOR] + [MODIFICADOR i/a] + [MOVIMIENTO/OBJETO]`) mientras pulsas teclas.
- **Coach anti-malos hábitos (Vim Sensei) + sistema de Par (1–3★):** detecta spam de `hjkl`, `x`, `Backspace` o uso de flechas y compara tu secuencia con la solución óptima.
- **38 niveles en 7 cinturones:** Blanco → Amarillo → Naranja → Verde → Azul → Morado → Negro sobre snippets reales de JS, Python, Bash, JSON, HTML y configs de Linux.
- **Modo Drills procedural:** genera retos infinitos ponderados hacia tus categorías más flojas.
- **Sandbox libre + Niveles JSON propios:** importa tus propios retos (por ejemplo scripts o configs del trabajo).
- **Aislado del host:** cero `node_modules`, cero fuentes/CDNs externos, cabeceras CSP estrictas (`connect-src 'none'`), y listo para ejecutarse en contenedor read-only.

## Ejecutar en local (sin instalar nada)

Requiere Node.js 18+ (probado en Node 26):

```bash
node scripts/serve.mjs
```

Abre `http://127.0.0.1:4173` en tu navegador.

## Ejecutar aislado en contenedor (Docker o Podman)

```bash
docker compose up --build
# o con Podman:
podman compose up --build
```

El contenedor corre como usuario sin privilegios (`1000:1000`), sistema de archivos de solo lectura (`read_only: true`), sin capabilities (`cap_drop: [ALL]`) y expuesto únicamente en `127.0.0.1:4173`.

## Despliegue en GitHub Pages (CI/CD)

El workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) ejecuta `node --test tests/*.test.mjs` en cada push o pull request a `main` y, solo si todos los tests pasan en `main`, publica una carpeta limpia (`index.html`, `styles/`, `src/` y `.nojekyll`) en **GitHub Pages**.

Para activarlo en el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Tests automatizados

Ejecuta la suite de tests (motor Vim, gramática, coach, los **38 niveles de campaña** y **30 drills aleatorios**):

```bash
node --test tests/*.test.mjs
```

## Comandos Vim soportados

| Categoría | Comandos |
| :--- | :--- |
| Movimiento | `h`, `j`, `k`, `l`, `0`, `^`, `$`, `gg`, `G`, `<n>G`, `{`, `}`, `%` |
| Palabras | `w`, `b`, `e`, `W`, `B`, `E` |
| Francotirador | `f`, `F`, `t`, `T`, `;`, `,` |
| Búsqueda | `/`, `?`, `n`, `N`, `*`, `#` |
| Modos e inserción | `i`, `a`, `I`, `A`, `o`, `O`, `Esc`, `Ctrl+[` |
| Edición rápida | `x`, `X`, `r<char>`, `s`, `S`, `D`, `C`, `Y`, `J`, `~` |
| Operadores | `d`, `c`, `y`, `>`, `<` + formas dobladas `dd`, `cc`, `yy`, `>>`, `<<` |
| Text Objects | `iw`/`aw`, `iW`/`aW`, `i"`/`a"`, `i'`/`a'`, `` i` ``/`` a` ``, `i(`/ `a(`, `i[`/`a[`, `i{`/`a{`, `it`/`at` |
| Visual y utilidades | `v`, `V`, `p`, `P`, `u`, `Ctrl+r`, `.` (dot repeat), conteos (`3w`, `5j`, `2dw`, `d2w`) |

## Formato para añadir niveles personalizados (JSON)

Desde el botón **STATS** puedes pegar un objeto JSON o un array de niveles:

```json
{
  "title": "Cambiar puerto Nginx",
  "language": "conf",
  "filename": "nginx.conf",
  "teaches": ["f", "c", "w"],
  "brief": "Cambia el puerto 80 por 443.",
  "initialLines": ["  listen 80;"],
  "initialCursor": { "row": 0, "col": 0 },
  "goal": {
    "type": "text",
    "expectedLines": ["  listen 443;"]
  },
  "optimalSolution": {
    "keys": ["f", "8", "c", "w", "4", "4", "3", "Escape"],
    "display": "f8cw443<Esc>",
    "explanation": "Salta al 8 con f8 y cambia la palabra con cw."
  }
}
```

## Estructura del proyecto

```text
vimdojo/
├── index.html
├── styles/main.css
├── scripts/serve.mjs       # Servidor estático endurecido (CSP, sin dotfiles)
├── Dockerfile & compose.yml
├── src/
│   ├── engine/             # motions.js, vimEngine.js, grammar.js, coach.js
│   ├── content/            # campaign.js (38 niveles), drills.js
│   ├── state/storage.js    # Persistencia localStorage + niveles JSON
│   ├── ui/                 # pixelArt.js, sound.js, editorView.js, grammarHud.js,
│   │                       # keyboardMap.js, sidebarView.js, modals.js
│   └── main.js
└── tests/                  # Suites node:test
```
