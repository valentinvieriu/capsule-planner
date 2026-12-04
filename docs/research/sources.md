---
title: Sources
description: Notes on the sources behind the guide, with what each adds and what to check.
---

# Sources

A source is anything the guide relies on: an article, a book, a video, or a person’s advice. Keep a short note for each, so you can judge how far to trust it.

## How to note a source

For each source, write:

1. **What it is.** Title, author, date, and the link.
2. **What it says.** Two or three sentences in your own words.
3. **What to check.** Whether it sells something, how old it is, and whether it fits your climate and your life.
4. **Where it goes.** The Learn page the idea belongs on, if any.

## Sources

::: tip TODO
Add the first sources here, one section each, using the four notes above. Start with the Wikipedia article on [capsule wardrobes](https://en.wikipedia.org/wiki/Capsule_wardrobe).
:::

## Sources for the Capsule Canvas

### Sardrobe

1. **What it is.** [Sardrobe](https://github.com/omarkawach/sardrobe), an open-source digital wardrobe by Omar Kawach (MIT licence, 2026).
2. **What it says.** Catalogue every piece with a category, subcategory, colour, seasons, and occasions; build outfits by filling roles (top, bottom, outerwear, shoes, bag, belt, accessories); let a small on-device model draft an outfit by answering only with catalogue keys, which code checks before the person reviews the draft.
3. **What to check.** It has no capsules, it stores photos on a server, and its AI fills in missing pieces itself.
4. **Where it goes.** The Capsule Canvas: its categories, colours, seasons, occasions, and outfit roles (`core/taxonomy.ts`), and the key-only outfit draft (`ai/draft-outfit.ts`).

## Sources for the AI approach

The guide’s approach to AI follows Advait Sarkar’s TED talk, “[How to stop AI from killing your critical thinking](https://www.ted.com/talks/advait_sarkar_how_to_stop_ai_from_killing_your_critical_thinking)”. Its point is that AI should “challenge, not obey”.
