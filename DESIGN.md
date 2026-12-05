# The Third Outfit: design brief

## Purpose

The Third Outfit helps one person build and keep a capsule wardrobe. It has two parts: documentation that teaches the method, and an app, the Canvas, for building a capsule. AI supports inspiration and maintenance, and the person decides.

The name comes from the three-outfit test: before a piece joins, name three outfits it makes with what you already own. Two come easily, and the third is the test. The headline stays “Fewer pieces, more outfits.” The choice is recorded on `/research/naming`.

## Audience

An adult who wants a smaller, more useful wardrobe and is willing to think about it. No fashion knowledge is assumed.

## Look and feel

An editorial menswear catalogue.

- Warm off-white paper (about #f8f5f0), charcoal ink, thin warm-beige rules.
- Serif headings (a system serif stack, no web fonts), a system sans for body text.
- Small uppercase labels with wide letter spacing, such as "TIMELESS · VERSATILE · EFFORTLESS".
- Soft rounded panels. The dark theme is warm charcoal.
- The mark is a hanger whose hook is a 3, drawn as one stroke with the right shoulder left open: burgundy (#883946) on paper, paper on charcoal. Files in `docs/public/`: `the-third-outfit-mark.svg` and `-mark-dark.svg` (the menu), `the-third-outfit-icon.svg` (the tab icon, a heavier cut), `the-third-outfit-banner.svg` (the mark beside the name on a plate of paper, for the README, so it reads on a light and on a dark page; the name is Iowan Old Style converted to outlines).
- Tokens: `tokens.css` (primitives `--cp-*`, semantic `--ds-*`), mapped to `--vp-*` in `style.css`. The AI colour is `--cp-ai`, a purple used for nothing else.

## Pages

| Section    | Route                                                                          | Purpose                                                                                                                         |
| ---------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| Home       | `/`                                                                            | The name, what a capsule is, why, the principles, four strategy ideas, the method, the app, first questions: each with a figure |
| Learn      | `/learn/` and 18 pages in four groups: Start here, Strategy, Method, Reference | The guide; the first three groups are read in order                                                                             |
| Research   | `/research/`, `/research/inspiration`, `/research/sources`, `/research/apps/`  | The library that feeds Learn; `apps/` compares other wardrobe apps screen by screen                                             |
| Principles | `/principles`                                                                  | Eight "X over Y" values, each shown on the example and linked to Learn                                                          |
| Canvas     | `/canvas/`                                                                     | The app and how to use it                                                                                                       |
| Project    | `/project/`                                                                    | Run your own copy; not in the menu                                                                                              |

## The app

The Canvas has three sections: Wardrobe (every piece: owned, wishlist, retired), Capsules (curated selections of wardrobe pieces), and Outfits (pieces filling roles: top, bottom, outerwear, shoes, bag, belt, accessories). The taxonomy (8 categories with subcategories, colours, seasons, occasions) is adapted from Sardrobe (MIT). Data stays in the browser; photos in IndexedDB.

## AI rules

1. The person decides. AI never fills the capsule and never shops for you.
2. AI is a tool for thought. It asks questions and challenges: gaps, overlaps, colour balance, how many outfits a piece makes. Its output is shown next to what it questions, marked as AI, and never stored as part of the capsule.
3. AI may suggest one thing at a time, only when asked, and the person accepts or dismisses it.
4. Code reports what is missing; AI questions what is written.
5. Bring your own model: a local model (Ollama, LM Studio) first, or a hosted provider with the user's own key. The browser calls it directly; nothing passes through the site; the site ships no key. The app works fully without AI.
6. Credit for the idea: Advait Sarkar's TED talk "How to stop AI from killing your critical thinking" (AI should "challenge, not obey").

## The running example

Every page uses the **Everyday capsule**, season **Spring 2027** (invented). It is defined in `core/example.ts` and shown in full on `/learn/the-everyday-capsule`.

- The brief: a week of office days and a weekend, with one evening out; smart casual, no suit; mild spring weather; navy, grey, black, white and beige, with burgundy as the one accent.
- Tops: Navy oxford shirt, Black shirt, Burgundy shirt, Beige camp-collar shirt, Grey T-shirt, White shirt
- Bottoms: Grey trousers, Black trousers, Beige chinos
- Outerwear: Navy bomber jacket
- Shoes: White sneakers, Black loafers, and Brown loafers (wishlist, still to get)
- Accessories: Black leather watch
- In the wardrobe, outside the capsule: Light jeans, Grey wool coat
- Outfits: "Office day" = Navy oxford shirt + Grey trousers + White sneakers; "Meeting day" = White shirt + Grey trousers + Black loafers + Black leather watch; "Weekend" = Beige camp-collar shirt + Beige chinos + White sneakers; "Cool day" = Grey T-shirt + Beige chinos + Navy bomber jacket + White sneakers; "Evening" = Black shirt + Black trousers + Black loafers + Black leather watch
- Counts: 13 pieces, 1 to get, 5 outfits, 36 possible combinations.

The example is unfinished on purpose. The Burgundy shirt is in no outfit and the Brown loafers are still to get, so the board has two gaps to show and the guide has open questions to work through (listed on `/learn/the-everyday-capsule`).

Do not introduce another scenario.

## Figures

The guide explains with pictures drawn from the example's 16 images, so a figure always matches the text.

- `components/capsule-sheet.vue` (`<CapsuleSheet>`): the capsule as a reference card. Variants: `full`, `pieces`, `outfits` (all, or `only="office-day,evening"`), `strip` (one row of chosen pieces).
- `components/capsule-figure.vue` (`<CapsuleFigure kind="…">`): `levels` (wardrobe → capsule → outfits), `palette`, `values` (lightness and chroma of each colour, computed from the swatches by `components/colour.ts`), `contrast` (the lightness gap in each outfit), `matrix` (every top with every bottom), `ladder` (smart to casual), `tally` (outfits per piece), `sum` (tops × bottoms × shoes), `anatomy` (one outfit by role), `fit` (fit points), `looks` (outfits composed from piece ids).
- Both are registered globally, take a `caption`, and keep a light "paper" in the dark theme because the images are drawn on it.

## Research screens

The app comparison under `/research/apps/` is drawn from one data file, `.vitepress/theme/research/apps-data.ts` (23 apps, each screen classified into one of ten patterns in `research/patterns.ts`), with the images in `docs/public/research/apps/<app>/`. Four components read it, all registered globally: `<AppMatrix>` (apps × patterns, a thumbnail per cell), `<PatternGallery pattern="…">` (one pattern across every app), `<AppSheet app="…">` (one app's screens in a sideways strip) and `<ResearchScreen screen="app/name">` (one screen with its credit; a slot replaces the caption).
