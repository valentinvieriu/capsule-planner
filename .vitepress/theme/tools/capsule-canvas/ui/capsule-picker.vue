<script setup lang="ts">
/* eslint-disable no-ternary, one-var, sort-vars, no-magic-numbers -- Small view helpers. */
// A catalogue of pieces to pick from: category tabs, a search field, and one
// Button for each piece. Used to add pieces to a capsule and to compose an outfit.
import { computed, ref } from "vue";
import { matchesSearch } from "../core/filters";
import type { Piece } from "../core/model";
import { CATEGORIES, type CategoryId } from "../core/taxonomy";
import { OUTFIT_COPY } from "./outfit-copy";
import PieceThumb from "./piece-thumb.vue";

const props = defineProps<{
  pieces: readonly Piece[];
  // Ids that are in already: shown marked.
  selected?: readonly string[];
  // Text shown when nothing is listed.
  empty?: string;
  idPrefix: string;
}>();
const emit = defineEmits<{ pick: [piece: Piece] }>();

const tab = ref<CategoryId | "all">("all"),
  query = ref(""),
  tabs = computed(() => [
    { id: "all" as const, label: "All", count: props.pieces.length },
    ...CATEGORIES.map((category) => ({
      id: category.id,
      label: category.label,
      count: props.pieces.filter((piece) => piece.category === category.id).length,
    })).filter((entry) => entry.count > 0),
  ]),
  shown = computed(() =>
    props.pieces.filter(
      (piece) =>
        (tab.value === "all" || piece.category === tab.value) && matchesSearch(piece, query.value),
    ),
  ),
  isSelected = (piece: Piece): boolean => props.selected?.includes(piece.id) ?? false;
</script>

<template>
  <div class="cv-picker">
    <div class="cv-picker-bar">
      <div class="cv-tabs" role="group" aria-label="Category">
        <button
          v-for="entry in tabs"
          :key="entry.id"
          type="button"
          class="cv-tab"
          :aria-pressed="tab === entry.id"
          @click="tab = entry.id"
        >
          {{ entry.label }} <span class="cv-tab-count">{{ entry.count }}</span>
        </button>
      </div>
      <label class="cv-search">
        <span class="cv-visually-hidden">Search pieces</span>
        <input
          :id="`${idPrefix}-search`"
          v-model="query"
          type="search"
          placeholder="Search pieces"
          autocomplete="off"
        />
      </label>
    </div>
    <ul v-if="shown.length > 0" class="cv-picker-grid">
      <li v-for="piece in shown" :key="piece.id">
        <button
          type="button"
          class="cv-pick"
          :aria-pressed="selected ? isSelected(piece) : undefined"
          @click="emit('pick', piece)"
        >
          <PieceThumb :piece="piece" size="s" label />
          <span v-if="piece.status === 'wishlist'" class="cv-mark">To get</span>
        </button>
      </li>
    </ul>
    <p v-else class="cv-quiet">{{ empty ?? OUTFIT_COPY.pickerNone }}</p>
  </div>
</template>
