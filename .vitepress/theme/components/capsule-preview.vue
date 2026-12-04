<script setup lang="ts">
// The home hero's figure: the example capsule, one row for each category.
// Each piece has a swatch and its name. The words are the example's; the
// Colours of the swatches are the pieces' own, not the category colours.
interface Piece {
  readonly name: string;
  readonly swatch: string;
}
interface Row {
  readonly label: string;
  readonly category: string;
  readonly pieces: readonly Piece[];
}

const rows: readonly Row[] = [
  {
    label: "Tops",
    category: "tops",
    pieces: [
      { name: "Navy oxford shirt", swatch: "#2b3a55" },
      { name: "Black shirt", swatch: "#1f1f1f" },
      { name: "Burgundy shirt", swatch: "#6b2434" },
      { name: "Beige camp-collar shirt", swatch: "#d2c0a0" },
      { name: "Grey T-shirt", swatch: "#9a9a9a" },
      { name: "White shirt", swatch: "#f4f1ea" },
    ],
  },
  {
    label: "Bottoms",
    category: "bottoms",
    pieces: [
      { name: "Grey trousers", swatch: "#7b7d80" },
      { name: "Black trousers", swatch: "#1f1f1f" },
      { name: "Beige chinos", swatch: "#cdb998" },
    ],
  },
  {
    label: "Layers",
    category: "layers",
    pieces: [{ name: "Navy bomber jacket", swatch: "#27344d" }],
  },
  {
    label: "Footwear",
    category: "footwear",
    pieces: [
      { name: "White sneakers", swatch: "#f4f1ea" },
      { name: "Black loafers", swatch: "#1f1f1f" },
    ],
  },
  {
    label: "Accessories",
    category: "accessories",
    pieces: [{ name: "Black leather watch", swatch: "#2a2522" }],
  },
];
</script>

<template>
  <figure
    class="hero-figure capsule-preview"
    aria-label="The Everyday capsule for Spring 2027: six tops, three bottoms, one layer, two pairs of footwear, and one accessory."
  >
    <figcaption class="capsule-preview-head">
      <span class="capsule-preview-title">Everyday capsule</span>
      <span class="capsule-preview-season">Spring 2027</span>
    </figcaption>
    <div v-for="row in rows" :key="row.category" class="capsule-preview-row">
      <p class="capsule-preview-label">{{ row.label }}</p>
      <ul class="capsule-preview-pieces">
        <li v-for="piece in row.pieces" :key="piece.name">
          <span class="capsule-preview-swatch" :style="{ background: piece.swatch }" />
          {{ piece.name }}
        </li>
      </ul>
    </div>
  </figure>
</template>

<style scoped>
.capsule-preview {
  margin: 0;
  padding: 1.5rem 1.5rem 1.25rem;
  border: 1px solid var(--ds-rule);
  border-radius: var(--ds-radius-lg);
  background: var(--vp-c-bg-elv);
  box-shadow: var(--ds-shadow-lg);
  text-align: left;
}
.capsule-preview-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 0.875rem;
  border-bottom: 1px solid var(--ds-rule);
}
.capsule-preview-title {
  font-family: var(--ds-font-serif);
  font-size: 1.25rem;
  color: var(--ds-ink-1);
}
.capsule-preview-season {
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: var(--ds-tracking-label);
  text-transform: uppercase;
  color: var(--ds-ink-4);
}
.capsule-preview-row {
  padding: 0.875rem 0 0.25rem;
}
.capsule-preview-row + .capsule-preview-row {
  border-top: 1px solid var(--ds-rule);
}
.capsule-preview-label {
  margin: 0 0 0.5rem;
  font-size: 0.6875rem;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: var(--ds-tracking-label);
  text-transform: uppercase;
  color: var(--ds-ink-3);
}
.capsule-preview-pieces {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem 0.5rem;
  margin: 0 0 0.625rem;
  padding: 0;
  list-style: none;
}
.capsule-preview-pieces li {
  display: inline-flex;
  align-items: center;
  gap: 0.4375rem;
  margin: 0;
  padding: 0.25rem 0.75rem 0.25rem 0.3125rem;
  border: 1px solid var(--ds-rule);
  border-radius: var(--ds-radius-full);
  font-size: 0.8125rem;
  line-height: 1.4;
  color: var(--ds-ink-2);
}
.capsule-preview-swatch {
  flex: none;
  width: 1rem;
  height: 1rem;
  border: 1px solid oklch(0.5 0.01 70 / 0.35);
  border-radius: 50%;
}
</style>
