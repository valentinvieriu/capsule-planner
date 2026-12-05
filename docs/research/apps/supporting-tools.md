---
title: Supporting Tools
description: Colour analysis quizzes, virtual drapes and body shape calculators, what they ask, what they return, and what the Canvas could borrow.
aside: false
pageClass: research-study-page
---

# Supporting tools

_Checked 5 December 2026 · Part of [Wardrobe apps compared](./index.md)_

Some apps start before the wardrobe. They try to work out which colours and cuts suit you, then build everything else on that answer. None of this is on the Canvas today. This page records how these tools work, so we can decide what, if anything, a supporting tool of ours should do. The ideas behind them are taught in [Colours That Suit You](../../learn/your-colours.md) and [Fit, Fabric, and Quality](../../learn/fit-and-fabric.md).

<nav class="research-index" aria-label="Supporting tools">
  <a href="#colour-analysis"><strong>Colour analysis</strong><small>A quiz, a selfie, a virtual drape</small></a>
  <a href="#body-shape"><strong>Body shape</strong><small>Four sliders and a silhouette</small></a>
  <a href="#what-they-have-in-common"><strong>In common</strong><small>A type, and a list of rules</small></a>
  <a href="#what-the-canvas-could-borrow"><strong>For the Canvas</strong><small>Ideas, not plans</small></a>
</nav>

## Colour analysis

### Fashionfy: a quiz, then a selfie

[Fashionfy](https://www.fashionfy.app/p1) opens on its answer: a model labelled **Pastel Summer**, with five pastel dots for her palette. Seven steps follow, one question per screen with a progress counter: eye colour from twelve photographed irises, hair colour from twelve swatches, skin tone from six, a promise of "a capsule wardrobe designed to last for years", a choice of four aesthetics, and finally a selfie "for a color analysis". We answered with sample choices and stopped at the selfie.

<div class="research-plates">
  <ResearchScreen screen="fashionfy/start-1" />
  <ResearchScreen screen="fashionfy/profile-1" />
  <ResearchScreen screen="fashionfy/profile-2" />
  <ResearchScreen screen="fashionfy/profile-3" />
</div>

### The virtual drape

A promotional video for the same product, found on Pinterest, shows the idea the quiz leads to. A selfie sits inside a ring of swatches from one season at a time. Cool jewel tones, soft cool tones and bright warm tones are each marked **No**; warm earthy browns, olives and rust get **Yes**, and the face smiles. It ends on the four rings side by side and a **Take selfie** button.

<div class="research-plates">
  <ResearchScreen screen="fashionfy/drape-1" />
  <ResearchScreen screen="fashionfy/drape-2" />
  <ResearchScreen screen="fashionfy/drape-3" />
</div>

This is the classic drape test, done in software: an analyst holds fabric of one colour after another under a client's face and judges which flatter. The video is ten seconds long; its playlist is kept, unpublished, at `docs/research/inspiration/color-type.m3u`, and the frames above are all we keep of it.

**Worth noticing:** the ring makes the comparison immediate, because the same face is seen against four palettes in turn. The verdict, though, is the app's. Light, camera and screen all change how skin and swatches look, and nothing on screen says how sure the result is.

### Outfit Makerz: a colour studio without a photo

[Outfit Makerz's Color Studio](https://outfitmakerz.com/color-studio/) skips the selfie. You choose one of four illustrated skin models (Fair, Tan, Olive, Deep, each tagged cool, warm or neutral) and one of eight fabric drapes, and a **Harmony** line judges the pair. Terracotta on the cool model is **Low Harmony**; on the warm model it is **High Harmony**. Four season tabs list eight swatches each, metals to wear, and celebrities said to share the season.

<div class="research-plates">
  <ResearchScreen screen="outfit-makerz/profile-3" />
  <ResearchScreen screen="outfit-makerz/profile-4" />
</div>

**Worth noticing:** the rule (warm drape on warm skin) is written out, which is more than the selfie apps show. But the description of Warm Autumn calls it both muted and "highly saturated", which are opposites in colour terms.

### Cladwell: a palette kept apart from the outfit

Cladwell turns its style quiz into a **Style Map**: a seasonal palette and style words that sit on their own screen, separate from the daily outfit.

<div class="research-plates">
  <ResearchScreen screen="cladwell/style-map" />
</div>

## Body shape

### Outfit Makerz: four sliders and a silhouette

[The Shape Calculator](https://outfitmakerz.com/calculator/) has four sliders, for shoulders, bust or chest, waist and hips in centimetres, and a sketched figure that changes as you drag. It names a silhouette (Pear / Triangle, Inverted Triangle and others), states the measurement behind it ("Your hips (95cm) are wider than your upper body (90cm)"), and lists stylist do's and don'ts. Results can be saved to a history.

<div class="research-plates">
  <ResearchScreen screen="outfit-makerz/profile-1" />
  <ResearchScreen screen="outfit-makerz/profile-2" />
</div>

**Worth noticing:** showing the measurement behind the label is good: you can see why. The advice is not built for everyone, though. Set to **Men's Ratios**, the starting numbers change but the do's still recommend A-line skirts and fit-and-flare dresses.

## What they have in common

1. **They assign a type.** A season, a silhouette, an aesthetic. Everything after is a list of rules for that type.
2. **Self-report or a photo.** Swatch quizzes depend on how you see your own eyes and skin; selfies depend on the light, the camera and the screen. Neither shows how uncertain the result is.
3. **Confident verdicts.** No, Yes, Low Harmony, Don'ts. None asks what you already wear and like.
4. **A funnel.** Both products lead from the tool to an account: Fashionfy to its app, Outfit Makerz to "Start Styling" behind a sign-in.

## What the Canvas could borrow

Ideas for a later iteration, not plans. Each has to keep to the principle of [your judgement over the algorithm’s](../../principles.md): the person decides, and nothing is a score.

1. **Drape with your own pieces.** The virtual drape is a good picture of a real test. The Canvas could show the colours of a capsule's tops as large swatches, or next to the camera image, in the browser only, with nothing sent anywhere, and let the person say which they like near their face. The Everyday capsule's open question, whether you would wear the Burgundy shirt this spring, is exactly this test.
2. **Mark what sits near the face.** Colour suitability matters most for tops, collars, scarves and outerwear, much less for trousers and shoes. A palette split into "near the face" and "the rest" would show where to be careful.
3. **Show outfit contrast as a fact.** From the swatches the Canvas already stores, it could note which outfits pair a light top with a dark bottom and which are tonal, without judging either. A person who knows they prefer quiet contrast can look for it.
4. **Fit notes, not a body type.** Instead of a silhouette label, keep what you learn per piece: the sleeve that ran long, the rise that sat low. The [fit points](../../learn/fit-and-fabric.md#fit-points) already name where to look.

What to avoid: a season or a shape assigned as a fact, celebrity matches, rules that assume one gender, and a model's verdict on a photo of a face.
