<script setup lang="ts">
/* eslint-disable func-style, sort-vars, one-var, no-ternary, no-magic-numbers -- Handlers are hoisted function declarations; state is grouped by role; a token limit is above 0. */
// The form to add a model by its ID, or to edit one: the name the tools show,
// The ID sent to the provider, the output limit, and reasoning effort. A limit
// That is not a whole number is an error, not a silent blank. Esc cancels only
// This form.
//
// For a local Ollama, what the server knows is shown read only, not asked
// For: its size, what it can do, and the context it runs with (Ollama's own
// Setting decides that, and the app cannot change it). The wire ID and
// Output limit are hidden there, since Ollama needs neither, and reasoning
// Effort shows only for a model that thinks.
import { computed, onMounted, ref, shallowRef } from "vue";
import { CONTEXT_NEEDED, type ModelInfo, modelInfo } from "../ai/providers";
import {
  type ModelSettings,
  type ProviderSettings,
  REASONING_LEVELS,
  type ReasoningLevel,
} from "../ai/settings";
import { AI_COPY as COPY } from "./ai-copy";

const props = defineProps<{
  provider: ProviderSettings;
  // Editing this model; adding one by its ID without it.
  model?: ModelSettings;
  // The IDs already added to this provider.
  taken: readonly string[];
}>();

const emit = defineEmits<{ save: [model: ModelSettings]; cancel: [] }>();

const first = ref<HTMLInputElement>(),
  id = ref(props.model?.id ?? ""),
  name = ref(props.model?.name ?? ""),
  wire = ref(props.model?.wire ?? ""),
  outputTokens = ref(String(props.model?.outputTokens ?? "")),
  reasoning = ref<ReasoningLevel | "">(props.model?.reasoning ?? ""),
  tried = ref(false),
  ollama = props.provider.kind === "ollama",
  // What Ollama says about the model being edited, read when the form opens.
  info = shallowRef<ModelInfo>(),
  reading = ref(ollama && props.model !== undefined),
  thinks = computed(
    () =>
      !ollama ||
      props.model?.reasoning !== undefined ||
      info.value?.capabilities === undefined ||
      info.value.capabilities.includes("thinking"),
  ),
  noTools = computed(
    () => info.value?.capabilities !== undefined && !info.value.capabilities.includes("tools"),
  ),
  tooSmall = computed(
    () => info.value?.loadedContext !== undefined && info.value.loadedContext < CONTEXT_NEEDED,
  ),
  // "" is no limit; anything else must be a whole number above 0.
  whole = (value: string): number | undefined | false => {
    const trimmed = value.trim();
    if (trimmed === "") {
      return undefined;
    }
    return /^\d+$/u.test(trimmed) && Number(trimmed) > 0 ? Number(trimmed) : false;
  },
  idError = computed(() => {
    if (props.model) {
      return "";
    }
    if (id.value.trim() === "") {
      return COPY.models.modelIdHint;
    }
    return props.taken.includes(id.value.trim()) ? COPY.models.modelExists : "";
  }),
  outputError = computed(() => whole(outputTokens.value) === false);

function submit(): void {
  tried.value = true;
  const output = whole(outputTokens.value);
  if (idError.value !== "" || output === false) {
    return;
  }
  const modelId = props.model?.id ?? id.value.trim(),
    wireId = wire.value.trim();
  emit("save", {
    id: modelId,
    name: name.value.trim() || modelId,
    ...(wireId === "" || wireId === modelId ? {} : { wire: wireId }),
    ...(output === undefined ? {} : { outputTokens: output }),
    ...(reasoning.value === "" ? {} : { reasoning: reasoning.value }),
  });
}

onMounted(async () => {
  first.value?.focus();
  if (!ollama || !props.model) {
    return;
  }
  info.value = await modelInfo(props.provider, props.model.id).catch(() => {});
  reading.value = false;
});
</script>

<template>
  <form
    class="cc-settings-form"
    @submit.prevent="submit"
    @keydown.esc.prevent.stop="emit('cancel')"
  >
    <h3>{{ model ? COPY.models.editModel : COPY.models.addModel }}</h3>
    <label v-if="!model" class="cc-stack">
      <span>{{ COPY.models.modelId }}</span>
      <input
        ref="first"
        v-model="id"
        type="text"
        autocomplete="off"
        spellcheck="false"
        :aria-invalid="tried && idError !== ''"
      />
      <small :class="tried && idError ? 'cc-settings-error' : 'cc-hint'">{{
        (tried && idError) || COPY.models.modelIdHint
      }}</small>
    </label>
    <label class="cc-stack">
      <span>{{ COPY.models.displayName }}</span>
      <input
        :ref="model ? 'first' : undefined"
        v-model="name"
        type="text"
        autocomplete="off"
        :placeholder="model?.id ?? id"
      />
    </label>
    <section v-if="ollama && model" class="cc-model-facts" :aria-busy="reading">
      <h4>{{ COPY.models.factsHeading }}</h4>
      <p v-if="reading" class="cc-hint">{{ COPY.models.factsReading }}</p>
      <p v-else-if="!info" class="cc-hint">{{ COPY.models.factsNone }}</p>
      <dl v-else>
        <template v-if="info.parameters || info.quantization">
          <dt>{{ COPY.models.factSize }}</dt>
          <dd>{{ COPY.models.size(info.parameters, info.quantization) }}</dd>
        </template>
        <template v-if="info.capabilities">
          <dt>{{ COPY.models.factCan }}</dt>
          <dd>
            {{ COPY.models.can(info.capabilities) }}
            <small v-if="noTools" class="cc-settings-warning">{{ COPY.models.noTools }}</small>
          </dd>
        </template>
        <dt>{{ COPY.models.factContext }}</dt>
        <dd>
          {{ COPY.models.context(info.loadedContext, info.trainedContext) }}
          <small v-if="tooSmall" class="cc-settings-warning">{{
            COPY.models.contextTooSmall(CONTEXT_NEEDED)
          }}</small>
          <small v-else class="cc-hint">{{ COPY.models.contextWhere(CONTEXT_NEEDED) }}</small>
        </dd>
      </dl>
    </section>
    <template v-if="!ollama">
      <label class="cc-stack">
        <span>{{ COPY.models.wire }}</span>
        <input v-model="wire" type="text" autocomplete="off" spellcheck="false" />
        <small class="cc-hint">{{ COPY.models.wireHint }}</small>
      </label>
      <label class="cc-stack">
        <span>{{ COPY.models.outputTokens }}</span>
        <input
          v-model="outputTokens"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          :aria-invalid="tried && outputError"
        />
        <small v-if="tried && outputError" class="cc-settings-error">{{
          COPY.models.notANumber
        }}</small>
        <small v-else class="cc-hint">{{ COPY.models.outputHint }}</small>
      </label>
    </template>
    <label v-if="thinks" class="cc-stack">
      <span>{{ COPY.models.reasoning }}</span>
      <select v-model="reasoning">
        <option value="">{{ COPY.models.reasoningDefault }}</option>
        <option v-for="level in REASONING_LEVELS" :key="level" :value="level">
          {{ COPY.models.reasoningLevels[level] }}
        </option>
      </select>
      <small class="cc-hint">{{ COPY.models.reasoningHint }}</small>
    </label>
    <div class="cc-settings-buttons">
      <button type="button" @click="emit('cancel')">{{ COPY.models.cancel }}</button>
      <button type="submit" class="cc-primary">
        {{ model ? COPY.models.save : COPY.models.addModel }}
      </button>
    </div>
  </form>
</template>
