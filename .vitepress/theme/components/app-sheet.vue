<script setup lang="ts">
import { computed } from "vue";
import { appById, groupNames } from "../research/apps";
import { patternById } from "../research/patterns";
import ResearchScreen from "./research-screen.vue";

const props = defineProps<{ app: string }>(),
  data = computed(() => {
    const app = appById.get(props.app);
    if (!app) {
      throw new Error(`Unknown research app: ${props.app}`);
    }
    return app;
  }),
  listed = computed(() =>
    data.value.listed.map((id) => patternById.get(id)?.title.toLowerCase() ?? id),
  );
</script>

<template>
  <section class="app-sheet">
    <dl class="app-sheet-facts">
      <div>
        <dt>Kind</dt>
        <dd>{{ groupNames[data.group] }}</dd>
      </div>
      <div v-if="data.platforms">
        <dt>Platforms</dt>
        <dd>{{ data.platforms }}</dd>
      </div>
      <div v-if="data.pricing">
        <dt>Pricing</dt>
        <dd>{{ data.pricing }}</dd>
      </div>
      <div v-if="!data.caution && (data.site || data.store)">
        <dt>Links</dt>
        <dd>
          <a v-if="data.site" :href="data.site" target="_blank" rel="noopener">Site</a>
          <template v-if="data.site && data.store"> · </template>
          <a v-if="data.store" :href="data.store" target="_blank" rel="noopener">Store listing</a>
        </dd>
      </div>
    </dl>
    <p v-if="data.positioning" class="app-sheet-positioning">{{ data.positioning }}</p>
    <p v-if="data.caution" class="app-sheet-caution">{{ data.caution }}</p>
    <div class="app-sheet-strip">
      <ResearchScreen
        v-for="screen in data.screens"
        :key="screen.file"
        :screen="screen.file"
        show-pattern
        :class="{ 'is-wide': screen.width > screen.height }"
      />
    </div>
    <p v-if="listed.length" class="app-sheet-listed">
      <strong>Described by the maker, no screen collected:</strong> {{ listed.join(", ") }}.
    </p>
  </section>
</template>

<style scoped>
.app-sheet {
  margin: 16px 0 32px;
}

.app-sheet-facts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 24px;
  margin: 0 0 8px;
  font-size: 0.85rem;
}

.app-sheet-facts dt {
  color: var(--vp-c-text-2);
  font-size: 0.7rem;
  font-weight: 650;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.app-sheet-facts dd {
  margin: 0;
}

.app-sheet-positioning {
  margin: 8px 0 14px;
}

/* One row per app: scroll sideways instead of wrapping, like a contact sheet. */
.app-sheet-strip {
  --screen-max-height: 360px;

  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding-bottom: 8px;
  overflow-x: auto;
  scroll-snap-type: x proximity;
}

.app-sheet-strip > * {
  flex: 0 0 210px;
  scroll-snap-align: start;
}

.app-sheet-strip > .is-wide {
  flex-basis: 420px;
}

.app-sheet-caution {
  padding: 8px 12px;
  border-left: 3px solid var(--vp-c-warning-1);
  background: var(--vp-c-warning-soft);
  font-size: 0.85rem;
}

.app-sheet-listed {
  margin-top: 8px;
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
}
</style>
