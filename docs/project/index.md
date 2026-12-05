---
title: Project
description: Run your own copy of The Third Outfit, publish it on GitHub Pages, and keep the repository in good order.
---

# Project

The Third Outfit is a VitePress site with one app, the Canvas. Everything runs in the browser, and the site stores nothing about you. It was called Capsule Planner until December 2026; [The name](../research/naming.md) records why it changed.

## Run your own copy

You need Vite+ (`vp`). Then:

```sh
vp install
vp run dev
```

The dev server shows the site on your computer. To build the static site:

```sh
vp run build
vp run preview
```

The build is written to `.vitepress/dist/`.

## Publish on GitHub Pages

The site works on GitHub Pages as a project site, at `https://<user>.github.io/the-third-outfit/`. Publish the built folder from your own repository's Pages settings. The site's base path is set when it is built, so a different repository name needs the matching base path.

## Bring your own model

The Canvas works without AI. To add AI, connect a model in the app's settings:

1. **On your own machine first.** A model served by Ollama or LM Studio runs on your computer, and nothing leaves it.
2. **Or a hosted provider, with your own key.** The key stays in memory unless you ask the app to remember it.

The browser talks to the model directly. Nothing passes through the site, and the site ships no key. The AI asks questions and may suggest one thing at a time when you ask. It never fills the capsule and never shops for you.

## Maintenance of the repo

- Run `vp check` before you commit. It runs format, lint, and type checks.
- Run `vp run build` to check that every link works.
- Use relative links to the `.md` file between pages, for example `[the three-outfit test](../learn/outfits.md#the-three-outfit-test)`.
- Keep one example. Every page uses the Everyday capsule for Spring 2027, and the app’s example is the same.
- Add research first, then turn it into Learn pages: see [Research](../research/index.md).
