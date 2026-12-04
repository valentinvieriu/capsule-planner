<script setup lang="ts">
// A piece's picture: its photo, or else its colour as a swatch; the name below
// When `label` is set.
import { computed, toRef } from "vue";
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
  url = usePhotoUrl(toRef(() => props.piece.photoId)),
  swatch = computed(() => props.piece.swatch ?? swatchOf(props.piece.colour) ?? "transparent");
</script>

<template>
  <span class="cc-thumb" :data-size="size">
    <span class="cc-thumb-image" :style="url ? undefined : { background: swatch }">
      <img v-if="url" :src="url" :alt="label ? '' : piece.name" loading="lazy" />
    </span>
    <span v-if="label" class="cc-thumb-label">{{ piece.name }}</span>
  </span>
</template>
