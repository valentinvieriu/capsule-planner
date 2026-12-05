# The Third Outfit: instructions for coding agents

The Third Outfit is a VitePress 2 site about capsule wardrobes, in two parts: the **documentation** (Learn, plus a Research library that brings sources, links and inspiration under one roof and feeds Learn later) and the **tools**, today one app, the **Canvas**: a board for building a capsule, with bring-your-own-model AI that challenges it. The site is named after the three-outfit test (before a piece joins, name three outfits it makes); `docs/research/naming.md` records the choice. It was called Capsule Planner, and the board the Capsule Canvas, until December 2026: use neither name in new text. A private project; `DESIGN.md` is the short brief. The owner's `~/Projects/wellenplan` is the reference for structure and conventions. `AGENTS.md` is a symlink to this file.

## Stack

- VitePress 2 (alpha) + Vue 3.5, Vite+ (`vp`). **Never use npm, pnpm or yarn**, and never bypass git hooks (`--no-verify`).
- Import test APIs from `vite-plus/test`, not `vitest`. Do not install vitest, oxlint or oxfmt.
- TypeScript throughout. `vp check` can crash with EAGAIN on long output: write it to a file, then print it.

## Layout

```text
docs/                  content (srcDir); only files here are published
  index.md             home: the name, what a capsule is, why, principles, strategy, method, questions, each with a figure
  learn/               the guide in four groups: Start here, Strategy, Method, Reference (index.md is the map)
  research/            the library: sources, inspiration links, notes (feeds learn/)
  canvas/              the app page (index.md) and its manual (using.md)
  project/             running your own copy (not in the menu)
  principles.md        "X over Y" values
.vitepress/config.ts   site config; base from BASE_PATH (default "/")
.vitepress/sidebars.ts one sidebar per section
.vitepress/theme/      theme CSS (tokens.css, style.css, proto.css), components/
.vitepress/theme/research/ the app comparison's data: patterns.ts, apps-data.ts (apps and screens), apps.ts
.vitepress/theme/tools/capsule-canvas/
  core/                plain TypeScript: model, commands -> pure reducer -> events, store, hooks, storage, checks, example
  ui/                  Vue board and the model settings UI
  ai/                  bring-your-own-model: providers, settings, streaming (live.ts), askModel, Demo provider
scripts/commit-pages.mjs  used by CI to commit to gh-pages
```

Each part has a README: `.vitepress/theme/tools/capsule-canvas/README.md` and `ai/README.md`.

## Content

- One running example everywhere, the "Everyday capsule" (Spring 2027), defined in `core/example.ts` and shown in full on `docs/learn/the-everyday-capsule.md`; pages that mention it use the same names. It is unfinished on purpose (the Burgundy shirt is in no outfit, the Brown loafers are still to get): the guide works through those open questions, so do not "fix" them.
- The example's bundled images live in `docs/public/everyday/` and are shared by the Canvas and the guide's figures. Figures are drawn from the example, never typed by hand: `<CapsuleSheet>` (`components/capsule-sheet.vue`: the capsule, its outfits, or a strip of pieces) and `<CapsuleFigure kind="…">` (`components/capsule-figure.vue`: levels, palette, values, contrast, matrix, ladder, tally, sum, anatomy, fit, looks). Both are registered globally. `DESIGN.md` lists them.
- Learn teaches the ideas in the Canvas's own words, and every Learn page ends with "On the Canvas". When an app label, count or gap text changes, change the pages that quote it.
- Learn links to sources through `docs/research/sources.md` anchors, not straight to the web.
- A heading that starts with a digit gets an anchor with a leading underscore: `## 1. Audit your wardrobe` is `#_1-audit-your-wardrobe`.
- Quote a front-matter `description` that contains a colon, or the page fails to load.
- Links between pages are relative links to the `.md` file. Absolute URLs in components use `withBase()`.
- The Research section only links to sources that were checked; never invent URLs.
- The app comparison (`docs/research/apps/`) is drawn from `research/apps-data.ts`; add a screen there and its image to `docs/public/research/apps/<app>/`, and the matrix, galleries and sheets follow. Each screen says where it came from (App Store, maker, or our own live capture with demo data only). An app whose pages became unsafe gets a `caution` and is no longer linked.
- The mark (a hanger whose hook is a 3) lives in `docs/public/the-third-outfit-*.svg`: `mark` and `mark-dark` for the menu, `icon` for the browser tab, `lockup` and `lockup-dark` for the README. `DESIGN.md` describes it.
- The AI colour is `--cp-ai`, used for nothing else.

## The Canvas

- The flow is **Wardrobe → Capsules → Outfits** (iteration 1; a Plan section for a week or a trip comes next). The wardrobe is every piece (owned, wishlist, or retired); a capsule is a curated selection of wardrobe pieces; an outfit fills roles (top, bottom, outerwear, shoes, bag, belt, accessories) with pieces, and may belong to one capsule.
- The taxonomy (`core/taxonomy.ts`: 8 categories with subcategories, colours, seasons, occasions, outfit roles) and the key-only outfit draft are adapted from Sardrobe (MIT, https://github.com/omarkawach/sardrobe); keep the credit in `NOTICE` and `docs/research/sources.md`.
- Code reports gaps (a capsule with no top, bottom, or shoes; a piece in no outfit; an outfit using a piece outside its capsule; a piece still to get); never a tick or a score. Counts are plain facts (pieces, outfits, possible combinations).
- Data lives in the browser: the board in `localStorage` (`capsule-planner:board`), uploaded photos in IndexedDB (resized, no background removal), both in exported JSON files (photos optional). `.the-third-outfit/` is git-ignored for local personal data; never copy it into fixtures or docs. The storage keys and the IndexedDB name keep the old `capsule-planner` prefix on purpose, so a saved board survives the rename: do not change them without a migration. The code folder is still `tools/capsule-canvas/`.
- The AI has two asks: **Challenge the capsule** (questions only) and **Suggest pieces** for an outfit: the model answers only with catalogue keys, code keeps only real keys and never adds a piece the model did not name, and the suggestion lands in the builder's unsaved form; the person saves.

## AI rules

AI is a tool for thought, never the creator: it should "challenge, not obey" (Advait Sarkar's TED talk).

1. The person decides. AI asks questions about what is on the board; it may suggest one thing at a time when asked; it never writes to the board. The store refuses every command whose actor is an agent, and a test proves it.
2. AI output is shown next to what it is about, marked as AI in the `--cp-ai` colour, kept in memory only: never stored or exported.
3. Silence is not approval: when AI raises nothing, say that this does not mean the capsule holds.
4. No invented pieces, brands, prices or links; no shopping advice unless asked.
5. Bring your own model, straight from the browser: a local model (Ollama, LM Studio) first, or a hosted provider with the user's own key. Nothing passes through the site, and the site ships no key. A key stays in memory unless the user chooses to remember it. The AI code loads lazily, and the app works fully without a model. The Demo provider is scripted (`ai/scripted-model.ts`).
6. `vp run dev` only: `/__mock-model/v1` (a scripted model for a Custom provider) and `/__cors-proxy/*` (a pass-through to `CORS_PROXY_URL` for endpoints that send no CORS headers).

## Testing

Keep it minimal: a few unit tests next to the code (`*.test.ts`). No evals, no UI snapshot suites. Fixtures are synthetic.

## CI/CD

Hosted on github.com Pages from the `gh-pages` branch (Settings > Pages: Deploy from a branch, `gh-pages` / root).

- `.github/workflows/deploy.yml`: on push to `main` and on PRs: check, test, build with `BASE_PATH=/<repo>/` (PRs: `/<repo>/pull/<n>/`), then commit through `scripts/commit-pages.mjs`. Main replaces the root of `gh-pages` and keeps `pull/`; a PR gets a preview under `pull/<n>/` and a link in its description.
- `.github/workflows/cleanup.yml` removes `pull/<n>/` when a PR closes.
- Before the first run, create the branch once: `git switch --orphan gh-pages && git commit --allow-empty -m "Start gh-pages" && git push origin gh-pages && git switch main`.

## Commands

| Command           | Purpose                                |
| ----------------- | -------------------------------------- |
| `vp install`      | Install dependencies                   |
| `vp run dev`      | Dev server                             |
| `vp run build`    | Production build (fails on dead links) |
| `vp run preview`  | Preview the build                      |
| `vp check`        | Lint, format check, types              |
| `vp run lint:fix` | `vp check --fix`                       |
| `vp test`         | Run unit tests                         |

## Before you finish

1. `vp check` passes.
2. `vp test` passes.
3. `vp run build` passes.
4. Docs match the code: the READMEs, `docs/canvas/using.md`, and this file.
