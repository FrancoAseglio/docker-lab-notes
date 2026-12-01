# 🧠 Docker Lab Quiz

An interactive quiz for the labs in this repo: true/false, multiple choice, matching, and typing
real commands. Plain HTML, CSS and JavaScript. **No build step, no npm install.**

## Run it

The questions are JSON files loaded with `fetch()`, and browsers block that on pages opened
straight from disk (`file://`). So serve the folder:

```bash
cd quiz
python3 -m http.server 8000      # then open http://localhost:8000
```

Any static server works (VS Code *Live Server*, `npx serve`, …). It also works unchanged on
**GitHub Pages** (Settings → Pages → `main` branch, `/` root →
`https://<user>.github.io/docker-lab-notes/quiz/`).

An internet connection is only needed for the two Google Fonts; without it the page falls back
to system fonts.

## Structure

```text
quiz/
├── index.html                 # markup only
├── README.md
├── css/
│   ├── main.css               # the only file index.html links; @imports the rest
│   ├── tokens.css             # colours, fonts, radii (change the theme here)
│   ├── base.css               # reset, page background, scrollbar, animation
│   ├── layout.css             # header, main column, footer
│   ├── window.css             # the "terminal window" card
│   ├── components.css         # buttons, tags, alerts
│   ├── start.css              # start screen + topic picker
│   ├── question.css           # progress, prompt, hint, feedback, footer
│   ├── answers.css            # choices, matching, CLI input
│   └── results.css            # results dashboard + review list
└── js/
    ├── main.js                # entry point
    ├── file-check.js          # explains the "use a server" requirement when opened from disk
    ├── events.js              # wires buttons to handlers
    ├── keyboard.js            # 1-4 / Enter shortcuts
    ├── config.js              # repo owner/name/branch, constants
    ├── state.js               # shared state + question pool
    ├── dom.js                 # element references
    ├── utils.js               # small helpers
    ├── data/
    │   ├── loader.js          # fetches index.json + module files
    │   ├── build.js           # assigns ids, defaults, drops invalid questions
    │   └── validate.js        # per-type validation rules
    ├── screens/
    │   ├── start.js           # topic picker
    │   ├── quiz.js            # question flow
    │   ├── feedback.js        # buttons + explanation box
    │   ├── results.js         # score, breakdown, review
    │   └── header.js          # score badge, Instant Check toggle
    ├── answers/
    │   ├── index.js           # type → renderer
    │   ├── true-false.js
    │   ├── multiple-choice.js
    │   ├── match.js
    │   ├── command.js
    │   ├── shared.js
    │   └── format.js
    └── questions/             # ← the content (JSON)
        ├── index.json         # list of module files, in display order
        ├── 00-concepts.json
        ├── 01-lab1-commands.json
        ├── 02-dockerfile.json
        ├── 03-lab2-registry.json
        ├── 04-lab3-compose.json
        ├── 05-lab4-security.json
        └── _template.json     # copy this to start a new module
```

## Add or enrich questions

**A new question in an existing module:** add an object to the `questions` array of the matching
JSON file. Ids are assigned automatically. See [`js/questions/_template.json`](js/questions/_template.json)
for all four types.

**A new module (e.g. Lab 5):**

1. Copy `js/questions/_template.json` to `js/questions/06-lab5-something.json` and fill it in.
2. Add `"06-lab5-something.json"` to `js/questions/index.json`.

No HTML or JS changes are needed. It shows up on the start screen as a selectable topic.

### Question fields

| Field | Types | Notes |
|---|---|---|
| `type` | all | `tf`, `mcq`, `match`, `command` |
| `difficulty` | all | `Easy`, `Intermediate`, `Advanced` |
| `prompt`, `explanation` | all | Required |
| `category` | all | Optional. Groups the results breakdown; defaults to the module's `short` name |
| `source` | all | Optional. Repo-relative path of the file the question is based on; becomes a GitHub link in the review |
| `code` | all | Optional code block under the prompt |
| `hint` | all | Optional, shown behind a button |
| `correct` | `tf`, `mcq` | `true`/`false`, or the 0-based option index |
| `options` | `mcq` | 2–9 strings |
| `pairs` | `match` | 2–6 `{ "left", "right" }` objects; the right side is shuffled automatically |
| `acceptedAnswers`, `canonicalAnswer` | `command` | Every accepted spelling; the canonical one is shown as the expected answer and must be in the list |

### Data errors

A malformed question (wrong `correct` index, missing `explanation`, …) or a module file that
fails to load is skipped, and the start screen shows an amber banner listing what to fix. One
typo never breaks the quiz. Invalid JSON syntax (a missing comma) makes that whole file fail to load.

## Writing good questions for this repo

- Anchor questions to something actually in a lab (a flag in `cmd.md`, a line in a Dockerfile, a
  step in a README's *If something goes wrong*) and set `source` to that file.
- Prefer the lab's real names (`docker-lab-app`, `mongo-data`, `docker-lab-network`).
- For `command` questions, list reasonable equivalent spellings (`-a` / `--all`).
- Explain *why* in `explanation`; that text is the main learning value.

## Changing the look

Colours, fonts and radii are CSS variables in [`css/tokens.css`](css/tokens.css). Each screen has
its own small stylesheet, so a visual change rarely touches more than one file.
