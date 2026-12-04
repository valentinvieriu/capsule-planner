<script setup lang="ts">
/* eslint-disable one-var, sort-vars -- House style for view helpers: one declaration list. */
// An outfit as a grid of its pieces, in the order an outfit is read.
import { computed } from "vue";
import { type Board, type Outfit, piecesOfOutfit } from "../core/model";
import { OUTFIT_COPY } from "./outfit-copy";
import PieceThumb from "./piece-thumb.vue";

const props = defineProps<{ board: Board; outfit: Outfit }>(),
  pieces = computed(() => piecesOfOutfit(props.board, props.outfit));
</script>

<template>
  <span v-if="pieces.length" class="outfit-visual">
    <PieceThumb
      v-for="(piece, index) in pieces"
      :key="`${piece.id}:${index}`"
      :piece="piece"
      size="l"
      label
    />
  </span>
  <span v-else class="outfit-visual-empty">{{ OUTFIT_COPY.emptySlot }}</span>
</template>

<style scoped>
.outfit-visual {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem 0.5rem;
  width: 100%;
  color: var(--cc-ink, var(--ds-ink-2));
}
.outfit-visual-empty {
  color: var(--cc-ink-soft);
}
</style>
