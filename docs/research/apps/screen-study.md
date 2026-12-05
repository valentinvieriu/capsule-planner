---
title: Hands-on Screen Study
description: Hands-on notes on capsule builders, outfit editors and weekly planners, with what each screen suggests for the Canvas.
aside: false
pageClass: research-study-page
---

# Hands-on screen study

A capsule app can start with a rack of clothes, a finished look or a week you need to dress for. That first screen tells you what the app treats as the job. These examples show where each approach gives the wearer control, what feedback arrives before saving, and what The Third Outfit can borrow.

This page reads a few screens closely. To compare every app side by side, see the [app comparison](./index.md) and the [screen patterns](./patterns.md).

<nav class="research-index" aria-label="Screen study sections">
  <a href="#build-a-capsule"><strong>Build a capsule</strong><small>Count, check or curate pieces</small></a>
  <a href="#plan-and-pack"><strong>Plan and pack</strong><small>Turn saved outfits into a week or a bag</small></a>
  <a href="#compose-an-outfit"><strong>Compose an outfit</strong><small>Choose the pieces, then decide how to show them</small></a>
  <a href="#indie-builders"><strong>Indie builders</strong><small>Swap one piece, keep the rest</small></a>
</nav>

_Checked 5 December 2026._ **Live capture** means a public screen opened in a fresh browser; only stock or demo data was used. **Maker screen**, **demo still** and **example illustration** are first-party materials, not independent app tests. Select an image for a larger view; **Source** opens the original. These notes describe interface choices, not the quality of styling advice.

## Build a capsule

### Outfit Makerz: a capsule in three steps

[Open the live planner](https://outfitmakerz.com/capsule-planner/). Product cards do the talking: choose an aesthetic, tap **+** on a garment, and see it join the canvas. The pale canvas and red accents lead from catalogue to selection to preview. The catalogue needs no photos from you. In the public test, five pieces filled the canvas and **Generate Combo** named a top, bottom and shoes. The size updated to 5/10, but the **Active Combinations** panel still showed its empty message. The page promises a live total; this test did not confirm it.

<div class="research-plates">
  <ResearchScreen screen="outfit-makerz/start">
    Notice how the count, slots and next step are visible before you add a piece.
  </ResearchScreen>
  <ResearchScreen screen="outfit-makerz/result">
    The suggested fit appears even though the count panel still looks empty. Name the states separately: possible, suggested and saved.
  </ResearchScreen>
</div>

**Worth checking:** Can a count make a gap easier to act on? Keep the counter visible, but show which saved outfits a piece appears in before asking whether another piece belongs.

### CapsuleMath: a count you can question

[Open CapsuleMath](https://capsulemath.app/). The interface looks more like a calculator than a closet. Names and swatches are enough to start. You can rule out a pairing, limit accents, or include outfits with and without layers. In the sample, marking White tee and Dark jeans as incompatible dropped the total from 78 to 72 without removing a piece. The wearer can see what their judgement changes.

<div class="research-plates">
  <ResearchScreen screen="capsulemath/rules">
    Compatibility is a control you can change, not a verdict delivered by a stylist.
  </ResearchScreen>
</div>

**Worth checking:** Try a simple pair test for the Burgundy shirt: would wear, would not wear, or not tried. Keep “not tried” separate from “no”.

### Drobe: a finished capsule you can explore first

[Open the starter capsules](https://drobe.day/capsules). Each illustrated example has a name, a palette, an item count, outfits and fabric care notes. You can open a separate demo wardrobe. The composer runs in the other direction: choose looks you already saved, trim the pieces and preview a shareable capsule.

<div class="research-plates">
  <ResearchScreen screen="drobe/first-rail">
    The sample has a purpose and a palette before it asks you to provide a wardrobe.
  </ResearchScreen>
</div>

**Worth checking:** Let someone explore the Everyday capsule without replacing a board they started. Keep “try an example” distinct from “add to my wardrobe”.

### Cladwell and ORBIT: a stylist points out gaps

[Cladwell](https://cladwell.com/app) puts a suggested outfit on Today and uses the Style tab for palette and style direction. The person sees a ready-to-wear result before opening the closet. [ORBIT](https://orbitshopping.app/features/capsule-wardrobe-planner) presents outfit coverage and purchase checks. Its public home page labels the illustrated wardrobe as sample clothes, rather than a live account view.

<div class="research-plates">
  <ResearchScreen screen="cladwell/today">
    Today starts with a suggested look and offers wearing it or trying another route.
  </ResearchScreen>
  <ResearchScreen screen="cladwell/style-map">
    The seasonal palette and style labels sit apart from the daily outfit.
  </ResearchScreen>
  <ResearchScreen screen="orbit/example">
    The mock phone puts the proposed outfit below a bright wardrobe grid. It does not show how the app reached the recommendation.
  </ResearchScreen>
</div>

**Worth checking:** Distinguish a piece an algorithm rarely suggests from one you rarely choose or wear. These are three different reasons to look again.

### Wornly: show what each piece contributes

[Wornly’s maker guide](https://toolboxday.com/en/apps/capsule-wardrobe-how-many-pieces/) shows a dark capsule grid with the total above it and a separate, lighter declutter view. There, each piece gets a share of the combinations it helps make, rather than a single score for the closet. [Closet Log](https://play.google.com/store/apps/details?id=com.coddykit.capsulewardrobe) offers a different follow-up: a challenge to live in a capsule and review what you actually wore. That is a useful check on any calculated number.

<div class="research-plates">
  <ResearchScreen screen="wornly/capsule">
    The number is prominent and the garments it describes stay on the same screen.
  </ResearchScreen>
  <ResearchScreen screen="wornly/declutter">
    A ranking can be a prompt to inspect a piece. It is not a reason to retire it without looking at the outfits that need it.
  </ResearchScreen>
</div>

## Plan and pack

### PackFormulas: a calendar and a separate wear record

::: warning Not linked
On 5 December 2026 the PackFormulas planner page loaded a third-party pop-under ad script that sent our test browser to fake download pages, so this page no longer links to it. The screen below was captured earlier.
:::

The example loads a full wardrobe and a sample week without requiring an account. There is a dedicated builder for a day, a weekly view, and separate controls for marking a look worn. You can use names, colours and illustrations before adding photos.

<div class="research-plates">
  <ResearchScreen screen="packformulas/week">
    A day can have a saved look without having been worn. Filling empty dates does not have to replace the rest of the week.
  </ResearchScreen>
</div>

**Worth checking:** Put **Office day** and **Meeting day** on successive days. A list should show one pair of Grey trousers; the week should still show two planned uses. Record a wear only when you confirm it.

### InteliDress, Indyx and Stylebook: derive the bag from the looks

[InteliDress](https://intelidress.app/videos/packing-list) uses a checklist grouped by clothing category, with thumbnails, checked rows and a packed count. [Indyx](https://www.myindyx.com/blog/travel-capsule-wardrobe/europe/) builds a checklist from outfits in a Collection. [Stylebook](https://www.stylebookapp.com/features.html) separates the looks in a packing list from the component pieces. The useful detail is not another calendar. It is one source of truth when the same trousers appear in three outfits.

<div class="research-plates">
  <ResearchScreen screen="intelidress/pack">
    A packed count and checked rows tell you what is in the bag, not what you plan to wear.
  </ResearchScreen>
  <ResearchScreen screen="indyx/trip">
    The trip has a name and dates before you attach looks. The linked guide shows how the outfits then populate a checklist.
  </ResearchScreen>
  <ResearchScreen screen="stylebook/packing">
    A list of pieces is easier to use at the suitcase than a gallery of complete outfits.
  </ResearchScreen>
</div>

**Worth checking:** When you swap a piece in one outfit, show which days and packing entries changed. Do not silently remove a piece still used elsewhere.

## Compose an outfit

### Stylebook, InteliDress and Acloset: layout is not membership

[Stylebook](https://www.stylebookapp.com/features.html) gives you an open space to arrange cutouts. [InteliDress](https://intelidress.app/videos/outfit-collage) makes arranging a separate action, with handles for position and scale and the option to add text. [Acloset](https://www.acloset.app/) also shows a manual outfit editor distinct from its stylist chat. The screen design can distinguish selecting what to wear from making a picture of it.

<div class="research-plates">
  <ResearchScreen screen="stylebook/looks">
    Named collections sit above the editor. A saved look can be found again by purpose, not by the shape of its collage.
  </ResearchScreen>
  <ResearchScreen screen="intelidress/collage">
    The preview and the item list sit on separate levels. The linked video shows position and scale controls.
  </ResearchScreen>
  <ResearchScreen screen="acloset/outfit-1">
    Manual composition has its own surface. It does not depend on asking the stylist.
  </ResearchScreen>
</div>

**Worth checking:** Keep the Canvas’s named roles for deciding what belongs. A richer preview should not make you drag pieces into place just to save an outfit.

[Twelve70](https://www.twelve70.com/blog/outfitbuilder) starts its calculator with a piece you want to wear and also offers a manual builder. [Whering](https://whering.co.uk/thoughts/whats-new-on-Whering) lets you keep a piece fixed while trying new pairings. [Sardrobe](https://sardrobe.com/) uses a photo-based canvas and lets you review cutouts before saving them. These are good references for getting from one known piece to a second usable look.

<div class="research-plates">
  <ResearchScreen screen="twelve70/builder">
    White space keeps attention on the silhouette. The strip below the mannequin is where you make changes.
  </ResearchScreen>
  <ResearchScreen screen="twelve70/preview">
    The pose stays still across the example screens. That makes a change of colour or layer easier to compare.
  </ResearchScreen>
</div>

## Indie builders

### Libre Closet and Wardrowbe: keep what already works

[Libre Closet](https://github.com/Lazztech/Libre-Closet) uses dark, compact rows for roles. Each row has controls to swap or remove one piece. The [Wardrowbe](https://github.com/Anyesh/wardrowbe) maker shows results with weather, a short reason, then garment thumbnails. Its Pairings dialog starts with a fixed shirt and asks how many alternatives you want.

<div class="research-plates">
  <ResearchScreen screen="libre-closet/builder">
    Arrows next to a row make it clear which piece will change.
  </ResearchScreen>
  <ResearchScreen screen="wardrowbe/suggest">
    The reason appears before the next action. You can read it without opening a second panel.
  </ResearchScreen>
  <ResearchScreen screen="wardrowbe/pairings">
    The piece you are keeping stays visible while you ask for alternatives.
  </ResearchScreen>
</div>

**Worth checking:** Keep every part of **Office day** fixed except footwear. Try a swap, show what changed, and save it only if you choose.

### Source-only and sign-in-limited projects

These are useful patterns to trace, not verified in-app screens.

| Project                                                                                                                            | Evidence                                | What to look for                                                                                                                                                                       |
| ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ChromaCloset](https://github.com/VathilaHerath/chromacloset/blob/main/index.html)                                                 | Source                                  | A locked piece stays fixed while colour harmony and occasion change. Compare this with replacing an entire look.                                                                       |
| [LugaFata](https://github.com/ishworgh/Lugafata#what-it-does)                                                                      | Maker documentation                     | Required pieces survive a shuffle. Planned, saved and worn are separate actions.                                                                                                       |
| [CapsuleTravel](https://capsule-style-planner.lovable.app/)                                                                        | Public landing; editor requires sign-in | The [route source](https://github.com/Ferid312/capsule-style-planner/blob/main/src/routes/_authenticated/trip.%24id.tsx) separates the checkable Packing List from the daily Lookbook. |
| [Smart Closet](https://github.com/lboetzle/smart-closet/blob/master/WORKFLOW.md)                                                   | Build diary and source                  | A rain toggle and laundry queue make availability visible. A garment category can need a different care rule.                                                                          |
| [Closet Lint](https://github.com/stephthegeek/closetlint) and [Vestio](https://github.com/andreas-altamirano/vestio)               | Maker documentation                     | Useful references for local records and import correction, not the clearest capsule builders.                                                                                          |
| [Outfit Formulas](https://apps.apple.com/us/app/outfit-formulas-style-planner/id6447664832) and [Alta](https://www.altadaily.com/) | First-party product descriptions        | Substitutions can teach a reusable formula; a stylist-led daily flow prioritises a ready-made answer.                                                                                  |

## Three changes worth testing on the Canvas

1. **Open the example without touching your wardrobe.** Borrow Drobe’s separation between sample and personal state. Start with the Everyday capsule and make the exit obvious.
2. **Trace a number back to one piece.** Use CapsuleMath’s editable assumptions and Outfit Makerz’s immediate feedback. Show the Burgundy shirt’s possible combinations next to its saved uses. Do not label an untried pairing as bad.
3. **Change one piece, then review the consequences.** Borrow the fixed role from Libre Closet and the packing distinction from InteliDress. Show what a shoe swap would change before saving the outfit or changing a future week.

The [product survey](../wardrobe-software.md) covers the market and research sources more broadly. The [indie notes](../indie-capsule-apps.md) trace the outfit rules at specific code revisions.
