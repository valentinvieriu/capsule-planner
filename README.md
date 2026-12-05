<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/public/the-third-outfit-lockup-dark.svg">
    <img src="docs/public/the-third-outfit-lockup.svg" alt="The Third Outfit" width="386">
  </picture>
</h1>

A guide to capsule wardrobes, and a board to plan one. Fewer pieces, more outfits.

The name is a question to ask before a piece joins your wardrobe: you can picture two outfits it makes, so what is the third? [Why The Third Outfit](docs/research/naming.md) records the choice.

The Third Outfit is a VitePress site with one app, the **Canvas**: your wardrobe, the capsules you curate from it, and the outfits you build (Wardrobe → Capsules → Outfits). An optional AI, with your own model, challenges a capsule and suggests pieces for an outfit. It never changes your data and never shops for you. The taxonomy and the outfit-suggestion approach are adapted from [Sardrobe](https://github.com/omarkawach/sardrobe) (MIT; see `NOTICE`).

## Pages

- **Home** (`docs/index.md`): the name, what a capsule is, why to build one, the principles, four strategy ideas, the method, and the first questions, each with a figure.
- **Learn** (`docs/learn/`): the guide, in four groups. [Overview](docs/learn/index.md).
  1. **Start here**: [What a Capsule Is](docs/learn/what-is-a-capsule.md), [Why Build One](docs/learn/why.md), [The Everyday Capsule](docs/learn/the-everyday-capsule.md).
  2. **Strategy**: [Start from Your Life](docs/learn/your-life.md), [Colour and Palette](docs/learn/palette.md), [Fit, Fabric, and Quality](docs/learn/fit-and-fabric.md), [Versatility](docs/learn/versatility.md), [How Many Pieces](docs/learn/how-many-pieces.md).
  3. **Method**: [Building a Capsule](docs/learn/building-a-capsule.md), [Outfits](docs/learn/outfits.md), [Buying Well](docs/learn/buying.md), [Maintenance](docs/learn/maintenance.md).
  4. **Reference**: [Rules of Thumb](docs/learn/rules-of-thumb.md), [Common Mistakes](docs/learn/mistakes.md), [Other Capsules](docs/learn/other-capsules.md), [Questions People Ask](docs/learn/questions.md), [Glossary](docs/learn/glossary.md).
- **Research** (`docs/research/`): the library behind the guide. [Inspiration](docs/research/inspiration.md) and [Sources](docs/research/sources.md) collect links and notes that become Learn pages.
- [Principles](docs/principles.md): eight values, each shown on the example and linked to the guide.
- **Canvas** (`docs/canvas/`): the app and how to use it.
- [Project](docs/project/index.md): run your own copy.

Every page uses one invented example, the **Everyday capsule** for **Spring 2027**, and the guide's figures are drawn from its pieces (`<CapsuleSheet>` and `<CapsuleFigure>`; see `DESIGN.md`).

## The app and AI

The Canvas is a tool for thought. You decide; AI challenges. It follows Advait Sarkar's TED talk "How to stop AI from killing your critical thinking": AI should "challenge, not obey".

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

The site is built for GitHub Pages at `https://<user>.github.io/the-third-outfit/`.

See `DESIGN.md` for the brief and `WRITING.md` for the writing guide.
