<script setup lang="ts">
/* eslint-disable func-style, no-ternary, one-var, sort-vars, no-magic-numbers, max-statements, id-length, unicorn/prefer-global-this -- House style for view helpers. */
// One outfit as a column of pieces, in the order an outfit is read.
import { computed } from "vue";
import type { Board, Outfit } from "../core/model";
import { OUTFIT_ROLES } from "../core/taxonomy";
import { OUTFIT_COPY } from "./outfit-copy";
import PieceThumb from "./piece-thumb.vue";

const props = defineProps<{ board: Board; outfit: Outfit }>();
const emit = defineEmits<{ open: [] }>();

const pieces = computed(() =>
  OUTFIT_ROLES.flatMap((role) =>
    props.outfit.slots.flatMap((slot) => {
      const piece = slot.role === role ? props.board.pieces[slot.pieceId] : undefined;
      return piece ? [piece] : [];
    }),
  ),
);
</script>

<template>
  <button type="button" class="cv-outfit-card" @click="emit('open')">
    <span class="cv-outfit-pieces">
      <span v-for="piece in pieces" :key="piece.id" class="cv-outfit-piece">
        <PieceThumb :piece="piece" size="s" />
      </span>
      <span v-if="pieces.length === 0" class="cv-quiet">{{ OUTFIT_COPY.emptySlot }}</span>
    </span>
    <span class="cv-outfit-name">{{ outfit.name || OUTFIT_COPY.unnamed }}</span>
    <span v-if="outfit.stylingFormula" class="cv-outfit-formula">{{ outfit.stylingFormula }}</span>
    <span class="cv-outfit-status" :data-status="outfit.status">
      {{ outfit.status === "ready" ? OUTFIT_COPY.ready : OUTFIT_COPY.draft }}
    </span>
  </button>
</template>
