<script setup lang="ts">
/* eslint-disable func-style, no-ternary, one-var, sort-vars, no-magic-numbers, max-statements, id-length, init-declarations -- Handlers are hoisted function declarations; state is grouped by role. */
// The Wardrobe: every piece as a card, searched, filtered, and grouped.
import { computed, inject, ref } from "vue";
import {
  FACET_KEYS,
  FACET_LABELS,
  emptyFilters,
  facetOptions,
  groupPieces,
  matchesFilters,
  matchesSearch,
  type FacetKey,
  type Filters,
} from "../core/filters";
import { allPieces } from "../core/model";
import { createExampleBoard } from "../core/example";
import { categoryLabel } from "../core/taxonomy";
import AddPiece from "./add-piece.vue";
import ChoiceChips from "./choice-chips.vue";
import { COPY } from "./copy";
import { BOARD_KEY } from "./keys";
import PhotoImport from "./photo-import.vue";
import PieceThumb from "./piece-thumb.vue";

const context = inject(BOARD_KEY),
  query = ref(""),
  groupBy = ref<FacetKey | "none">("category"),
  filters = ref<Filters>(emptyFilters()),
  mode = ref<"" | "add" | "photos">(""),
  pieces = computed(() => (context ? allPieces(context.board.value) : [])),
  asksForRetired = computed(() =>
    filters.value.status.some((value) => value.toLowerCase() === "retired"),
  ),
  visible = computed(() =>
    pieces.value.filter(
      (piece) =>
        matchesSearch(piece, query.value) &&
        matchesFilters(piece, filters.value) &&
        (asksForRetired.value || piece.status !== "retired"),
    ),
  ),
  retiredCount = computed(() => pieces.value.filter((piece) => piece.status === "retired").length),
  groups = computed(() =>
    groupBy.value === "none"
      ? [{ label: "", pieces: visible.value }]
      : groupPieces(visible.value, groupBy.value),
  ),
  options = computed(() =>
    FACET_KEYS.map((facet) => ({ facet, options: facetOptions(pieces.value, facet) })).filter(
      (entry) => entry.options.length > 0,
    ),
  ),
  filtering = computed(() => FACET_KEYS.some((facet) => filters.value[facet].length > 0)),
  searching = computed(() => query.value.trim() !== "" || filtering.value);

function setFilter(facet: FacetKey, value: readonly string[]): void {
  filters.value = { ...filters.value, [facet]: value };
}

function countOf(facet: FacetKey, value: string): number {
  return (
    options.value.find((entry) => entry.facet === facet)?.options.find((o) => o.value === value)
      ?.count ?? 0
  );
}

function detail(piece: {
  category: Parameters<typeof categoryLabel>[0];
  subcategory: string;
  colour: string;
}): string {
  const kind = piece.subcategory === "" ? categoryLabel(piece.category) : piece.subcategory;
  return piece.colour === "" ? kind : `${kind} · ${piece.colour}`;
}

function onSelect(event: Event): void {
  const value = event.target instanceof HTMLSelectElement ? event.target.value : "category";
  groupBy.value =
    value === "none" || FACET_KEYS.some((key) => key === value)
      ? (value as FacetKey | "none")
      : "category";
}

function startDemo(): void {
  context?.act({ type: "board.load", board: createExampleBoard() });
}

function created(): void {
  mode.value = "";
}
</script>

<template>
  <section class="cc-wardrobe" aria-labelledby="cc-wardrobe-title">
    <div class="cc-section-head">
      <h2 id="cc-wardrobe-title" class="cc-heading">{{ COPY.wardrobe.title }}</h2>
      <div class="cc-head-actions">
        <button type="button" class="cc-button cc-primary" @click="mode = 'add'">
          {{ COPY.wardrobe.add }}
        </button>
        <button type="button" class="cc-button" @click="mode = 'photos'">
          {{ COPY.wardrobe.addFromPhotos }}
        </button>
      </div>
    </div>

    <AddPiece v-if="mode === 'add'" @close="created" />
    <PhotoImport v-if="mode === 'photos'" @close="created" />

    <div v-if="pieces.length === 0" class="cc-empty-state">
      <h3 class="cc-subheading">{{ COPY.wardrobe.emptyTitle }}</h3>
      <p>{{ COPY.wardrobe.emptyBody }}</p>
      <div class="cc-head-actions">
        <button type="button" class="cc-button cc-primary" @click="startDemo">
          {{ COPY.toolbar.demo }}
        </button>
        <button type="button" class="cc-button" @click="mode = 'add'">
          {{ COPY.wardrobe.add }}
        </button>
      </div>
    </div>

    <template v-else>
      <div class="cc-library-bar">
        <label class="cc-field cc-field-grow">
          <span class="cc-label">{{ COPY.wardrobe.search }}</span>
          <input
            v-model="query"
            class="cc-input"
            type="search"
            autocomplete="off"
            :placeholder="COPY.wardrobe.searchPlaceholder"
          />
        </label>
        <label class="cc-field">
          <span class="cc-label">{{ COPY.wardrobe.groupBy }}</span>
          <select class="cc-input" :value="groupBy" @change="onSelect">
            <option v-for="facet in FACET_KEYS" :key="facet" :value="facet">
              {{ FACET_LABELS[facet] }}
            </option>
            <option value="none">{{ COPY.wardrobe.noGroup }}</option>
          </select>
        </label>
      </div>

      <details class="cc-filters" :open="filtering">
        <summary class="cc-label">{{ COPY.wardrobe.filters }}</summary>
        <div class="cc-filters-body">
          <fieldset v-for="entry in options" :key="entry.facet" class="cc-filter">
            <legend class="cc-label">{{ FACET_LABELS[entry.facet] }}</legend>
            <ChoiceChips
              :label="FACET_LABELS[entry.facet]"
              :options="entry.options.map((option) => option.value)"
              :model-value="filters[entry.facet]"
              multiple
              @update:model-value="(value) => setFilter(entry.facet, value)"
            >
              <template #default="{ option }">
                {{ option }} <span class="cc-chip-count">{{ countOf(entry.facet, option) }}</span>
              </template>
            </ChoiceChips>
          </fieldset>
          <button
            v-if="filtering"
            type="button"
            class="cc-button"
            @click="filters = emptyFilters()"
          >
            {{ COPY.wardrobe.clearFilters }}
          </button>
        </div>
      </details>

      <p class="cc-hint" aria-live="polite">
        {{
          COPY.wardrobe.count(visible.length, pieces.length - (asksForRetired ? 0 : retiredCount))
        }}
        <template v-if="!asksForRetired && retiredCount > 0">
          · {{ COPY.wardrobe.retiredHidden }}
        </template>
      </p>

      <p v-if="visible.length === 0 && searching" class="cc-empty">{{ COPY.wardrobe.noMatch }}</p>

      <section v-for="group in groups" :key="group.label" class="cc-group">
        <h3 v-if="group.label !== ''" class="cc-group-title cc-label">
          {{ group.label }} <span class="cc-chip-count">{{ group.pieces.length }}</span>
        </h3>
        <ul class="cc-grid">
          <li v-for="piece in group.pieces" :key="piece.id">
            <button
              type="button"
              class="cc-card"
              :data-status="piece.status"
              @click="context?.editPiece(piece.id)"
            >
              <PieceThumb :piece="piece" size="l" />
              <span class="cc-card-name">{{ piece.name }}</span>
              <span class="cc-card-detail">{{ detail(piece) }}</span>
              <span v-if="piece.status !== 'owned'" class="cc-tag">{{
                COPY.editor.statuses[piece.status]
              }}</span>
            </button>
          </li>
        </ul>
      </section>
    </template>
  </section>
</template>
