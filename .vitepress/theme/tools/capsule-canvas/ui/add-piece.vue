<script setup lang="ts">
/* eslint-disable func-style, no-ternary, one-var, sort-vars, max-statements, id-length, init-declarations -- Handlers are hoisted function declarations. */
// The quick form: a name and a category, then the piece editor opens.
import { inject, onMounted, ref } from "vue";
import { CATEGORIES, type CategoryId } from "../core/taxonomy";
import { COPY } from "./copy";
import { BOARD_KEY } from "./keys";
import { inferCategoryFromText } from "./photo-utils";

const emit = defineEmits<{ close: [] }>(),
  context = inject(BOARD_KEY),
  name = ref(""),
  category = ref<CategoryId>("tops"),
  touched = ref(false),
  field = ref<HTMLInputElement>();

onMounted(() => field.value?.focus());

function typed(): void {
  if (!touched.value) {
    category.value = inferCategoryFromText(name.value);
  }
}

function create(): void {
  const trimmed = name.value.trim();
  if (trimmed === "" || !context) {
    return;
  }
  const id = context.newId();
  context.act({ type: "piece.add", id, name: trimmed, category: category.value });
  emit("close");
  context.editPiece(id);
}
</script>

<template>
  <form class="cc-panel cc-quick" @submit.prevent="create" @keydown.esc="emit('close')">
    <h3 class="cc-subheading">{{ COPY.add.title }}</h3>
    <label class="cc-field cc-field-grow">
      <span class="cc-label">{{ COPY.add.name }}</span>
      <input
        ref="field"
        v-model="name"
        class="cc-input"
        type="text"
        autocomplete="off"
        required
        :placeholder="COPY.add.namePlaceholder"
        @input="typed"
      />
    </label>
    <label class="cc-field">
      <span class="cc-label">{{ COPY.add.category }}</span>
      <select v-model="category" class="cc-input" @change="touched = true">
        <option v-for="entry in CATEGORIES" :key="entry.id" :value="entry.id">
          {{ entry.label }}
        </option>
      </select>
    </label>
    <div class="cc-form-actions">
      <button type="submit" class="cc-button cc-primary">{{ COPY.add.create }}</button>
      <button type="button" class="cc-button" @click="emit('close')">{{ COPY.add.cancel }}</button>
    </div>
  </form>
</template>
