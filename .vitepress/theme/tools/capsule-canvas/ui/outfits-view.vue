<script setup lang="ts">
/* eslint-disable no-ternary, one-var, sort-vars, no-magic-numbers -- View state grouped by role. */
// The Outfits section: a gallery with a capsule filter, and the builder when the route names an outfit.
import { computed, inject, ref } from "vue";
import { BOARD_KEY } from "./keys";
import OutfitBuilder from "./outfit-builder.vue";
import OutfitCard from "./outfit-card.vue";
import { OUTFIT_COPY } from "./outfit-copy";
import "./outfits.css";

const context = inject(BOARD_KEY);

const NONE = "__none__";

const route = computed(() => {
    const value = context?.route.value;
    return value?.section === "outfits" ? value : undefined;
  }),
  filter = ref(""),
  outfits = computed(() => {
    const all = context?.board.value.outfits ?? [];
    if (filter.value === "") {
      return all;
    }
    return all.filter((outfit) =>
      filter.value === NONE ? !outfit.capsuleId : outfit.capsuleId === filter.value,
    );
  });
</script>

<template>
  <OutfitBuilder
    v-if="context && route?.id"
    :key="`${route.id}:${route.capsuleId ?? ''}`"
    :outfit-id="route.id"
    :capsule-id="route.capsuleId"
  />
  <section v-else-if="context" class="cv-view" aria-labelledby="ov-title">
    <header class="cv-head">
      <div>
        <h2 id="ov-title" class="cv-title">{{ OUTFIT_COPY.title }}</h2>
        <p class="cv-lede">{{ OUTFIT_COPY.intro }}</p>
      </div>
      <button
        type="button"
        class="cc-button"
        @click="context.go({ section: 'outfits', id: 'new' })"
      >
        {{ OUTFIT_COPY.newOutfit }}
      </button>
    </header>

    <label class="cv-field cv-filter">
      <span class="cv-label">{{ OUTFIT_COPY.filter }}</span>
      <select v-model="filter">
        <option value="">{{ OUTFIT_COPY.filterAll }}</option>
        <option
          v-for="capsule in context.board.value.capsules"
          :key="capsule.id"
          :value="capsule.id"
        >
          {{ capsule.name }}
        </option>
        <option :value="NONE">{{ OUTFIT_COPY.filterNone }}</option>
      </select>
    </label>

    <ul v-if="outfits.length > 0" class="cv-outfit-row cv-outfit-gallery">
      <li v-for="outfit in outfits" :key="outfit.id">
        <OutfitCard
          :board="context.board.value"
          :outfit="outfit"
          @open="context.go({ section: 'outfits', id: outfit.id })"
        />
      </li>
    </ul>
    <p v-else class="cv-quiet">
      {{ context.board.value.outfits.length === 0 ? OUTFIT_COPY.empty : OUTFIT_COPY.emptyFiltered }}
    </p>
  </section>
</template>
