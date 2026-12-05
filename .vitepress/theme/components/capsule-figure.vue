<script setup lang="ts">
/* eslint-disable func-style, no-ternary, one-var, sort-vars, no-magic-numbers, max-statements, max-lines, id-length, unicorn/no-array-callback-reference -- House style for view helpers: one declaration list, ternaries for choices. */
// The guide's figures: one idea each, drawn with the pieces of the Everyday
// Capsule so a picture always matches the text beside it. Everything comes
// From the example board. What is typed here is the guide's own judgement:
// Which colours are neutrals, and where a piece sits between smart and casual.
//
//   <CapsuleFigure kind="levels" />    wardrobe -> capsule -> outfits
//   <CapsuleFigure kind="palette" />   the colours in three groups
//   <CapsuleFigure kind="values" />    each colour's lightness and chroma
//   <CapsuleFigure kind="contrast" />  each outfit's top against its bottom
//   <CapsuleFigure kind="matrix" />    every top with every bottom
//   <CapsuleFigure kind="ladder" />    smart to casual, by category
//   <CapsuleFigure kind="tally" />     outfits per piece
//   <CapsuleFigure kind="sum" />       tops × bottoms × shoes
//   <CapsuleFigure kind="anatomy" only="cool-day" />   one outfit by role
//   <CapsuleFigure kind="fit" />       fit points on a shirt and trousers
//   <CapsuleFigure kind="looks" looks="Monday: navy-oxford grey-trousers white-sneakers; …" />
//
// The paper stays light in dark mode, like the capsule sheet: the images are
// Drawn on it.
import { EXAMPLE_CAPSULE_ID, createExampleBoard } from "../tools/capsule-canvas/core/example";
import {
  type Board,
  type Outfit,
  type Piece,
  allPieces,
  outfitsOfCapsule,
  pieceById,
  piecesOfCapsule,
} from "../tools/capsule-canvas/core/model";
import { OUTFIT_ROLES, ROLE_LABELS, swatchOf } from "../tools/capsule-canvas/core/taxonomy";
import { capsuleCounts } from "../tools/capsule-canvas/core/checks";
import { examplePhotoUrl } from "../tools/capsule-canvas/ui/example-photo";
import { chromaOf, contrastOf, contrastWord, lightnessOf } from "./colour";

type Kind =
  | "levels"
  | "palette"
  | "values"
  | "contrast"
  | "matrix"
  | "ladder"
  | "tally"
  | "sum"
  | "anatomy"
  | "fit"
  | "looks";

const props = withDefaults(
    defineProps<{
      kind: Kind;
      // Anatomy: the outfit's id.
      only?: string;
      // Looks: "Label: id id id; Label: id id id".
      looks?: string;
      title?: string;
      caption?: string;
    }>(),
    { only: "", looks: "", title: "", caption: "" },
  ),
  board: Board = createExampleBoard(),
  capsule = board.capsules.find((item) => item.id === EXAMPLE_CAPSULE_ID),
  inCapsule = capsule ? piecesOfCapsule(board, capsule) : [],
  owned = inCapsule.filter((piece) => piece.status === "owned"),
  outfits = outfitsOfCapsule(board, EXAMPLE_CAPSULE_ID),
  counts = capsuleCounts(board, EXAMPLE_CAPSULE_ID),
  url = (piece: Piece): string | undefined => examplePhotoUrl(piece.photoId),
  piece = (id: string): Piece[] => {
    const found = pieceById(board, id);
    return found ? [found] : [];
  },
  ofCategory = (pieces: readonly Piece[], category: string): Piece[] =>
    pieces.filter((item) => item.category === category),
  tops = ofCategory(owned, "tops"),
  bottoms = ofCategory(owned, "bottoms"),
  shoes = ofCategory(owned, "shoes"),
  plural = (count: number, one: string, many: string): string =>
    `${count} ${count === 1 ? one : many}`,
  // Levels: the wardrobe by category, so the two grids read the same way.
  CATEGORY_ORDER = ["tops", "bottoms", "outerwear", "shoes", "accessories"],
  wardrobe = CATEGORY_ORDER.flatMap((category) => ofCategory(allPieces(board), category)),
  isInCapsule = (item: Piece): boolean => inCapsule.some((other) => other.id === item.id),
  // An outfit as a stack: top, bottom and shoes, then what is worn with them.
  STACK_ROLES: readonly string[] = ["top", "bottom", "shoes"],
  stackOf = (outfit: Outfit): { stack: Piece[]; beside: Piece[] } => ({
    stack: STACK_ROLES.flatMap((role) =>
      outfit.slots.filter((slot) => slot.role === role).flatMap((slot) => piece(slot.pieceId)),
    ),
    beside: outfit.slots
      .filter((slot) => !STACK_ROLES.includes(slot.role))
      .flatMap((slot) => piece(slot.pieceId)),
  }),
  outfitStacks = outfits.map((outfit) => ({
    id: outfit.id,
    label: outfit.name,
    ...stackOf(outfit),
  })),
  // Palette: the guide's three groups. The app files burgundy under Red and
  // Spells Gray; the guide says burgundy and grey.
  PALETTE_GROUPS = [
    { label: "Dark neutrals", colours: ["Navy", "Gray", "Black"] },
    { label: "Light neutrals", colours: ["White", "Beige"] },
    { label: "Accent", colours: ["Red"] },
  ] as const,
  COLOUR_NAMES: Readonly<Record<string, string>> = { Gray: "Grey", Red: "Burgundy" },
  palette = PALETTE_GROUPS.map((group) => ({
    label: group.label,
    colours: group.colours.map((colour) => {
      const pieces = owned.filter((item) => item.colour === colour);
      return {
        id: colour,
        name: COLOUR_NAMES[colour] ?? colour,
        swatch: pieces[0]?.swatch ?? swatchOf(colour) ?? "#b0a090",
        pieces,
      };
    }),
  })),
  // Values: every colour of the capsule, dark to light, from the app's swatches.
  CHROMA_SCALE = 50,
  values = palette
    .flatMap((group) => group.colours)
    .map((colour) => ({
      ...colour,
      lightness: lightnessOf(colour.swatch),
      chroma: chromaOf(colour.swatch),
    }))
    .toSorted((first, second) => first.lightness - second.lightness),
  // Contrast: the lightness gap between an outfit's top and its bottom.
  swatchOfPiece = (item: Piece): string => item.swatch ?? swatchOf(item.colour) ?? "#b0a090",
  roleOf = (outfit: Outfit, role: string): Piece | undefined =>
    outfit.slots.filter((slot) => slot.role === role).flatMap((slot) => piece(slot.pieceId))[0],
  contrasts = outfits.flatMap((outfit) => {
    const top = roleOf(outfit, "top"),
      bottom = roleOf(outfit, "bottom");
    if (!top || !bottom) {
      return [];
    }
    const gap = contrastOf(swatchOfPiece(top), swatchOfPiece(bottom));
    return [{ id: outfit.id, name: outfit.name, top, bottom, gap, word: contrastWord(gap) }];
  }),
  // Matrix: a named outfit marks the pair of its top and its bottom.
  pairName = (top: Piece, bottom: Piece): string =>
    outfits.find(
      (outfit) =>
        outfit.slots.some((slot) => slot.role === "top" && slot.pieceId === top.id) &&
        outfit.slots.some((slot) => slot.role === "bottom" && slot.pieceId === bottom.id),
    )?.name ?? "",
  namedPairs = bottoms.flatMap((bottom) => tops.filter((top) => pairName(top, bottom))).length,
  // Ladder: a step from 1 (smartest) to 6 (most casual) for each piece.
  LADDER = [
    {
      label: "Tops",
      steps: {
        "white-shirt": 1,
        "black-shirt": 2,
        "navy-oxford": 3,
        "burgundy-shirt": 4,
        "beige-camp-shirt": 5,
        "grey-tshirt": 6,
      },
    },
    {
      label: "Bottoms",
      steps: { "black-trousers": 1, "grey-trousers": 2, "beige-chinos": 4, "light-jeans": 5 },
    },
    { label: "Shoes", steps: { "black-loafers": 2, "brown-loafers": 3, "white-sneakers": 4 } },
    { label: "Outerwear", steps: { "grey-coat": 2, "navy-bomber": 5 } },
  ] as const,
  STEPS = [1, 2, 3, 4, 5, 6],
  ladder = LADDER.map((row) => ({
    label: row.label,
    cells: STEPS.map((step) =>
      Object.entries(row.steps)
        .filter(([, at]) => at === step)
        .flatMap(([id]) => piece(id)),
    ),
  })),
  noteOf = (item: Piece): string => {
    if (item.status === "wishlist") {
      return "to get";
    }
    return isInCapsule(item) ? "" : "outside the capsule";
  },
  // Tally: the outfits each owned piece is in, most used first.
  tally = owned
    .map((item) => ({
      piece: item,
      outfits: outfits
        .filter((outfit) => outfit.slots.some((slot) => slot.pieceId === item.id))
        .map((outfit) => outfit.name),
    }))
    .toSorted((first, second) => second.outfits.length - first.outfits.length),
  // Sum: the three groups the app multiplies.
  sum = [
    { label: plural(tops.length, "top", "tops"), pieces: tops },
    { label: plural(bottoms.length, "bottom", "bottoms"), pieces: bottoms },
    { label: plural(shoes.length, "pair of shoes", "pairs of shoes"), pieces: shoes },
  ],
  // Anatomy: one outfit, its pieces in the order the app reads the roles.
  anatomyOutfit = outfits.find((outfit) => outfit.id === props.only.trim()) ?? outfits[0],
  anatomy = OUTFIT_ROLES.flatMap((role) =>
    (anatomyOutfit?.slots ?? [])
      .filter((slot) => slot.role === role)
      .flatMap((slot) => piece(slot.pieceId).map((item) => ({ role: ROLE_LABELS[role], item }))),
  ),
  // Fit: points on two images, as a share of the image's width and height.
  FIT = [
    {
      id: "white-shirt",
      points: [
        { n: 1, label: "Collar", x: 50, y: 11 },
        { n: 2, label: "Shoulder", x: 27, y: 18 },
        { n: 3, label: "Chest", x: 60, y: 37 },
        { n: 4, label: "Sleeve", x: 13, y: 73 },
        { n: 5, label: "Hem", x: 50, y: 81 },
      ],
    },
    {
      id: "grey-trousers",
      points: [
        { n: 6, label: "Waist", x: 39, y: 8 },
        { n: 7, label: "Seat and rise", x: 50, y: 30 },
        { n: 8, label: "Leg", x: 37, y: 60 },
        { n: 9, label: "Hem", x: 64, y: 92 },
      ],
    },
  ] as const,
  fit = FIT.flatMap((panel) => piece(panel.id).map((item) => ({ item, points: panel.points }))),
  // Looks: "Label: id id id; Label: id id id". The first three ids stack.
  customLooks = props.looks
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part, index) => {
      const at = part.indexOf(":"),
        // "Monday (Office day)": the words in brackets go on a second line.
        [, label = "", sub = ""] =
          /^(?<label>[^(]*)(?:\((?<sub>.*)\))?$/u.exec(at === -1 ? "" : part.slice(0, at).trim()) ??
          [],
        pieces = part
          .slice(at + 1)
          .split(/[\s,+]+/u)
          .filter(Boolean)
          .flatMap(piece);
      return {
        id: `${index}`,
        label: label.trim(),
        sub: sub.trim(),
        stack: pieces.slice(0, 3),
        beside: pieces.slice(3),
      };
    }),
  TITLES: Readonly<Record<Kind, string>> = {
    levels: "Wardrobe, capsule, outfits",
    palette: "The palette",
    values: "Lightness and chroma",
    contrast: "Contrast in each outfit",
    matrix: "Every top with every bottom",
    ladder: "From smart to casual",
    tally: "Outfits per piece",
    sum: "Possible combinations",
    anatomy: anatomyOutfit?.name ?? "An outfit",
    fit: "Fit points",
    looks: "",
  },
  heading = props.title || TITLES[props.kind],
  subheading = props.kind === "anatomy" ? (anatomyOutfit?.stylingFormula ?? "") : "",
  source = capsule ? `${capsule.name} · ${capsule.season}` : "",
  summary = [heading, props.caption].filter(Boolean).join(". ");
</script>

<template>
  <figure class="cfig" :class="`is-${kind}`" :aria-label="summary || source">
    <header v-if="heading" class="cfig-head">
      <span class="cfig-title">
        {{ heading }}
        <span v-if="subheading" class="cfig-subtitle">{{ subheading }}</span>
      </span>
      <span class="cfig-source">{{ source }}</span>
    </header>

    <!-- Wardrobe -> capsule -> outfits -->
    <div v-if="kind === 'levels'" class="cfig-levels">
      <section class="cfig-level">
        <p class="cfig-level-head">
          <span class="cfig-number">{{ wardrobe.length }}</span>
          <span class="cfig-label">Wardrobe</span>
        </p>
        <p class="cfig-level-text">Every piece you own, want, or have retired.</p>
        <ul class="cfig-grid">
          <li v-for="item in wardrobe" :key="item.id">
            <img class="cfig-tile" :src="url(item)" :alt="item.name" width="256" height="256" />
          </li>
        </ul>
      </section>
      <span class="cfig-arrow" aria-hidden="true" />
      <section class="cfig-level">
        <p class="cfig-level-head">
          <span class="cfig-number">{{ inCapsule.length }}</span>
          <span class="cfig-label">Capsule</span>
        </p>
        <p class="cfig-level-text">The pieces chosen for one season. They all go together.</p>
        <ul class="cfig-grid">
          <li
            v-for="item in wardrobe"
            :key="item.id"
            :class="{ 'is-out': !isInCapsule(item), 'is-to-get': item.status === 'wishlist' }"
          >
            <img
              class="cfig-tile"
              :src="url(item)"
              :alt="isInCapsule(item) ? item.name : `${item.name}, left out`"
              width="256"
              height="256"
              loading="lazy"
            />
          </li>
        </ul>
      </section>
      <span class="cfig-arrow" aria-hidden="true" />
      <section class="cfig-level">
        <p class="cfig-level-head">
          <span class="cfig-number">{{ outfits.length }}</span>
          <span class="cfig-label">Outfits</span>
        </p>
        <p class="cfig-level-text">The pieces worn together on one day.</p>
        <ul class="cfig-looks is-small">
          <li v-for="look in outfitStacks" :key="look.id" class="cfig-look">
            <ul class="cfig-stack">
              <li v-for="item in look.stack" :key="item.id">
                <img
                  class="cfig-tile"
                  :src="url(item)"
                  :alt="item.name"
                  width="256"
                  height="256"
                  loading="lazy"
                />
              </li>
            </ul>
            <span class="cfig-look-label">{{ look.label }}</span>
          </li>
        </ul>
      </section>
    </div>

    <!-- The palette -->
    <div v-else-if="kind === 'palette'" class="cfig-palette">
      <section v-for="group in palette" :key="group.label" class="cfig-palette-group">
        <p class="cfig-label cfig-rule">{{ group.label }}</p>
        <ul class="cfig-colours">
          <li v-for="colour in group.colours" :key="colour.id" class="cfig-colour">
            <span class="cfig-swatch" :style="{ background: colour.swatch }" aria-hidden="true" />
            <span class="cfig-colour-name">{{ colour.name }}</span>
            <span class="cfig-colour-count">{{
              plural(colour.pieces.length, "piece", "pieces")
            }}</span>
            <ul class="cfig-colour-pieces">
              <li v-for="item in colour.pieces" :key="item.id">
                <img
                  class="cfig-tile"
                  :src="url(item)"
                  :alt="item.name"
                  width="256"
                  height="256"
                  loading="lazy"
                />
              </li>
            </ul>
          </li>
        </ul>
      </section>
    </div>

    <!-- Lightness and chroma -->
    <div v-else-if="kind === 'values'" class="cfig-values">
      <p class="cfig-values-head">
        <span />
        <span class="cfig-label">Colour</span>
        <span class="cfig-label">Lightness, 0 black to 100 white</span>
        <span class="cfig-label">Chroma, grey to strong</span>
      </p>
      <p v-for="colour in values" :key="colour.id" class="cfig-value">
        <span class="cfig-swatch" :style="{ background: colour.swatch }" aria-hidden="true" />
        <span class="cfig-colour-name">{{ colour.name }}</span>
        <span class="cfig-bar">
          <span class="cfig-bar-fill" :style="{ width: `${colour.lightness}%` }" />
          <span class="cfig-bar-number">{{ colour.lightness }}</span>
        </span>
        <span class="cfig-bar">
          <span
            class="cfig-bar-fill is-chroma"
            :style="{
              width: `${Math.min(100, (colour.chroma / CHROMA_SCALE) * 100)}%`,
              background: colour.swatch,
            }"
          />
          <span class="cfig-bar-number">{{ colour.chroma }}</span>
        </span>
      </p>
    </div>

    <!-- Contrast in each outfit -->
    <ul v-else-if="kind === 'contrast'" class="cfig-contrast">
      <li v-for="row in contrasts" :key="row.id" class="cfig-contrast-row">
        <span class="cfig-colour-name">{{ row.name }}</span>
        <span class="cfig-contrast-pair">
          <img
            class="cfig-tile"
            :src="url(row.top)"
            :alt="row.top.name"
            width="256"
            height="256"
            loading="lazy"
          />
          <img
            class="cfig-tile"
            :src="url(row.bottom)"
            :alt="row.bottom.name"
            width="256"
            height="256"
            loading="lazy"
          />
        </span>
        <span class="cfig-contrast-swatches" aria-hidden="true">
          <span class="cfig-swatch" :style="{ background: swatchOfPiece(row.top) }" />
          <span class="cfig-swatch" :style="{ background: swatchOfPiece(row.bottom) }" />
        </span>
        <span class="cfig-contrast-gap">
          <span class="cfig-number">{{ row.gap }}</span>
          <span class="cfig-label">{{ row.word }}</span>
        </span>
      </li>
    </ul>

    <!-- Every top with every bottom -->
    <div v-else-if="kind === 'matrix'" class="cfig-scroll">
      <div class="cfig-matrix" :style="{ '--columns': tops.length }">
        <span class="cfig-corner" />
        <span v-for="top in tops" :key="top.id" class="cfig-axis">
          <img class="cfig-tile" :src="url(top)" alt="" width="256" height="256" loading="lazy" />
          <span class="cfig-name">{{ top.name }}</span>
        </span>
        <template v-for="bottom in bottoms" :key="bottom.id">
          <span class="cfig-axis is-row">
            <img
              class="cfig-tile"
              :src="url(bottom)"
              alt=""
              width="256"
              height="256"
              loading="lazy"
            />
            <span class="cfig-name">{{ bottom.name }}</span>
          </span>
          <span
            v-for="top in tops"
            :key="top.id + bottom.id"
            class="cfig-cell"
            :class="{ 'is-named': pairName(top, bottom) }"
          >
            <span class="cfig-pair">
              <img
                class="cfig-tile"
                :src="url(top)"
                :alt="`${top.name} with ${bottom.name}`"
                width="256"
                height="256"
                loading="lazy"
              />
              <img
                class="cfig-tile"
                :src="url(bottom)"
                alt=""
                width="256"
                height="256"
                loading="lazy"
              />
            </span>
            <span v-if="pairName(top, bottom)" class="cfig-cell-name">{{
              pairName(top, bottom)
            }}</span>
          </span>
        </template>
      </div>
      <p class="cfig-foot">
        {{ tops.length * bottoms.length }} pairs. {{ namedPairs }} are saved as outfits, shown with
        their names.
      </p>
    </div>

    <!-- Smart to casual -->
    <div v-else-if="kind === 'ladder'" class="cfig-scroll">
      <div class="cfig-ladder">
        <span class="cfig-corner" />
        <span class="cfig-scale" aria-hidden="true">
          <span>Smart</span>
          <span class="cfig-scale-line" />
          <span>Casual</span>
        </span>
        <template v-for="row in ladder" :key="row.label">
          <span class="cfig-label cfig-ladder-label">{{ row.label }}</span>
          <span v-for="(cell, index) in row.cells" :key="row.label + index" class="cfig-step">
            <template v-for="item in cell" :key="item.id">
              <img
                class="cfig-tile"
                :class="{ 'is-faded': noteOf(item) }"
                :src="url(item)"
                alt=""
                width="256"
                height="256"
                loading="lazy"
              />
              <span class="cfig-name">{{ item.name }}</span>
              <span v-if="noteOf(item)" class="cfig-note">{{ noteOf(item) }}</span>
            </template>
          </span>
        </template>
      </div>
    </div>

    <!-- Outfits per piece -->
    <ul v-else-if="kind === 'tally'" class="cfig-tally">
      <li v-for="row in tally" :key="row.piece.id" :class="{ 'is-zero': !row.outfits.length }">
        <img
          class="cfig-tile"
          :src="url(row.piece)"
          alt=""
          width="256"
          height="256"
          loading="lazy"
        />
        <span class="cfig-tally-text">
          <span class="cfig-tally-name">{{ row.piece.name }}</span>
          <span class="cfig-tally-outfits">{{
            row.outfits.length ? row.outfits.join(", ") : "In no outfit"
          }}</span>
        </span>
        <span class="cfig-dots" :aria-label="plural(row.outfits.length, 'outfit', 'outfits')">
          <span v-for="name in row.outfits" :key="name" class="cfig-dot" />
          <span class="cfig-count">{{ row.outfits.length }}</span>
        </span>
      </li>
    </ul>

    <!-- Tops × bottoms × shoes -->
    <div v-else-if="kind === 'sum'" class="cfig-sum">
      <template v-for="(group, index) in sum" :key="group.label">
        <span v-if="index" class="cfig-operator" aria-hidden="true">×</span>
        <span class="cfig-sum-group">
          <span class="cfig-sum-tiles" :class="{ 'is-wide': group.pieces.length > 3 }">
            <img
              v-for="item in group.pieces"
              :key="item.id"
              class="cfig-tile"
              :src="url(item)"
              :alt="item.name"
              width="256"
              height="256"
              loading="lazy"
            />
          </span>
          <span class="cfig-label">{{ group.label }}</span>
        </span>
      </template>
      <span class="cfig-sum-result">
        <span class="cfig-operator" aria-hidden="true">=</span>
        <span class="cfig-sum-total">
          <span class="cfig-number is-large">{{ counts.combinations }}</span>
          <span class="cfig-label">possible combinations</span>
        </span>
      </span>
    </div>

    <!-- One outfit by role -->
    <ul v-else-if="kind === 'anatomy'" class="cfig-anatomy">
      <li v-for="part in anatomy" :key="part.item.id">
        <img
          class="cfig-tile"
          :src="url(part.item)"
          alt=""
          width="256"
          height="256"
          loading="lazy"
        />
        <span class="cfig-label">{{ part.role }}</span>
        <span class="cfig-name">{{ part.item.name }}</span>
      </li>
    </ul>

    <!-- Fit points -->
    <div v-else-if="kind === 'fit'" class="cfig-fit">
      <section v-for="panel in fit" :key="panel.item.id" class="cfig-fit-panel">
        <div class="cfig-fit-image">
          <img :src="url(panel.item)" :alt="panel.item.name" width="256" height="256" />
          <span
            v-for="point in panel.points"
            :key="point.n"
            class="cfig-marker"
            :style="{ left: `${point.x}%`, top: `${point.y}%` }"
            >{{ point.n }}</span
          >
        </div>
        <ol class="cfig-fit-legend">
          <li v-for="point in panel.points" :key="point.n">
            <span class="cfig-marker is-inline">{{ point.n }}</span>{{ point.label }}
          </li>
        </ol>
      </section>
    </div>

    <!-- Outfits composed in the text -->
    <ul v-else-if="kind === 'looks'" class="cfig-looks">
      <li v-for="look in customLooks" :key="look.id" class="cfig-look">
        <div class="cfig-look-body">
          <ul class="cfig-stack">
            <li v-for="item in look.stack" :key="item.id">
              <img
                class="cfig-tile"
                :src="url(item)"
                :alt="item.name"
                width="256"
                height="256"
                loading="lazy"
              />
            </li>
          </ul>
          <ul v-if="look.beside.length" class="cfig-beside">
            <li v-for="item in look.beside" :key="item.id">
              <img
                class="cfig-tile"
                :src="url(item)"
                :alt="item.name"
                width="256"
                height="256"
                loading="lazy"
              />
            </li>
          </ul>
        </div>
        <span v-if="look.label" class="cfig-look-label">{{ look.label }}</span>
        <span v-if="look.sub" class="cfig-look-sub">{{ look.sub }}</span>
      </li>
    </ul>

    <figcaption v-if="caption" class="cfig-caption">{{ caption }}</figcaption>
  </figure>
</template>

<style scoped>
.cfig {
  /* The paper is the colour at the edge of every tile, so the images blend
     into it. It stays light in dark mode; the ink is pinned to match. */
  --paper: #f0ece7;
  --ds-ink-1: oklch(0.2 0.01 70);
  --ds-ink-2: oklch(0.3 0.01 70);
  --ds-ink-3: oklch(0.45 0.012 70);
  --ds-ink-4: oklch(0.52 0.012 70);
  --ds-rule: oklch(0.55 0.04 75 / 0.22);
  --mark: oklch(0.47 0.09 50);
  --tile: 4rem;

  margin: 1.75rem 0;
  padding: 1.25rem 1.5rem 1.5rem;
  border: 1px solid var(--ds-rule);
  border-radius: var(--ds-radius-lg);
  background: var(--paper);
  color: var(--ds-ink-2);
  font-size: var(--ds-text-sm);
  line-height: var(--ds-leading-snug);
  text-align: left;
}
.cfig :is(ul, ol, li, p) {
  margin: 0;
  padding: 0;
  list-style: none;
}
.cfig img {
  margin: 0;
}
.cfig-tile {
  display: block;
  width: var(--tile);
  height: var(--tile);
  object-fit: contain;
}
.cfig-tile.is-faded {
  opacity: 0.55;
}

.cfig-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--ds-rule);
}
.cfig-title {
  font-family: var(--ds-font-serif);
  font-size: var(--ds-text-xl);
  line-height: var(--ds-leading-tight);
  color: var(--ds-ink-1);
}
.cfig-subtitle {
  margin-left: 0.5rem;
  font-family: var(--vp-font-family-base);
  font-size: var(--ds-text-sm);
  color: var(--ds-ink-3);
}
.cfig-source {
  flex: none;
  font-size: 0.625rem;
  font-weight: var(--ds-weight-semibold);
  letter-spacing: var(--ds-tracking-label);
  text-transform: uppercase;
  color: var(--ds-ink-4);
}
.cfig-label {
  font-size: 0.6875rem;
  font-weight: var(--ds-weight-bold);
  letter-spacing: var(--ds-tracking-label);
  text-transform: uppercase;
  color: var(--ds-ink-1);
}
.cfig-rule {
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--ds-rule);
}
.cfig-number {
  font-family: var(--ds-font-serif);
  font-size: 2.25rem;
  line-height: 1;
  color: var(--ds-ink-1);
}
.cfig-number.is-large {
  font-size: 3.5rem;
}
.cfig-name {
  font-size: 0.6875rem;
  line-height: 1.3;
  color: var(--ds-ink-2);
}
.cfig-note {
  font-size: 0.625rem;
  font-style: italic;
  color: var(--ds-ink-4);
}
.cfig-caption {
  margin-top: 1.25rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--ds-rule);
  font-size: var(--ds-text-sm);
  color: var(--ds-ink-3);
}
.cfig-foot {
  margin-top: 0.75rem;
  font-size: 0.75rem;
  color: var(--ds-ink-3);
}
/* A wide figure scrolls sideways on a narrow screen instead of shrinking. */
.cfig-scroll {
  overflow-x: auto;
}

/* ---------- Levels ---------- */
.cfig-levels {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
}
.cfig-level-head {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}
.cfig-level-text {
  min-height: 2.8em;
  margin: 0.375rem 0 0.75rem;
  font-size: 0.75rem;
  color: var(--ds-ink-3);
}
.cfig-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.125rem;
}
.cfig-grid .cfig-tile {
  width: 100%;
  height: auto;
  aspect-ratio: 1;
}
.cfig-grid li.is-out {
  opacity: 0.16;
}
.cfig-grid li.is-to-get {
  border-radius: var(--ds-radius-sm);
  outline: 1px dashed var(--ds-ink-4);
  outline-offset: -2px;
}
.cfig-arrow {
  align-self: center;
  width: 1.25rem;
  height: 1px;
  background: var(--ds-ink-4);
  position: relative;
}
.cfig-arrow::after {
  content: "";
  position: absolute;
  top: -3px;
  right: 0;
  width: 7px;
  height: 7px;
  border-top: 1px solid var(--ds-ink-4);
  border-right: 1px solid var(--ds-ink-4);
  transform: rotate(45deg);
}
@media (max-width: 639px) {
  .cfig-levels {
    grid-template-columns: minmax(0, 1fr);
  }
  .cfig-arrow {
    justify-self: center;
    transform: rotate(90deg);
  }
  .cfig-level-text {
    min-height: 0;
  }
  .cfig-grid {
    grid-template-columns: repeat(8, minmax(0, 1fr));
  }
  .cfig-look-sub {
    max-width: 7rem;
    margin-top: -0.25rem;
    font-size: 0.6875rem;
    line-height: 1.3;
    color: var(--ds-ink-3);
    text-align: center;
  }
  .cfig-looks.is-small {
    --tile: calc((100cqw - 1rem) / 5.5);
    justify-content: flex-start;
    gap: 0.5rem;
  }
}

/* ---------- Looks (stacks) ---------- */
.cfig-looks {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-around;
  gap: 1.25rem 1rem;
}
.cfig-look {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.375rem;
}
.cfig-look-body {
  display: flex;
  align-items: center;
  gap: 0.125rem;
}
.cfig-stack {
  display: flex;
  flex-direction: column;
  width: var(--tile);
}
.cfig-stack li {
  position: relative;
}
.cfig-stack li + li {
  margin-top: calc(var(--tile) * -0.08);
}
.cfig-stack li:nth-child(1) {
  z-index: 3;
}
.cfig-stack li:nth-child(2) {
  z-index: 2;
}
.cfig-beside {
  display: flex;
  flex-direction: column;
  --tile: 2.75rem;
}
.cfig-look-label {
  max-width: 7rem;
  font-family: var(--ds-font-serif);
  font-size: var(--ds-text-base);
  line-height: 1.2;
  color: var(--ds-ink-1);
  text-align: center;
}
.cfig-level {
  container-type: inline-size;
}
.cfig-looks.is-small {
  /* Five stacks across, whatever the column's width. */
  --tile: calc((100cqw - 1rem) / 5);
  flex-wrap: nowrap;
  justify-content: space-between;
  gap: 0.25rem;
}
/* In a narrow column the names would break mid-word; the images carry
   them as alt text. */
@container (max-width: 15rem) {
  .cfig-looks.is-small .cfig-look-label {
    display: none;
  }
}
.cfig-looks.is-small .cfig-look-label {
  max-width: var(--tile);
  font-family: var(--vp-font-family-base);
  font-size: 0.625rem;
  color: var(--ds-ink-3);
}

/* ---------- Palette ---------- */
.cfig-palette {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem 2rem;
}
.cfig-colours {
  display: flex;
  gap: 0.75rem;
  margin-top: 0.75rem;
}
.cfig-colour {
  display: flex;
  flex-direction: column;
  width: 4.5rem;
}
.cfig-swatch {
  height: 2.75rem;
  border: 1px solid oklch(0.3 0.01 70 / 0.18);
  border-radius: var(--ds-radius-sm);
}
.cfig-colour-name {
  margin-top: 0.5rem;
  font-weight: var(--ds-weight-semibold);
  color: var(--ds-ink-1);
}
.cfig-colour-count {
  font-size: 0.6875rem;
  color: var(--ds-ink-3);
}
.cfig-colour-pieces {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 0.375rem;
  --tile: 3.5rem;
}

/* ---------- Values ---------- */
.cfig-values {
  display: grid;
  gap: 0.5rem;
}
.cfig-values-head,
.cfig-value {
  display: grid;
  grid-template-columns: 2.5rem 6rem minmax(0, 1fr) minmax(0, 1fr);
  align-items: center;
  gap: 0.75rem;
  margin: 0;
}
.cfig-value .cfig-swatch {
  height: 2rem;
}
.cfig-value .cfig-colour-name {
  margin-top: 0;
}
.cfig-bar {
  position: relative;
  height: 1.25rem;
  border-radius: var(--ds-radius-sm);
  background: oklch(0.3 0.01 70 / 0.08);
}
.cfig-bar-fill {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: var(--ds-radius-sm);
  background: oklch(0.3 0.01 70 / 0.35);
}
.cfig-bar-number {
  position: absolute;
  inset: 0 0.5rem 0 auto;
  display: flex;
  align-items: center;
  font-size: 0.6875rem;
  font-variant-numeric: tabular-nums;
  color: var(--ds-ink-2);
}

/* ---------- Contrast ---------- */
.cfig-contrast {
  display: grid;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
  --tile: 3.25rem;
}
.cfig-contrast-row {
  display: grid;
  grid-template-columns: 6.5rem 7rem 3rem 9rem;
  justify-content: start;
  align-items: center;
  gap: 0.75rem;
}
.cfig-contrast-pair {
  display: flex;
  gap: 0.25rem;
}
.cfig-contrast-swatches {
  display: grid;
  gap: 0.125rem;
}
.cfig-contrast-swatches .cfig-swatch {
  height: 1.25rem;
}
.cfig-contrast-gap {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

/* ---------- Matrix ---------- */
.cfig-matrix {
  --tile: 2.75rem;
  display: grid;
  grid-template-columns: 5.5rem repeat(var(--columns), minmax(4.75rem, 1fr));
  gap: 0.25rem;
  min-width: 36rem;
}
.cfig-axis {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.125rem;
  padding-bottom: 0.5rem;
  text-align: center;
}
.cfig-axis.is-row {
  justify-content: center;
  padding: 0 0.5rem 0 0;
}
.cfig-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.125rem;
  min-height: 6.5rem;
  padding: 0.375rem 0.125rem;
  border: 1px solid var(--ds-rule);
  border-radius: var(--ds-radius-sm);
}
.cfig-cell.is-named {
  border-color: var(--mark);
  box-shadow: inset 0 0 0 1px var(--mark);
}
.cfig-pair {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.cfig-pair .cfig-tile + .cfig-tile {
  margin-top: calc(var(--tile) * -0.12);
}
.cfig-pair .cfig-tile:first-child {
  position: relative;
  z-index: 1;
}
.cfig-cell-name {
  font-size: 0.5625rem;
  line-height: 1.2;
  font-weight: var(--ds-weight-bold);
  letter-spacing: 0.02em;
  text-align: center;
  text-transform: uppercase;
  color: var(--mark);
}

/* ---------- Ladder ---------- */
.cfig-ladder {
  --tile: 3.5rem;
  display: grid;
  grid-template-columns: 5.5rem repeat(6, minmax(4.75rem, 1fr));
  gap: 1rem 0.25rem;
  align-items: start;
  min-width: 36rem;
}
.cfig-scale {
  grid-column: 2 / -1;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.6875rem;
  font-weight: var(--ds-weight-bold);
  letter-spacing: var(--ds-tracking-label);
  text-transform: uppercase;
  color: var(--ds-ink-1);
}
.cfig-scale-line {
  flex: 1;
  height: 0.375rem;
  border-radius: var(--ds-radius-full);
  background: linear-gradient(90deg, var(--ds-ink-1), oklch(0.2 0.01 70 / 0.12));
}
.cfig-ladder-label {
  align-self: center;
}
.cfig-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.125rem;
  min-height: 5rem;
  text-align: center;
}

/* ---------- Tally ---------- */
.cfig-tally {
  --tile: 2.75rem;
  display: grid;
  gap: 0.25rem 2rem;
}
@media (min-width: 640px) {
  .cfig-tally {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.cfig-tally li {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 0.625rem;
  align-items: center;
  padding: 0.125rem 0;
  border-bottom: 1px solid var(--ds-rule);
}
.cfig-tally-text {
  display: flex;
  flex-direction: column;
}
.cfig-tally-name {
  font-weight: var(--ds-weight-semibold);
  color: var(--ds-ink-1);
}
.cfig-tally-outfits {
  font-size: 0.6875rem;
  color: var(--ds-ink-3);
}
.cfig-dots {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}
.cfig-dot {
  width: 0.625rem;
  height: 0.625rem;
  border-radius: 50%;
  background: var(--ds-ink-1);
}
.cfig-count {
  min-width: 1.25rem;
  font-family: var(--ds-font-serif);
  font-size: var(--ds-text-lg);
  color: var(--ds-ink-1);
  text-align: right;
}
.cfig-tally li.is-zero :is(.cfig-tally-outfits, .cfig-count) {
  color: var(--mark);
  font-weight: var(--ds-weight-semibold);
}

/* ---------- Sum ---------- */
.cfig-sum {
  --tile: 3.5rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 1rem 1.25rem;
}
.cfig-sum-group,
.cfig-sum-total {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}
.cfig-sum-tiles {
  display: grid;
  grid-template-columns: repeat(1, var(--tile));
  align-content: center;
  min-height: calc(var(--tile) * 3);
}
.cfig-sum-tiles.is-wide {
  grid-template-columns: repeat(2, var(--tile));
}
.cfig-sum-result {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}
.cfig-sum-total {
  justify-content: center;
}
.cfig-sum-group .cfig-label {
  max-width: 6rem;
  text-align: center;
}
.cfig-sum-total .cfig-label {
  max-width: 7rem;
  text-align: center;
}
.cfig-operator {
  font-family: var(--ds-font-serif);
  font-size: 1.75rem;
  color: var(--ds-ink-4);
}

/* In a narrow figure the sum closes up, so the result stays on its line. */
.cfig {
  container-type: inline-size;
}
@container (max-width: 40rem) {
  .cfig-sum {
    --tile: 2.75rem;
    gap: 0.75rem;
  }
  .cfig-sum-result {
    gap: 0.75rem;
  }
  .cfig-sum .cfig-number.is-large {
    font-size: 2.75rem;
  }
  .cfig-sum .cfig-label {
    font-size: 0.625rem;
    letter-spacing: 0.12em;
  }
}

/* ---------- Anatomy ---------- */
.cfig-anatomy {
  --tile: 5rem;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1rem 0.5rem;
}
.cfig-anatomy li {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  width: 7rem;
  text-align: center;
}
.cfig-anatomy li + li::before {
  content: "+";
  position: absolute;
  top: calc(var(--tile) / 2 - 0.75rem);
  left: -0.625rem;
  font-family: var(--ds-font-serif);
  font-size: 1.25rem;
  color: var(--ds-ink-4);
}
.cfig-anatomy .cfig-name {
  font-size: 0.75rem;
}

/* ---------- Fit ---------- */
.cfig-fit {
  display: grid;
  gap: 1.5rem;
}
@media (min-width: 640px) {
  .cfig-fit {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.cfig-fit-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}
.cfig-fit-image {
  position: relative;
  width: min(100%, 16rem);
}
.cfig-fit-image img {
  display: block;
  width: 100%;
  height: auto;
}
.cfig-marker {
  position: absolute;
  display: grid;
  place-items: center;
  width: 1.375rem;
  height: 1.375rem;
  border: 1.5px solid var(--paper);
  border-radius: 50%;
  background: var(--mark);
  color: #fff;
  font-size: 0.6875rem;
  font-weight: var(--ds-weight-bold);
  line-height: 1;
  transform: translate(-50%, -50%);
}
.cfig-marker.is-inline {
  position: static;
  display: inline-grid;
  margin-right: 0.375rem;
  transform: none;
  vertical-align: -0.25rem;
}
.cfig-fit-legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.375rem 0.875rem;
  font-size: 0.75rem;
  color: var(--ds-ink-2);
}

@media (max-width: 639px) {
  .cfig {
    padding: 1rem 1rem 1.25rem;
  }
  .cfig-source {
    display: none;
  }
}
</style>
