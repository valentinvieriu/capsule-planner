<script setup lang="ts">
import { computed } from "vue";
import { withBase } from "vitepress";
import { appById, kindNames, screenAppId, screenById } from "../research/apps";
import { patternById } from "../research/patterns";

const props = defineProps<{
    /** A screen id from research/apps-data.ts: `<app>/<name>`. */
    screen: string;
    /** Show the app's name in the credit line (galleries that mix apps). */
    showApp?: boolean;
    /** Show the pattern in the credit line (an app's own contact sheet). */
    showPattern?: boolean;
  }>(),
  data = computed(() => {
    const screen = screenById.get(props.screen);
    if (!screen) {
      throw new Error(`Unknown research screen: ${props.screen}`);
    }
    return screen;
  }),
  app = computed(() => appById.get(screenAppId(data.value))),
  src = computed(() => withBase(`/research/apps/${data.value.file}.webp`)),
  landscape = computed(() => data.value.width > data.value.height),
  credit = computed(() =>
    [
      props.showApp ? app.value?.name : undefined,
      props.showPattern ? patternById.get(data.value.pattern)?.title : undefined,
      data.value.label
        ? `${kindNames[data.value.kind]}: ${data.value.label}`
        : kindNames[data.value.kind],
    ]
      .filter(Boolean)
      .join(" · "),
  );
</script>

<template>
  <figure class="screen" :class="{ 'is-landscape': landscape }">
    <a :href="src" class="screen-preview" target="_blank" rel="noopener">
      <img
        :src="src"
        :alt="data.alt"
        :width="data.width"
        :height="data.height"
        loading="lazy"
        decoding="async"
      />
    </a>
    <figcaption class="screen-caption">
      <span class="screen-credit">
        {{ credit }} ·
        <span v-if="app?.caution" :title="app.caution">Source unlinked</span>
        <a v-else :href="data.source" target="_blank" rel="noopener">Source</a>
      </span>
      <slot>{{ data.caption }}</slot>
    </figcaption>
  </figure>
</template>

<style scoped>
.screen {
  display: grid;
  grid-template-rows: auto 1fr;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-elv);
}

.screen-preview {
  display: grid;
  align-items: start;
  justify-items: center;
  padding: clamp(8px, 2vw, 14px);
  background: var(--vp-c-bg-alt);
  border-bottom: 1px solid var(--vp-c-divider);
}

.screen-preview:focus-visible,
.screen-caption a:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -2px;
}

.screen-preview img {
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: var(--screen-max-height, 480px);
  object-fit: contain;
  border-radius: 5px;
}

.screen-caption {
  display: block;
  padding: 12px 14px 14px;
  color: var(--vp-c-text-1);
  font-size: 0.85rem;
  line-height: 1.5;
}

.screen-credit {
  display: block;
  margin-bottom: 4px;
  color: var(--vp-c-text-2);
  font-size: 0.72rem;
  font-weight: 650;
}
</style>
