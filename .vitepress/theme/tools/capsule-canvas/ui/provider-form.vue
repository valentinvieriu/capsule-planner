<script setup lang="ts">
/* eslint-disable func-style, sort-vars, one-var, no-ternary -- Handlers are hoisted function declarations; state is grouped by role. */
// The form to add a provider from a template, or to edit one: its name, base
// URL, and, for a hosted provider, the user's own key. Esc cancels only this
// Form, not the settings around it.
import { computed, onMounted, ref } from "vue";
import {
  isLocalURL,
  normalizeBaseURL,
  type ProviderKind,
  type ProviderSettings,
  TEMPLATES,
} from "../ai/settings";
import { AI_COPY as COPY } from "./ai-copy";

const props = defineProps<{
  kind: ProviderKind;
  // Editing this provider; adding a new one without it.
  provider?: ProviderSettings;
}>();

const emit = defineEmits<{
  save: [
    value: Pick<ProviderSettings, "name" | "baseURL"> & {
      readonly apiKey?: string;
      readonly rememberKey?: boolean;
    },
  ];
  cancel: [];
}>();

const template = TEMPLATES[props.kind],
  first = ref<HTMLInputElement>(),
  name = ref(props.provider?.name ?? template.name),
  baseURL = ref(props.provider?.baseURL ?? template.baseURL),
  apiKey = ref(props.provider?.apiKey ?? ""),
  remember = ref(props.provider?.rememberKey ?? false),
  tried = ref(false),
  url = computed(() => normalizeBaseURL(baseURL.value)),
  urlError = computed(() => (url.value === "" ? COPY.models.invalidURL : "")),
  keyError = computed(() =>
    template.key === "required" && apiKey.value.trim() === "" ? COPY.models.keyRequired : "",
  ),
  // A local template pointed somewhere else: say that the record leaves the machine.
  leaves = computed(() => template.local && url.value !== "" && !isLocalURL(url.value)),
  hint = computed(() => {
    if (template.local) {
      return COPY.models.baseURLHint.local;
    }
    return props.kind === "custom"
      ? COPY.models.baseURLHint.custom
      : COPY.models.baseURLHint.hosted;
  });

function submit(): void {
  tried.value = true;
  if (urlError.value !== "" || keyError.value !== "") {
    return;
  }
  const key = apiKey.value.trim();
  emit("save", {
    name: name.value.trim() || template.name,
    baseURL: url.value,
    ...(template.key === "none" ? {} : { apiKey: key, rememberKey: remember.value && key !== "" }),
  });
}

onMounted(() => first.value?.focus());
</script>

<template>
  <form
    class="cc-settings-form"
    @submit.prevent="submit"
    @keydown.esc.prevent.stop="emit('cancel')"
  >
    <h3>
      {{ provider ? COPY.models.editTitle(provider.name) : COPY.models.addTitle(template.name) }}
    </h3>
    <label class="cc-stack">
      <span>{{ COPY.models.displayName }}</span>
      <input ref="first" v-model="name" type="text" autocomplete="off" />
    </label>
    <p v-if="kind === 'demo'" class="cc-hint">{{ COPY.models.templates.demo }}</p>
    <label v-else class="cc-stack">
      <span>{{ COPY.models.baseURL }}</span>
      <input
        v-model="baseURL"
        type="url"
        autocomplete="off"
        spellcheck="false"
        :aria-invalid="tried && urlError !== ''"
      />
      <small v-if="tried && urlError" class="cc-settings-error">{{ urlError }}</small>
      <small v-else-if="leaves" class="cc-settings-warning">{{ COPY.models.notLocal }}</small>
      <small v-else class="cc-hint">{{ hint }}</small>
    </label>
    <template v-if="template.key !== 'none'">
      <label class="cc-stack">
        <span>{{
          template.key === "required" ? COPY.models.apiKey : COPY.models.apiKeyOptional
        }}</span>
        <input
          v-model="apiKey"
          type="password"
          autocomplete="off"
          spellcheck="false"
          :aria-invalid="tried && keyError !== ''"
        />
        <small v-if="tried && keyError" class="cc-settings-error">{{ keyError }}</small>
        <small v-else class="cc-hint">{{ COPY.models.apiKeyHint }}</small>
      </label>
      <label class="cc-settings-check">
        <input v-model="remember" type="checkbox" />
        <span>
          <strong>{{ COPY.models.rememberKey }}</strong>
          <small class="cc-hint">{{ COPY.models.rememberHow }}</small>
        </span>
      </label>
    </template>
    <div class="cc-settings-buttons">
      <button type="button" @click="emit('cancel')">{{ COPY.models.cancel }}</button>
      <button type="submit" class="cc-primary">
        {{ provider ? COPY.models.save : COPY.models.add }}
      </button>
    </div>
  </form>
</template>
