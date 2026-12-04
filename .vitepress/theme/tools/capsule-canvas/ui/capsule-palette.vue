<script setup lang="ts">
/* eslint-disable func-style, no-ternary, one-var, sort-vars, no-magic-numbers, max-statements, id-length, unicorn/prefer-global-this -- House style for view helpers. */
// The colours of a capsule as one strip, widest colour first.
import { computed } from "vue";
import { capsulePalette } from "../core/checks";
import type { Board } from "../core/model";
import { CAPSULE_COPY } from "./capsule-copy";

const props = defineProps<{ board: Board; capsuleId: string; thin?: boolean }>();

const palette = computed(() => capsulePalette(props.board, props.capsuleId)),
  label = computed(() =>
    palette.value.length === 0
      ? CAPSULE_COPY.paletteEmpty
      : palette.value
          .map((entry) => CAPSULE_COPY.paletteItem(entry.colour, entry.count))
          .join(", "),
  );
</script>

<template>
  <div
    class="cv-palette"
    :class="{ 'cv-palette-thin': thin }"
    role="img"
    :aria-label="`${CAPSULE_COPY.palette}. ${label}`"
  >
    <span
      v-for="entry in palette"
      :key="entry.colour"
      class="cv-palette-band"
      :style="{ flexGrow: entry.count, background: entry.swatch }"
      :title="CAPSULE_COPY.paletteItem(entry.colour, entry.count)"
    />
  </div>
</template>
