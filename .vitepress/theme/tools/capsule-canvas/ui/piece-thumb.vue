<script setup lang="ts">
// A piece's picture: its photo, or else its colour as a swatch; the name below
// When `label` is set.
import { computed, ref, toRef } from "vue";
import type { Piece } from "../core/model";
import { swatchOf } from "../core/taxonomy";
import { usePhotoUrl } from "./use-photo-url";

const props = withDefaults(
    defineProps<{ piece: Piece; size?: "s" | "m" | "l"; label?: boolean }>(),
    {
      size: "m",
      label: false,
    },
  ),
  photo = usePhotoUrl(toRef(() => props.piece.photoId)),
  failed = ref<string>(),
  url = computed(() => (photo.value === failed.value ? undefined : photo.value)),
  swatch = computed(() => props.piece.swatch ?? swatchOf(props.piece.colour) ?? "transparent");
</script>

<template>
  <span class="cc-thumb" :data-size="size">
    <span class="cc-thumb-image" :style="url ? undefined : { background: swatch }">
      <img
        v-if="url"
        :src="url"
        :alt="label ? '' : piece.name"
        loading="lazy"
        @error="failed = url"
      />
    </span>
    <span v-if="label" class="cc-thumb-label">{{ piece.name }}</span>
  </span>
</template>

<style scoped>
.cc-thumb {
  --cc-thumb: 5rem;
  display: inline-flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}
.cc-thumb[data-size="s"] {
  --cc-thumb: 2.5rem;
}
.cc-thumb[data-size="l"] {
  --cc-thumb: var(--cc-thumb-l, 100%);
  width: var(--cc-thumb-l, 100%);
}
.cc-thumb-image {
  display: block;
  width: var(--cc-thumb);
  aspect-ratio: 1;
  overflow: hidden;
  border: 1px solid var(--cc-rule, var(--ds-rule));
  border-radius: 0.5rem;
}
.cc-thumb-image img {
  display: block;
  margin: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.cc-thumb-label {
  font-size: 0.75rem;
  line-height: 1.3;
  overflow-wrap: anywhere;
}
</style>
