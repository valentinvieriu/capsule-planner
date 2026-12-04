<script setup lang="ts">
import type { Board, Outfit } from "../core/model";
import { OUTFIT_COPY } from "./outfit-copy";
import OutfitVisual from "./outfit-visual.vue";

defineProps<{ board: Board; outfit: Outfit }>();
const emit = defineEmits<{ open: [] }>();
</script>

<template>
  <button type="button" class="cv-outfit-card" @click="emit('open')">
    <span class="cv-outfit-name">{{ outfit.name || OUTFIT_COPY.unnamed }}</span>
    <OutfitVisual :board="board" :outfit="outfit" />
    <span class="cv-outfit-meta">
      <span v-if="outfit.stylingFormula" class="cv-outfit-formula">{{
        outfit.stylingFormula
      }}</span>
      <span class="cv-outfit-status" :data-status="outfit.status">
        {{ outfit.status === "ready" ? OUTFIT_COPY.ready : OUTFIT_COPY.draft }}
      </span>
    </span>
  </button>
</template>
