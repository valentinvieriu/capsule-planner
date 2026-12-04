<script setup lang="ts">
/* eslint-disable one-var, sort-vars, no-ternary, no-magic-numbers -- House style for view helpers: one declaration list, ternaries for choices. */
// The capsule sheet: the Everyday capsule as a printed reference card. One row
// For each category (a label and what it holds, then the pieces with their
// Names), and a row of named outfits as flat-lay stacks. Everything comes from
// The example board; the categories carry the Capsule Canvas's own labels.
//
// The guide also shows parts of the example beside the idea they illustrate:
// `variant="outfits" only="office-day,evening"` shows those outfits, and
// `variant="strip" only="grey-trousers,white-shirt" label="Core"` shows one row
// Of pieces, which may come from the wardrobe outside the capsule.
//
// Images carry an empty alt where the piece's name is printed beside them, and
// The piece's name as alt where it is not (the outfit stacks).
import { computed } from "vue";
import { EXAMPLE_CAPSULE_ID, createExampleBoard } from "../tools/capsule-canvas/core/example";
import {
  type Board,
  type Outfit,
  type Piece,
  pieceById,
  piecesOfCapsule,
} from "../tools/capsule-canvas/core/model";
import { examplePhotoUrl } from "../tools/capsule-canvas/ui/example-photo";

const props = withDefaults(
    defineProps<{
      variant?: "full" | "pieces" | "outfits" | "strip";
      compact?: boolean;
      // Ids, separated by commas: the outfits to show, or the strip's pieces.
      only?: string;
      // The strip's label and the line under it.
      label?: string;
      note?: string;
      // One sentence under the figure: what to notice.
      caption?: string;
    }>(),
    { variant: "full", compact: false, only: "", label: "", note: "", caption: "" },
  ),
  // The five groups of the example, under the Capsule Canvas's category labels.
  GROUPS = [
    { id: "tops", label: "Tops", holds: "Shirts, T-shirts, knitwear", categories: ["tops"] },
    {
      id: "bottoms",
      label: "Bottoms",
      holds: "Trousers, chinos, jeans",
      categories: ["bottoms", "skirts", "dresses"],
    },
    { id: "outerwear", label: "Outerwear", holds: "Jackets and coats", categories: ["outerwear"] },
    { id: "shoes", label: "Shoes", holds: "Sneakers, loafers, boots", categories: ["shoes"] },
    {
      id: "accessories",
      label: "Accessories",
      holds: "Watch, belt, scarf, bag",
      categories: ["accessories", "bags"],
    },
  ] as const,
  NUMBER_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"],
  board: Board = createExampleBoard(),
  capsule = board.capsules.find((item) => item.id === EXAMPLE_CAPSULE_ID),
  pieces = (capsule && piecesOfCapsule(board, capsule)) || [],
  ids = props.only
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean),
  categoryRows = GROUPS.map((group) => ({
    id: group.id,
    label: group.label,
    holds: group.holds,
    pieces: pieces.filter((piece) =>
      (group.categories as readonly string[]).includes(piece.category),
    ),
  })).filter((row) => row.pieces.length),
  // A strip is one row of the pieces named, in the order given.
  rows =
    props.variant === "strip"
      ? [
          {
            id: "strip",
            label: props.label,
            holds: props.note,
            pieces: ids.flatMap((id) => pieceById(board, id) ?? []),
          },
        ]
      : categoryRows,
  // One outfit: top, bottom and shoes stacked; every other role beside them.
  STACK_ROLES: readonly string[] = ["top", "bottom", "shoes"],
  outfits =
    ids.length > 0
      ? ids.flatMap((id) => board.outfits.find((outfit) => outfit.id === id) ?? [])
      : board.outfits,
  looks = outfits.map((outfit: Outfit) => {
    const slots = outfit.slots.flatMap((slot) => {
        const piece = pieceById(board, slot.pieceId);
        if (!piece) {
          return [];
        }
        return [{ role: String(slot.role), piece }];
      }),
      stack = STACK_ROLES.flatMap((role) => slots.filter((slot) => slot.role === role));
    return {
      id: outfit.id,
      name: outfit.name,
      formula: outfit.stylingFormula,
      stack,
      beside: slots.filter((slot) => !STACK_ROLES.includes(slot.role)),
    };
  }),
  outfitsLabel = `${NUMBER_WORDS[looks.length] ?? looks.length} named outfits`,
  showPieces = computed(() => props.variant !== "outfits"),
  showOutfits = computed(
    () => props.variant !== "pieces" && props.variant !== "strip" && looks.some(Boolean),
  ),
  showHead = computed(() => props.variant === "full" || props.variant === "pieces"),
  summary = computed(() => {
    const name = capsule?.name ?? "Capsule",
      season = (capsule?.season && ` for ${capsule.season}`) || "";
    if (props.variant === "outfits") {
      return `${name}${season}: ${looks.map((look) => look.name).join(", ")}.`;
    }
    if (props.variant === "strip") {
      const names = rows.flatMap((row) => row.pieces.map((piece) => piece.name)).join(", ");
      return `${name}${season}, ${props.label || "pieces"}: ${names}.`;
    }
    return `The ${name}${season}: ${pieces.length} pieces in ${rows.length} categories.`;
  }),
  url = (piece: Piece): string | undefined => examplePhotoUrl(piece.photoId);
</script>

<template>
  <figure
    class="capsule-sheet"
    :class="{
      'is-compact': compact,
      'is-outfits': variant === 'outfits',
      'is-strip': variant === 'strip',
    }"
    :aria-label="summary"
  >
    <figcaption v-if="showHead" class="sheet-head">
      <span class="sheet-title">{{ capsule?.name }}</span>
      <span class="sheet-season">{{ capsule?.season }}</span>
    </figcaption>

    <template v-if="showPieces">
      <div v-for="row in rows" :key="row.id" class="sheet-row">
        <p class="sheet-label">
          <span class="sheet-label-name">{{ row.label }}</span>
          <span v-if="!compact && row.holds" class="sheet-label-holds">{{ row.holds }}</span>
        </p>
        <ul class="sheet-pieces" :aria-label="row.label">
          <li v-for="piece in row.pieces" :key="piece.id" class="sheet-piece">
            <img
              v-if="url(piece)"
              class="sheet-tile"
              :src="url(piece)"
              :alt="compact ? piece.name : ''"
              width="256"
              height="256"
              loading="lazy"
            />
            <span v-else class="sheet-tile" aria-hidden="true" />
            <span v-if="!compact" class="sheet-piece-name">{{ piece.name }}</span>
            <span v-if="piece.status === 'wishlist'" class="sheet-piece-note">to get</span>
          </li>
        </ul>
      </div>
    </template>

    <div v-if="showOutfits" class="sheet-row">
      <p v-if="variant !== 'outfits'" class="sheet-label">
        <span class="sheet-label-name">Outfits</span>
        <span v-if="!compact" class="sheet-label-holds">{{ outfitsLabel }}</span>
      </p>
      <ul class="sheet-outfits" aria-label="Outfits">
        <li v-for="look in looks" :key="look.id" class="sheet-outfit">
          <div class="sheet-look">
            <ul class="sheet-stack">
              <li v-for="slot in look.stack" :key="slot.role">
                <img
                  v-if="url(slot.piece)"
                  class="sheet-tile"
                  :src="url(slot.piece)"
                  :alt="slot.piece.name"
                  width="256"
                  height="256"
                  loading="lazy"
                />
              </li>
            </ul>
            <ul v-if="look.beside.length" class="sheet-beside">
              <li v-for="slot in look.beside" :key="slot.role + slot.piece.id">
                <img
                  v-if="url(slot.piece)"
                  class="sheet-tile"
                  :src="url(slot.piece)"
                  :alt="slot.piece.name"
                  width="256"
                  height="256"
                  loading="lazy"
                />
              </li>
            </ul>
          </div>
          <span class="sheet-outfit-name">{{ look.name }}</span>
          <span v-if="!compact && look.formula" class="sheet-outfit-formula">{{
            look.formula
          }}</span>
        </li>
      </ul>
    </div>

    <p v-if="caption" class="sheet-caption">{{ caption }}</p>
  </figure>
</template>

<style scoped>
.capsule-sheet {
  /* The paper is exactly the colour at the edge of every tile, so the images
     blend into it. It stays light in dark mode, like a printed card, so the
     ink is pinned to its light values instead of following the theme. */
  --sheet-paper: #f0ece7;
  --ds-ink-1: oklch(0.2 0.01 70);
  --ds-ink-2: oklch(0.3 0.01 70);
  --ds-ink-3: oklch(0.45 0.012 70);
  --ds-ink-4: oklch(0.52 0.012 70);
  --ds-rule: oklch(0.55 0.04 75 / 0.22);
  --tile: 5.5rem;
  --label: 11rem;

  margin: 1.5rem 0;
  padding: 1.75rem 2rem 1rem;
  border: 1px solid var(--ds-rule);
  border-radius: var(--ds-radius-lg);
  background: var(--sheet-paper);
  color: var(--ds-ink-2);
  text-align: left;
}
.capsule-sheet.hero-figure {
  /* The home hero passes the hero-figure class (theme/index.ts). */
  margin: 0;
  box-shadow: var(--ds-shadow-lg);
}
.capsule-sheet :is(ul, li, p) {
  margin: 0;
  padding: 0;
  list-style: none;
}
.capsule-sheet img {
  margin: 0;
}

.sheet-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--ds-rule);
}
.sheet-title {
  font-family: var(--ds-font-serif);
  font-size: var(--ds-text-2xl);
  line-height: var(--ds-leading-tight);
  color: var(--ds-ink-1);
}
.sheet-season {
  font-size: 0.6875rem;
  font-weight: var(--ds-weight-semibold);
  letter-spacing: var(--ds-tracking-label);
  text-transform: uppercase;
  color: var(--ds-ink-4);
}

.sheet-row {
  display: grid;
  grid-template-columns: var(--label) minmax(0, 1fr);
  gap: 1.5rem;
  align-items: start;
  padding: 1.5rem 0;
}
.sheet-row + .sheet-row {
  border-top: 1px solid var(--ds-rule);
}
.sheet-head + .sheet-row {
  border-top: 0;
}
.sheet-label {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding-top: 0.5rem;
}
.sheet-label-name {
  padding-bottom: 0.625rem;
  border-bottom: 1px solid var(--ds-rule);
  font-size: 0.75rem;
  font-weight: var(--ds-weight-bold);
  letter-spacing: var(--ds-tracking-label);
  text-transform: uppercase;
  color: var(--ds-ink-1);
}
.sheet-label-holds {
  font-size: var(--ds-text-sm);
  line-height: var(--ds-leading-snug);
  color: var(--ds-ink-3);
}

.sheet-pieces,
.sheet-outfits {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 0.75rem;
}
.sheet-piece {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: var(--tile);
  text-align: center;
}
.sheet-tile {
  display: block;
  width: var(--tile);
  height: var(--tile);
  border: 0;
  background: transparent;
  object-fit: contain;
}
.sheet-piece-name {
  margin-top: 0.125rem;
  font-size: 0.75rem;
  line-height: var(--ds-leading-snug);
  color: var(--ds-ink-2);
}
.sheet-piece-note {
  margin-top: 0.125rem;
  font-size: 0.6875rem;
  font-style: italic;
  color: var(--ds-ink-4);
}

.sheet-outfits {
  gap: 1.5rem 2rem;
}
.sheet-outfit {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}
.sheet-look {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}
.sheet-stack {
  display: flex;
  flex-direction: column;
  width: var(--tile);
}
/* The tiles overlap a little so the stack reads as one look; the garment
   above sits on top of the one below. */
.sheet-stack li {
  position: relative;
}
.sheet-stack li + li {
  margin-top: calc(var(--tile) * -0.08);
}
.sheet-stack li:nth-child(1) {
  z-index: 3;
}
.sheet-stack li:nth-child(2) {
  z-index: 2;
}
.sheet-stack li:nth-child(3) {
  z-index: 1;
}
.sheet-beside {
  display: flex;
  flex-direction: column;
  width: calc(var(--tile) * 0.7);
}
.sheet-beside .sheet-tile {
  width: calc(var(--tile) * 0.7);
  height: calc(var(--tile) * 0.7);
}
.sheet-outfit-name {
  font-family: var(--ds-font-serif);
  font-size: var(--ds-text-lg);
  color: var(--ds-ink-1);
}
.sheet-outfit-formula {
  max-width: 9.5rem;
  margin-top: -0.25rem;
  font-size: 0.75rem;
  line-height: var(--ds-leading-snug);
  color: var(--ds-ink-3);
  text-align: center;
}

.capsule-sheet .sheet-caption {
  margin: 0.5rem 0 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--ds-rule);
  font-size: var(--ds-text-sm);
  line-height: var(--ds-leading-snug);
  color: var(--ds-ink-3);
}

/* The label keeps its column wherever the sheet is placed (the principles
   page sets a column on every paragraph), and in a narrow column it sits
   above its pieces. */
.capsule-sheet {
  container-type: inline-size;
}
.capsule-sheet .sheet-label {
  grid-column: 1;
}
@container (max-width: 34rem) {
  .sheet-row {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.875rem;
  }
  .capsule-sheet .sheet-label {
    padding-top: 0;
  }
}

/* Narrow screens: the label sits above its pieces. */
@media (max-width: 639px) {
  .capsule-sheet {
    padding: 1.25rem 1.25rem 0.5rem;
    --tile: 4.75rem;
  }
  .sheet-row {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.875rem;
  }
  .sheet-label {
    padding-top: 0;
  }
}

/* Outfits alone (Learn, Outfits): the page's heading names the row, so the
   looks take the whole width. */
.is-outfits .sheet-row {
  grid-template-columns: minmax(0, 1fr);
  padding: 0.5rem 0;
}
.is-outfits .sheet-outfits {
  justify-content: space-around;
}

/* A strip (one row of chosen pieces beside the text that discusses them). */
.is-strip {
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}

/* Compact (the home hero): small tiles with no names (the alt text carries
   them), a small label above each row, and short rows side by side. */
.is-compact {
  --tile: 3.75rem;

  display: flex;
  flex-wrap: wrap;
  column-gap: 2rem;
  padding: 1.25rem 1.25rem 0.75rem;
}
.is-compact .sheet-head {
  flex-basis: 100%;
  margin-bottom: 0.25rem;
}
.is-compact .sheet-row + .sheet-row {
  border-top: 0;
}
.is-compact .sheet-title {
  font-size: var(--ds-text-xl);
}
.is-compact .sheet-row {
  grid-template-columns: minmax(0, 1fr);
  gap: 0.375rem;
  padding: 0.625rem 0;
}
.is-compact .sheet-label {
  padding-top: 0;
}
.is-compact .sheet-label-name {
  padding-bottom: 0;
  border-bottom: 0;
  font-size: 0.6875rem;
  color: var(--ds-ink-3);
}
.is-compact .sheet-pieces {
  gap: 0.5rem 0.375rem;
}
.is-compact .sheet-piece {
  width: var(--tile);
}
.is-compact .sheet-piece-note {
  font-size: 0.625rem;
}
</style>
