# deepstack

**Understand the stack. Not just the answer.**

A depth-first developer interview preparation library. 125 curated questions across 14 technologies, each with an explanation, the reasoning behind the concept, internals, a worked example, code and expected output, common mistakes, an interview-ready answer, follow-up questions, and related reading.

No backend, no accounts, no external APIs. Everything is static content bundled with the app; bookmarks, progress, recent history, theme and language live in `localStorage`.

## Quick start

```bash
cd deepstack
npm install
npm run dev        # http://localhost:5173
```

Production build and local preview:

```bash
npm run build      # tsc -b && vite build  →  dist/
npm run preview    # serves dist/ at http://localhost:4173
```

## Live site

The site is deployed with GitHub Pages at **https://jagadesh2507.github.io/deepstack/**.

Every push to `main` builds and publishes through `.github/workflows/deploy.yml`:

- `npm run build:pages` builds with `base: /deepstack/` for project-page hosting
- `dist/index.html` is copied to `dist/404.html`, so deep links such as `/deepstack/question/closures` load the app
- the build is uploaded and published with the official GitHub Pages actions

To build and inspect the Pages variant locally:

```bash
npm run build:pages
npx vite preview --mode ghpages   # http://localhost:4173/deepstack/
```

## What is inside

| Track | Questions |
| --- | ---: |
| C# and .NET | 27 |
| SQL | 15 |
| JavaScript | 12 |
| React | 12 |
| Networking and Security | 13 |
| System Design | 10 |
| PostgreSQL | 9 |
| Backend and APIs | 8 |
| MySQL | 6 |
| TypeScript | 3 |
| Design Patterns | 3 |
| Docker | 3 |
| Git and GitHub | 2 |
| Data Structures and Algorithms | 2 |
| **Total** | **125** |

24 questions also include a Tanglish (Tamil + English) translation of the title, summary and interview answer.

Tracks marked **soon** (Oracle, HTML and CSS, Linux, Kubernetes, Azure, AWS, CI/CD, Operating Systems, Database Internals) are explicit expansion points. Their category pages are live and explain that content is still being authored.

## Routes

| Route | Page |
| --- | --- |
| `/` | Dashboard: real stats, continue learning, categories, recommended topics, recently viewed |
| `/technologies` | Grouped technology map with counts and per-category progress |
| `/browse` | Full question library with search and filters |
| `/category/:categoryId` | Category overview, topic chips, progress, filtered list |
| `/category/:categoryId/topic/:topicId` | Topic-level list |
| `/question/:questionId` | Full question page with table of contents |
| `/bookmarks` | Locally saved questions |
| `/completed` | Locally completed questions |
| anything else | 404 page |

Browse filters are synced to the URL (`?q=&cat=&type=&difficulty=&sort=`), so filtered views can be bookmarked or shared.

## Features

- **Search** — press `Cmd/Ctrl + K` or `/` anywhere to open the command palette. Weighted in-memory search over titles, summaries, tags, interview answers, explanations, code snippets and Tanglish text.
- **Filters** — technology, difficulty, question type, free-text filter and sort (library order, easiest first, title A–Z, shortest read). Paginated 30 at a time.
- **Question pages** — sticky table of contents with scroll-spy, difficulty/type/reading-time badges, overview, motivation, internals, example, syntax-highlighted code with copy button and expected output, use cases, common mistakes, collapsible interview-ready answer, follow-ups, related questions, previous/next navigation.
- **Bookmarks and completion** — toggle from any list row or question page; counts update across the sidebar, dashboard and footer.
- **Continue learning** — recently viewed questions (last 8 remembered, 3 shown on the dashboard).
- **Theme** — dark and light, class-based, initialised before first paint by an inline script in `index.html` to avoid a flash. Defaults to the system preference.
- **Tanglish** — switch between `EN` and `த` in the top bar. Questions with a translation show it; others show a notice and stay in English.
- **Responsive** — persistent sidebar on large screens, slide-over drawer with backdrop on smaller screens. Tables of contents and secondary columns collapse progressively.
- **Accessibility** — skip link, landmarks, labelled controls, `aria-pressed`/`aria-expanded` state, visible focus rings, reduced-motion support. No text is conveyed by colour alone.

## Project structure

```
deepstack/
├─ index.html                  theme bootstrap + meta
├─ src/
│  ├─ main.tsx                 BrowserRouter + AppProvider
│  ├─ App.tsx                  route table
│  ├─ index.css                design tokens + component classes
│  ├─ components/              Layout, Sidebar, Topbar, SearchDialog, CodeBlock, ...
│  ├─ data/
│  │  ├─ types.ts              Question, Category, Topic
│  │  ├─ catalog.ts            groups, categories, topics
│  │  ├─ index.ts              aggregation + helpers (counts, related, neighbours)
│  │  └─ questions/            all authored content, one file per track
│  ├─ lib/                     search, formatting, storage helpers
│  ├─ pages/                   Dashboard, Technologies, Browse, QuestionPage, NotFound
│  └─ state/AppState.tsx       theme, language, bookmarks, completed, recents
└─ public/favicon.svg
```

## Data and local storage

All state is stored under the `deepstack:` prefix. Storage reads and writes are wrapped in `try/catch`; if storage is unavailable the app keeps working in memory and shows a notice in the sidebar.

| Key | Value |
| --- | --- |
| `deepstack:theme` | `"dark"` or `"light"` |
| `deepstack:lang` | `"en"` or `"ta"` |
| `deepstack:bookmarks` | array of question ids, newest first |
| `deepstack:completed` | array of question ids, newest first |
| `deepstack:recents` | array of `{ id, at }`, newest first, max 8 |

To reset progress, clear site data for the origin or run `localStorage.clear()` in the console.

## Adding or editing questions

1. Add an object to the matching file in `src/data/questions/` (or create a new file and register it in `src/data/index.ts`).
2. Required fields: `id`, `title`, `difficulty`, `type`, `category`, `topic`, `summary`, `explanation`, `why`, `internals`, `shortAnswer`.
3. Optional fields: `example`, `code`, `output`, `useCases`, `mistakes`, `followUps`, `related`, `tags`, `ta`.
4. `id` must be unique; `category` and `topic` must exist in `src/data/catalog.ts`. Unknown `related` ids and self-references are ignored at runtime, but keep them valid.

Counts, sidebar totals, progress rings and search all derive from the `questions` array at startup — there is no second place to update.

## Known limitations

- **Content is curated but finite.** 125 questions is a focused set, not an exhaustive bank. Nine tracks are placeholder expansion points with zero questions.
- **Tanglish coverage is partial.** 24 of 125 questions have translations; the rest fall back to English with a visible notice.
- **Local-only state.** Progress does not sync between browsers or devices and is lost if site data is cleared. There is no export/import.
- **Client-side search.** Search runs over the bundled content in memory. It is fast at this size but not fuzzy or typo-tolerant beyond simple prefix/substring matching.
- **Question titles are not editable.** This is a read-only study library, not a CMS.
- **Syntax highlighting is a lightweight built-in tokenizer**, not a full parser. It covers keywords, strings, numbers and comments for the bundled languages; unusual syntax may be coloured imperfectly.
- **No SPA history fallback for static hosts by default.** `vite preview` handles deep links, but if you deploy `dist/` to a static host, configure it to rewrite unknown paths to `/index.html`.
- **No automated test suite.** Verification was done through type-checked production builds and manual browser checks of routes, search, filters and persistence.

## Tech stack

React 18, TypeScript 5.6, Vite 5, Tailwind CSS 3, React Router 6, lucide-react. Fonts are the system UI stack, so there are no third-party font requests.
