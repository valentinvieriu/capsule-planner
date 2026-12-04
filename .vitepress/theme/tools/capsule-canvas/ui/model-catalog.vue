<script setup lang="ts">
/* eslint-disable func-style, sort-vars, one-var, no-ternary, no-magic-numbers -- Handlers are hoisted function declarations; state is grouped by role; sizes are in bytes. */
// The provider's models, to pick from: a search field, then one row per model
// With a +. A model that does not write text (embeddings, images, speech) is
// Shown and cannot be added. Esc or the button that opened it closes the list.
import { computed, nextTick, onMounted, ref } from "vue";
import type { CatalogModel, Failure } from "../ai/providers";
import type { ProviderKind } from "../ai/settings";
import CanvasIcon from "./canvas-icon.vue";
import ConnectionHelp from "./connection-help.vue";
import { AI_COPY as COPY } from "./ai-copy";

const props = defineProps<{
  models: readonly CatalogModel[] | undefined;
  failure: Failure | undefined;
  loading: boolean;
  // IDs already added to this provider.
  added: readonly string[];
  kind: ProviderKind;
}>();

const emit = defineEmits<{ pick: [model: CatalogModel]; refresh: []; close: [] }>();

const root = ref<HTMLElement>(),
  search = ref<HTMLInputElement>(),
  query = ref(""),
  GB = 1e9,
  shown = computed(() =>
    (props.models ?? []).filter((model: CatalogModel) =>
      `${model.name ?? ""} ${model.id}`.toLowerCase().includes(query.value.trim().toLowerCase()),
    ),
  ),
  // "28.8 GB · thinking, vision": what helps to choose, when the server says it.
  aside = (model: CatalogModel): string => {
    if (!model.usable) {
      return COPY.models.notText;
    }
    const size = model.size === undefined ? "" : `${(model.size / GB).toFixed(1)} GB`,
      extra = model.capabilities.filter(
        (capability: string) => capability === "thinking" || capability === "vision",
      );
    return [model.parameters ?? "", size, extra.join(", ")]
      .filter((part: string) => part !== "")
      .join(" · ");
  };

function rows(): HTMLButtonElement[] {
  return [...(root.value?.querySelectorAll<HTMLButtonElement>(".cc-catalog-row:enabled") ?? [])];
}

function keys(event: KeyboardEvent): void {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
    return;
  }
  event.preventDefault();
  const all = rows(),
    at = all.indexOf(document.activeElement as HTMLButtonElement),
    step = event.key === "ArrowDown" ? 1 : -1;
  if (at === -1 && step === -1) {
    return;
  }
  if (at === 0 && step === -1) {
    search.value?.focus();
    return;
  }
  all[Math.min(all.length - 1, at + step)]?.focus();
}

onMounted(async () => {
  await nextTick();
  search.value?.focus();
});
</script>

<template>
  <div ref="root" class="cc-catalog" @keydown="keys" @keydown.esc.prevent.stop="emit('close')">
    <input
      ref="search"
      v-model="query"
      class="cc-catalog-search"
      type="search"
      autocomplete="off"
      spellcheck="false"
      :placeholder="COPY.models.searchModels"
      :aria-label="COPY.models.searchModels"
    />
    <div class="cc-catalog-list">
      <p v-if="loading && !models" class="cc-muted" role="status">
        {{ COPY.models.loadingCatalog }}
      </p>
      <ConnectionHelp v-else-if="failure && !models" :failure="failure" :kind="kind" />
      <p v-else-if="shown.length === 0" class="cc-muted">{{ COPY.models.noMatch }}</p>
      <button
        v-for="model in shown"
        :key="model.id"
        type="button"
        class="cc-catalog-row"
        :disabled="!model.usable || added.includes(model.id)"
        @click="emit('pick', model)"
      >
        <span class="cc-catalog-name" :title="model.id">{{ model.name ?? model.id }}</span>
        <span class="cc-catalog-aside">{{
          added.includes(model.id) ? COPY.models.added : aside(model)
        }}</span>
        <CanvasIcon v-if="model.usable && !added.includes(model.id)" name="add" />
      </button>
    </div>
    <button type="button" class="cc-catalog-refresh" :disabled="loading" @click="emit('refresh')">
      <CanvasIcon name="refresh" />{{ COPY.models.refresh }}
    </button>
  </div>
</template>
