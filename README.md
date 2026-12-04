# Capsule Planner

A guide to capsule wardrobes, and a board to plan one. Fewer pieces, more outfits.

Capsule Planner is a VitePress site with one app, the **Capsule Canvas**: your wardrobe, the capsules you curate from it, and the outfits you build (Wardrobe → Capsules → Outfits). An optional AI, with your own model, challenges a capsule and suggests pieces for an outfit. It never changes your data and never shops for you. The taxonomy and the outfit-suggestion approach are adapted from [Sardrobe](https://github.com/omarkawach/sardrobe) (MIT; see `NOTICE`).

## Pages

- **Home** (`docs/index.md`): why a capsule works, the approach, and the guide.
- **Learn** (`docs/learn/`): the guide, read in order.
  1. [Strategy](docs/learn/strategy.md): why fewer, better pieces, and the palette.
  2. [Building a Capsule](docs/learn/building-a-capsule.md): audit, palette, the formula, core pieces.
  3. [Outfits](docs/learn/outfits.md): combinations, a week of outfits, looks.
  4. [Maintenance](docs/learn/maintenance.md): the seasonal review, one in one out, care, the wishlist.
- **Research** (`docs/research/`): the library behind the guide. [Inspiration](docs/research/inspiration.md) and [Sources](docs/research/sources.md) collect links and notes that become Learn pages.
- [Principles](docs/principles.md): five values, each linked to the guide.
- **Capsule Canvas** (`docs/canvas/`): the app and how to use it.
- [Project](docs/project/index.md): run your own copy.

Every page uses one invented example, the **Everyday capsule** for **Spring 2027**.

## The app and AI

The Capsule Canvas is a tool for thought. You decide; AI challenges. It follows Advait Sarkar's TED talk "How to stop AI from killing your critical thinking": AI should "challenge, not obey".

Bring your own model: a model on your own machine (Ollama, LM Studio) first, or a hosted provider with your own key. The browser calls the model directly, so nothing passes through the site. The app works fully without AI.

## Run it

Use Vite+ (`vp`); do not use npm, pnpm, or yarn directly.

```sh
vp install
vp run dev      # start the dev server
vp run build    # build the static site to .vitepress/dist/
vp check        # format, lint, and type checks
```

## Publish

The site is built for GitHub Pages at `https://<user>.github.io/capsule-planner/`.

See `DESIGN.md` for the brief and `WRITING.md` for the writing guide.
