<script setup lang="ts">
import { withBase } from "vitepress";

defineProps<{
  image: string;
  alt: string;
  label: string;
  source: string;
  width: number;
  height: number;
}>();
</script>

<template>
  <figure class="screen">
    <a :href="withBase(`/research/${image}.webp`)" class="screen-preview">
      <img
        :src="withBase(`/research/${image}.webp`)"
        :alt="alt"
        :width="width"
        :height="height"
        loading="lazy"
        decoding="async"
      />
    </a>
    <figcaption class="screen-caption">
      <span class="screen-credit">{{ label }} · <a :href="source">Source</a></span>
      <slot />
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
  padding: clamp(8px, 2vw, 16px);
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
  max-height: 480px;
  object-fit: contain;
  border-radius: 5px;
}

.screen-caption {
  display: block;
  padding: 14px 16px 16px;
  color: var(--vp-c-text-1);
  font-size: 0.9rem;
  line-height: 1.55;
}

.screen-credit {
  display: block;
  margin-bottom: 5px;
  color: var(--vp-c-text-2);
  font-size: 0.75rem;
  font-weight: 650;
}
</style>
