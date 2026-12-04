<script setup lang="ts">
// A row of toggle chips: one choice, or several with `multiple`.
defineProps<{
  options: readonly string[];
  modelValue: readonly string[];
  multiple?: boolean;
  label: string;
}>();
const emit = defineEmits<{ "update:modelValue": [value: string[]] }>(),
  toggle = (current: readonly string[], option: string, multiple: boolean): string[] => {
    if (!multiple) {
      return current.includes(option) ? [] : [option];
    }
    return current.includes(option)
      ? current.filter((entry) => entry !== option)
      : [...current, option];
  };
</script>

<template>
  <div class="cc-chips" role="group" :aria-label="label">
    <button
      v-for="option in options"
      :key="option"
      type="button"
      class="cc-chip"
      :aria-pressed="modelValue.includes(option)"
      @click="emit('update:modelValue', toggle(modelValue, option, multiple === true))"
    >
      <slot :option="option">{{ option }}</slot>
    </button>
  </div>
</template>
