<script setup lang="ts">
/* eslint-disable func-style, sort-vars, one-var, no-ternary, no-magic-numbers -- Handlers are hoisted function declarations; state is grouped by role; -1, 0, and 1 are steps through the list. */
// The model settings, as a dialog over the board: the model to ask, then the
// Providers. "Add provider" opens a searchable list of templates (Demo, Ollama,
// LM Studio, OpenAI, Anthropic, a custom endpoint); a template fills the form.
// Each provider is a card (provider-card.vue) that checks its own connection.
//
// Contract:
//   Props  open     true shows the dialog (a modal <dialog>), false hides it
//   Emits  close    the dialog closed (Esc closes the innermost list or form
//                   First, then the dialog; the close button; a click outside).
//                   The host sets `open` to false on `close`.
// The dialog's content is built only while it is open, so the provider cards
// Check their connection when the person opens the settings, not on page load.
// The settings live in ai/settings.ts and are kept by use-model-settings.ts.
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import {
  addDemoProvider,
  addProvider,
  activeModel,
  type ModelSettings,
  PROVIDER_KINDS,
  type ProviderKind,
  type ProviderSettings,
  setActive,
  TEMPLATES,
} from "../ai/settings";
import { AI_COPY as COPY } from "./ai-copy";
import CanvasIcon from "./canvas-icon.vue";
import ProviderCard from "./provider-card.vue";
import ProviderForm from "./provider-form.vue";
import { useModelSettings } from "./use-model-settings";
import "./model-settings.css";

const props = defineProps<{ open: boolean }>(),
  emit = defineEmits<{ close: [] }>(),
  { settings, change } = useModelSettings(),
  dialog = ref<HTMLDialogElement>(),
  addButton = ref<HTMLButtonElement>(),
  picker = ref<HTMLElement>(),
  search = ref<HTMLInputElement>(),
  // Shown: the dialog's content is built only while it is open, so the cards
  // Check their connection when the user opens the settings, not on page load.
  shown = ref(false),
  picking = ref(false),
  query = ref(""),
  adding = ref<ProviderKind | "">(""),
  templates = computed(() =>
    PROVIDER_KINDS.filter((kind: ProviderKind) =>
      `${TEMPLATES[kind].name} ${COPY.models.templates[kind]}`
        .toLowerCase()
        .includes(query.value.trim().toLowerCase()),
    ),
  ),
  SEPARATOR = "\n",
  active = computed(() => {
    const found = activeModel(settings.value);
    return found ? `${found.provider.id}${SEPARATOR}${found.model.id}` : "";
  });

function outside(event: PointerEvent): void {
  if (!picker.value?.contains(event.target as Node) && event.target !== addButton.value) {
    closePicker(false);
  }
}

async function openPicker(): Promise<void> {
  picking.value = true;
  query.value = "";
  globalThis.addEventListener("pointerdown", outside, true);
  await nextTick();
  search.value?.focus();
}

function closePicker(refocus: boolean): void {
  picking.value = false;
  globalThis.removeEventListener("pointerdown", outside, true);
  if (refocus) {
    addButton.value?.focus();
  }
}

function choose(kind: ProviderKind): void {
  closePicker(false);
  if (kind === "demo") {
    change((current) => addDemoProvider(current, crypto.randomUUID()));
    return;
  }
  adding.value = kind;
}

async function stopAdding(): Promise<void> {
  adding.value = "";
  await nextTick();
  addButton.value?.focus();
}

function saveProvider(
  value: Pick<ProviderSettings, "name" | "baseURL"> & {
    readonly apiKey?: string;
    readonly rememberKey?: boolean;
  },
): void {
  const kind = adding.value;
  if (kind === "") {
    return;
  }
  change((current) =>
    addProvider(current, { id: crypto.randomUUID(), kind, models: [], ...value }),
  );
  void stopAdding();
}

function pickActive(event: Event): void {
  const [provider = "", model = ""] = (event.target as HTMLSelectElement).value.split(SEPARATOR);
  change((current) => setActive(current, provider === "" ? undefined : { provider, model }));
}

function pickerKeys(event: KeyboardEvent): void {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
    return;
  }
  event.preventDefault();
  const all = [...(picker.value?.querySelectorAll<HTMLButtonElement>(".cc-template") ?? [])],
    at = all.indexOf(document.activeElement as HTMLButtonElement);
  if (event.key === "ArrowUp" && at <= 0) {
    search.value?.focus();
    return;
  }
  all[Math.min(all.length - 1, at + (event.key === "ArrowDown" ? 1 : -1))]?.focus();
}

function show(): void {
  shown.value = true;
  void nextTick(() => {
    if (dialog.value && !dialog.value.open) {
      dialog.value.showModal();
    }
  });
}

function close(): void {
  closePicker(false);
  adding.value = "";
  dialog.value?.close();
}

// The dialog is closed (by close(), Esc handled above, or the browser): tell the host.
function closed(): void {
  shown.value = false;
  emit("close");
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      show();
    } else if (dialog.value?.open) {
      close();
    }
  },
  { immediate: true },
);

// A click on the backdrop (the dialog itself, outside its content) closes it.
function backdrop(event: MouseEvent): void {
  if (event.target === dialog.value) {
    close();
  }
}

onBeforeUnmount(() => {
  globalThis.removeEventListener("pointerdown", outside, true);
});
</script>

<template>
  <dialog
    ref="dialog"
    class="cc-settings"
    :aria-label="COPY.models.title"
    @click="backdrop"
    @close="closed"
    @keydown.esc.stop
  >
    <div v-if="shown" class="cc-settings-inner">
      <header class="cc-settings-head">
        <h2>{{ COPY.models.title }}</h2>
        <button
          type="button"
          class="cc-icon-button"
          :aria-label="COPY.close"
          :data-tip="COPY.close"
          data-tip-align="end"
          @click="close"
        >
          <CanvasIcon name="close" />
        </button>
      </header>
      <p class="cc-settings-intro">{{ COPY.models.intro }} {{ COPY.models.stored }}</p>

      <section class="cc-settings-section">
        <h3>{{ COPY.models.activeHeading }}</h3>
        <select :value="active" :aria-label="COPY.models.activeHeading" @change="pickActive">
          <option value="">{{ COPY.models.noActiveModel }}</option>
          <optgroup
            v-for="provider in settings.providers.filter((each) => each.models.length > 0)"
            :key="provider.id"
            :label="provider.name"
          >
            <option
              v-for="model in provider.models as readonly ModelSettings[]"
              :key="model.id"
              :value="`${provider.id}${SEPARATOR}${model.id}`"
            >
              {{ model.name }}
            </option>
          </optgroup>
        </select>
        <p class="cc-hint">{{ COPY.models.activeHow }}</p>
      </section>

      <section class="cc-settings-section">
        <div class="cc-settings-heading">
          <h3>{{ COPY.models.providersHeading }}</h3>
          <button
            ref="addButton"
            type="button"
            class="cc-with-icon"
            :aria-expanded="picking"
            aria-haspopup="true"
            :disabled="adding !== ''"
            @click="picking ? closePicker(true) : openPicker()"
          >
            <CanvasIcon name="add" />{{ COPY.models.addProvider }}
          </button>
        </div>
        <div
          v-if="picking"
          ref="picker"
          class="cc-catalog cc-templates"
          @keydown="pickerKeys"
          @keydown.esc.prevent.stop="closePicker(true)"
        >
          <input
            ref="search"
            v-model="query"
            class="cc-catalog-search"
            type="search"
            autocomplete="off"
            :placeholder="COPY.models.searchProviders"
            :aria-label="COPY.models.searchProviders"
          />
          <div class="cc-catalog-list">
            <button
              v-for="kind in templates"
              :key="kind"
              type="button"
              class="cc-template"
              @click="choose(kind)"
            >
              <CanvasIcon :name="TEMPLATES[kind].local ? 'local' : 'cloud'" />
              <span>
                <strong>{{ TEMPLATES[kind].name }}</strong>
                <span>{{ COPY.models.templates[kind] }}</span>
              </span>
            </button>
            <p v-if="templates.length === 0" class="cc-muted">{{ COPY.models.noMatch }}</p>
          </div>
        </div>

        <ProviderForm
          v-if="adding !== ''"
          :kind="adding"
          class="cc-provider"
          @save="saveProvider"
          @cancel="stopAdding"
        />
        <p v-if="settings.providers.length === 0 && adding === ''" class="cc-muted">
          {{ COPY.models.noProviders }}
        </p>
        <ProviderCard
          v-for="provider in settings.providers"
          :key="provider.id"
          :provider="provider"
        />
      </section>
    </div>
  </dialog>
</template>
