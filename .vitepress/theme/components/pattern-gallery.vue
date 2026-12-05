<script setup lang="ts">
import { computed } from "vue";
import { apps, screensFor } from "../research/apps";
import type { PatternId } from "../research/patterns";
import ResearchScreen from "./research-screen.vue";

const props = defineProps<{ pattern: PatternId }>(),
  items = computed(() => screensFor(props.pattern)),
  /** Apps whose maker describes the pattern, though no screen of it was collected. */
  listedOnly = computed(() =>
    apps.filter((app) => app.listed.includes(props.pattern)).map((app) => app.name),
  );
</script>

<template>
  <div class="pattern-gallery">
    <div class="pattern-gallery-grid">
      <ResearchScreen
        v-for="{ screen } in items"
        :key="screen.file"
        :screen="screen.file"
        show-app
        :class="{ 'is-wide': screen.width > screen.height }"
      />
    </div>
    <p v-if="listedOnly.length" class="pattern-gallery-listed">
      <strong>Described, not shown:</strong> {{ listedOnly.join(", ") }}.
    </p>
  </div>
</template>

<style scoped>
.pattern-gallery {
  margin: 20px 0 28px;
}

.pattern-gallery-grid {
  --screen-max-height: 400px;

  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr));
  grid-auto-flow: dense;
  align-items: start;
  gap: 12px;
}

.pattern-gallery-grid > .is-wide {
  grid-column: span 2;
}

@media (max-width: 479px) {
  .pattern-gallery-grid > .is-wide {
    grid-column: auto;
  }
}

.pattern-gallery-listed {
  margin-top: 12px;
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
}
</style>
