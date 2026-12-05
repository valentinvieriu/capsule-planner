---
title: Using the Canvas
description: How the app works, in one page.
---

# Using the Canvas

The [Canvas](./index.md) has three sections, in the order you use them: **Wardrobe → Capsules → Outfits**. You make the decisions. The app keeps your pieces, shows what is missing, and never rates your capsule.

This page says what each button does. The ideas behind them are in [Learn](../learn/index.md), and [Building a Capsule](../learn/building-a-capsule.md) follows the same three sections step by step.

## Wardrobe

Every piece you own, want, or have retired. Each piece has a name, a category and subcategory, a colour, seasons, occasions, a status (owned, wishlist, retired), a description, notes, and an optional photo.

- **Add piece** asks for a name and a category, then opens the piece to fill in the rest.
- **Add from photos** takes one or more photos. Each becomes a draft named after its file. Check each draft and save it, or discard it.
- Search, filter by any field, and group the pieces by category, colour, season, occasion, or status. Retired pieces are hidden unless you filter for them.

## Capsules

A capsule is a selection of wardrobe pieces for a season or a purpose. A piece can be in several capsules. A wishlist piece in a capsule is a piece **to get**.

A capsule's page shows its colours, the counts (pieces, to get, outfits, possible combinations), its pieces by category, its outfits, and the gaps code can see:

- no top, bottom, or shoes (a dress counts as a top and a bottom);
- a piece that none of the capsule's outfits uses;
- an outfit that uses a piece outside the capsule;
- a retired piece, or a piece still to get.

The counts are facts, not a score. An empty list of gaps does not mean the capsule works. That is your call.

## Outfits

An outfit fills roles: top, bottom, outerwear, shoes, bag, belt, and any number of accessories. Build one in two steps:

1. **Compose.** Pick pieces from the capsule (or the whole wardrobe). Each piece goes to its role.
2. **Describe.** Name it, and add the styling formula ("shirt + tailored trouser + clean sneaker"), why it works, occasions, seasons, where the idea came from, and whether it is ready to wear.

Nothing is saved until you press **Save outfit**.

The **Outfits** gallery shows the pieces together. It uses each piece's photo when available and its colour swatch otherwise. Select an outfit to open it in the builder.

## AI, with your own model

Open **Model settings** to choose a model: one on your computer (Ollama, LM Studio), a hosted provider with your own key, or the scripted **Demo**. Your browser talks to the provider directly.

- **Challenge the capsule**, on a capsule's page, asks up to three questions about it. It never changes the capsule, and its answer is not saved.
- **Suggest pieces**, in the outfit builder, proposes pieces for a request such as "dinner out, no jacket". The model may only name pieces you own; code drops anything else and tells you what is missing. "Use these pieces" puts them in the builder, and you still save the outfit.

## Start demo, export, import

**Start demo** loads an illustrated wardrobe of sixteen pieces, the "Everyday capsule" for Spring 2027, and five outfits. Open **Outfits** to see how the pieces go together. The example is unfinished on purpose: it has a shirt in no outfit and a pair of shoes still to get, so the **Gaps** list has something to show. [The Everyday Capsule](../learn/the-everyday-capsule.md) walks through it. You can replace or remove a demo image in the piece editor. **Clear** empties the board. Both actions can be undone.

[Where the demo images come from](../research/sources.md#everyday-capsule-images) is in Research.

**Export** downloads everything as a JSON file; tick **Include photos** to put your uploaded photos in it too (the demo images stay on the site, and an imported board still shows them). **Import** loads such a file and replaces what is on screen.

## Where the data lives

The board is saved in this browser's `localStorage` (`capsule-planner:board`, the site's earlier name, kept so that no saved board is lost) and uploaded photos are saved in its IndexedDB. The demo images are served with the site. Your board stays on your computer, and another browser starts empty. Export to keep a copy or to move it.

The app's categories, colours, seasons, occasions, and outfit roles are adapted from [Sardrobe](../research/sources.md#sardrobe).
