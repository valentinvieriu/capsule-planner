<script setup lang="ts">
/* eslint-disable func-style, no-ternary, one-var, sort-vars, no-magic-numbers, max-statements, id-length, init-declarations -- Handlers are hoisted function declarations; state is grouped by role. */
// Add from photos: each photo becomes a draft (name from the file name,
// Category guessed from it). The person reviews the drafts, then saves them.
// Drafts live in this component only; nothing here is AI.
import { inject, onBeforeUnmount, ref } from "vue";
import {
  CATEGORIES,
  COLOURS,
  categoryLabel,
  isCategory,
  isColour,
  subcategoriesOf,
  type CategoryId,
} from "../core/taxonomy";
import { COPY } from "./copy";
import { BOARD_KEY } from "./keys";
import { inferCategoryFromText, nameFromFileName, resizePhoto } from "./photo-utils";

interface Draft {
  key: number;
  blob: Blob;
  preview: string;
  name: string;
  category: CategoryId;
  subcategory: string;
  colour: string;
}

const emit = defineEmits<{ close: [] }>(),
  context = inject(BOARD_KEY),
  drafts = ref<Draft[]>([]),
  busy = ref(false),
  problems = ref<string[]>([]),
  input = ref<HTMLInputElement>();
let counter = 0;

function forget(draft: Draft): void {
  URL.revokeObjectURL(draft.preview);
}

onBeforeUnmount(() => drafts.value.forEach(forget));

async function pick(event: Event): Promise<void> {
  const files = event.target instanceof HTMLInputElement ? [...(event.target.files ?? [])] : [];
  if (files.length === 0) {
    return;
  }
  busy.value = true;
  problems.value = [];
  for (const file of files) {
    try {
      const blob = await resizePhoto(file);
      counter += 1;
      const name = nameFromFileName(file.name);
      drafts.value.push({
        key: counter,
        blob,
        preview: URL.createObjectURL(blob),
        name,
        category: inferCategoryFromText(name),
        subcategory: "",
        colour: "",
      });
    } catch {
      problems.value.push(COPY.photos.failed(file.name));
    }
  }
  busy.value = false;
  if (input.value) {
    input.value.value = "";
  }
}

function discard(draft: Draft): void {
  forget(draft);
  drafts.value = drafts.value.filter((entry) => entry.key !== draft.key);
}

async function save(draft: Draft): Promise<void> {
  if (!context) {
    return;
  }
  const photoId = await context.photos.put(draft.blob),
    colour = isColour(draft.colour) ? draft.colour : "";
  context.act({
    type: "piece.add",
    id: context.newId(),
    name: draft.name.trim() || nameFromFileName(""),
    category: draft.category,
    subcategory: draft.subcategory,
    colour,
    photoId,
  });
  discard(draft);
}

async function saveAll(): Promise<void> {
  // Saving a draft removes it from the list, so walk the keys taken up front.
  const keys = drafts.value.map((draft: Draft) => draft.key);
  for (const key of keys) {
    const draft = drafts.value.find((entry: Draft) => entry.key === key);
    if (draft) {
      // One after another: each save writes a photo, then dispatches.
      // eslint-disable-next-line no-await-in-loop
      await save(draft);
    }
  }
}

function setCategory(draft: Draft, value: string): void {
  if (isCategory(value)) {
    draft.category = value;
    draft.subcategory = "";
  }
}

function close(): void {
  emit("close");
}
</script>

<template>
  <section class="cc-panel" :aria-label="COPY.photos.title" @keydown.esc="close">
    <div class="cc-section-head">
      <h3 class="cc-subheading">{{ COPY.photos.title }}</h3>
      <button type="button" class="cc-button" @click="close">{{ COPY.photos.close }}</button>
    </div>
    <p class="cc-hint">{{ COPY.photos.hint }}</p>
    <label class="cc-button cc-file">
      {{ COPY.photos.pick }}
      <input
        ref="input"
        class="cc-visually-hidden"
        type="file"
        accept="image/*"
        multiple
        @change="pick"
      />
    </label>
    <p v-if="busy" class="cc-hint" role="status">{{ COPY.photos.working }}</p>
    <p v-for="problem in problems" :key="problem" class="cc-problem" role="alert">{{ problem }}</p>

    <template v-if="drafts.length > 0">
      <div class="cc-section-head">
        <p class="cc-hint" aria-live="polite">{{ COPY.photos.drafts(drafts.length) }}</p>
        <div class="cc-head-actions">
          <button type="button" class="cc-button cc-primary" @click="saveAll">
            {{ COPY.photos.saveAll }}
          </button>
          <button
            type="button"
            class="cc-button"
            @click="
              drafts.forEach(forget);
              drafts = [];
            "
          >
            {{ COPY.photos.discardAll }}
          </button>
        </div>
      </div>
      <ul class="cc-drafts">
        <li v-for="draft in drafts" :key="draft.key" class="cc-draft">
          <img class="cc-draft-image" :src="draft.preview" alt="" />
          <div class="cc-draft-fields">
            <label class="cc-field">
              <span class="cc-label">{{ COPY.photos.name }}</span>
              <input v-model="draft.name" class="cc-input" type="text" autocomplete="off" />
            </label>
            <label class="cc-field">
              <span class="cc-label">{{ COPY.photos.category }}</span>
              <select
                class="cc-input"
                :value="draft.category"
                @change="setCategory(draft, ($event.target as HTMLSelectElement).value)"
              >
                <option v-for="entry in CATEGORIES" :key="entry.id" :value="entry.id">
                  {{ categoryLabel(entry.id) }}
                </option>
              </select>
            </label>
            <label class="cc-field">
              <span class="cc-label">{{ COPY.photos.subcategory }}</span>
              <select v-model="draft.subcategory" class="cc-input">
                <option value="">{{ COPY.photos.none }}</option>
                <option v-for="sub in subcategoriesOf(draft.category)" :key="sub" :value="sub">
                  {{ sub }}
                </option>
              </select>
            </label>
            <label class="cc-field">
              <span class="cc-label">{{ COPY.photos.colour }}</span>
              <select v-model="draft.colour" class="cc-input">
                <option value="">{{ COPY.photos.none }}</option>
                <option v-for="colour in COLOURS" :key="colour.id" :value="colour.id">
                  {{ colour.id }}
                </option>
              </select>
            </label>
            <div class="cc-form-actions">
              <button type="button" class="cc-button cc-primary" @click="save(draft)">
                {{ COPY.photos.save }}
              </button>
              <button type="button" class="cc-button" @click="discard(draft)">
                {{ COPY.photos.discard }}
              </button>
            </div>
          </div>
        </li>
      </ul>
    </template>
  </section>
</template>
