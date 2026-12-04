<script setup lang="ts">
// One of the canvas's icons (icons.ts), drawn in the text colour. A pressed
// Pin is filled, so the state shows in the icon as well as in the button.
import { ICONS, type IconName } from "./icons";

defineProps<{
  name: IconName;
  filled?: boolean;
}>();
</script>

<template>
  <svg
    class="cc-icon"
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path
      v-for="path in ICONS[name]"
      :key="path.d"
      :d="path.d"
      :fill="filled && path.fill ? 'currentColor' : 'none'"
      :stroke-width="name === 'more' ? 3 : undefined"
    />
  </svg>
</template>
