<script setup lang="ts">
/* eslint-disable func-style, sort-vars, one-var, no-ternary, max-statements, max-lines, init-declarations -- Handlers are hoisted function declarations; state is grouped by role; one card holds the provider and its models. */
// One provider in the settings: its name and base URL, whether the browser
// Reaches it (checked when the card opens and after every edit), and its
// Models. A model can be picked from the provider's list or added by its ID,
// Edited, tested with a short prompt, and chosen as the model to ask.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import {
  type CatalogModel,
  type Failure,
  listModels,
  type Result,
  type TestReply,
  testModel,
} from "../ai/providers";
import {
  addModel,
  type ModelSettings,
  needsKey,
  type ProviderSettings,
  removeModel,
  removeProvider,
  setActive,
  TEMPLATES,
  updateModel,
  updateProvider,
} from "../ai/settings";
import CanvasIcon from "./canvas-icon.vue";
import ConnectionHelp from "./connection-help.vue";
import { AI_COPY as COPY } from "./ai-copy";
import ModelCatalog from "./model-catalog.vue";
import ModelForm from "./model-form.vue";
import ProviderForm from "./provider-form.vue";
import { useModelSettings } from "./use-model-settings";

const props = defineProps<{ provider: ProviderSettings }>();

interface Test {
  readonly running: boolean;
  readonly result?: Result<TestReply>;
  readonly controller?: AbortController;
}

const { settings, change } = useModelSettings(),
  template = computed(() => TEMPLATES[props.provider.kind]),
  keyMissing = computed(() => needsKey(props.provider)),
  // The connection: the provider's model list, or why it could not be read.
  checking = ref(false),
  catalog = shallowRef<readonly CatalogModel[]>(),
  failure = shallowRef<Failure>(),
  // What is open in the card: at most one form or list at a time.
  editing = ref<"" | "provider" | "remove" | "catalog" | "add" | `model:${string}`>(""),
  tests = ref<Record<string, Test>>({}),
  ids = computed(() => props.provider.models.map((model: ModelSettings) => model.id)),
  isActive = (model: ModelSettings): boolean =>
    settings.value.active?.provider === props.provider.id &&
    settings.value.active.model === model.id;
let opener: HTMLElement | undefined, checks: AbortController | undefined;

async function check(): Promise<void> {
  checks?.abort();
  if (keyMissing.value) {
    catalog.value = undefined;
    failure.value = undefined;
    checking.value = false;
    return;
  }
  const controller = new AbortController();
  checks = controller;
  checking.value = true;
  const listed = await listModels(props.provider, { signal: controller.signal });
  if (controller.signal.aborted) {
    return;
  }
  checking.value = false;
  catalog.value = listed.ok ? listed.value : undefined;
  failure.value = listed.ok ? undefined : listed.failure;
}

// Opens a form or the list, and keeps the button that opened it, so the
// Focus goes back there when it closes.
function open(what: typeof editing.value): void {
  opener = document.activeElement as HTMLElement | undefined;
  editing.value = what;
}

async function close(): Promise<void> {
  editing.value = "";
  await nextTick();
  opener?.focus();
}

function saveProvider(
  value: Pick<ProviderSettings, "name" | "baseURL"> & {
    readonly apiKey?: string;
    readonly rememberKey?: boolean;
  },
): void {
  change((current) => updateProvider(current, props.provider.id, value));
  void close();
}

function remove(): void {
  change((current) => removeProvider(current, props.provider.id));
}

function pick(model: CatalogModel): void {
  void close();
  change((current) =>
    addModel(current, props.provider.id, { id: model.id, name: model.name ?? model.id }),
  );
}

function saveModel(model: ModelSettings): void {
  change((current) =>
    ids.value.includes(model.id)
      ? updateModel(current, props.provider.id, model)
      : addModel(current, props.provider.id, model),
  );
  void close();
}

async function test(model: ModelSettings): Promise<void> {
  const running = tests.value[model.id];
  if (running?.running) {
    running.controller?.abort();
    return;
  }
  const controller = new AbortController();
  tests.value = { ...tests.value, [model.id]: { running: true, controller } };
  const result = await testModel(props.provider, model, { signal: controller.signal });
  tests.value = { ...tests.value, [model.id]: { running: false, result } };
}

// The last test of a model: its answer, or why it failed.
function answer(id: string): string {
  const result = tests.value[id]?.result;
  if (!result?.ok) {
    return "";
  }
  return result.value.reply === ""
    ? COPY.models.answeredEmpty(result.value.ms)
    : COPY.models.answered(result.value.ms, result.value.reply);
}

function testFailure(id: string): Failure | undefined {
  const result = tests.value[id]?.result;
  return result && !result.ok ? result.failure : undefined;
}

// A new base URL or key is a new connection: check it again.
watch(
  () => [props.provider.baseURL, props.provider.apiKey] as const,
  () => void check(),
);

onMounted(() => {
  void check();
});

onBeforeUnmount(() => {
  checks?.abort();
  for (const each of Object.values(tests.value)) {
    each.controller?.abort();
  }
});
</script>

<template>
  <section class="cc-provider" :aria-label="provider.name">
    <ProviderForm
      v-if="editing === 'provider'"
      :kind="provider.kind"
      :provider="provider"
      @save="saveProvider"
      @cancel="close"
    />
    <header v-else class="cc-provider-head">
      <CanvasIcon :name="template.local ? 'local' : 'cloud'" />
      <div class="cc-provider-name">
        <strong>{{ provider.name }}</strong>
        <span>{{ provider.kind === "demo" ? COPY.models.demoLocation : provider.baseURL }}</span>
      </div>
      <button
        type="button"
        class="cc-icon-button"
        :disabled="checking || keyMissing"
        :aria-label="COPY.models.check"
        :data-tip="COPY.models.check"
        @click="check"
      >
        <CanvasIcon name="refresh" />
      </button>
      <button
        type="button"
        class="cc-icon-button"
        :aria-label="COPY.models.edit(provider.name)"
        :data-tip="COPY.models.edit(provider.name)"
        @click="open('provider')"
      >
        <CanvasIcon name="edit" />
      </button>
      <button
        type="button"
        class="cc-icon-button"
        :aria-label="COPY.models.remove(provider.name)"
        :data-tip="COPY.models.remove(provider.name)"
        data-tip-align="end"
        @click="open('remove')"
      >
        <CanvasIcon name="remove" />
      </button>
      <span
        v-if="checking"
        class="cc-provider-status"
        data-state="checking"
        role="status"
        :data-tip="COPY.models.checking"
        data-tip-align="end"
      >
        <CanvasIcon name="refresh" /><span class="cc-sr">{{ COPY.models.checking }}</span>
      </span>
      <span
        v-else-if="catalog"
        class="cc-provider-status"
        data-state="connected"
        role="status"
        :data-tip="
          provider.kind === 'demo'
            ? COPY.models.demoLocation
            : COPY.models.connected(catalog.length)
        "
        data-tip-align="end"
      >
        <CanvasIcon name="connected" /><span class="cc-sr">{{
          provider.kind === "demo"
            ? COPY.models.demoLocation
            : COPY.models.connected(catalog.length)
        }}</span>
      </span>
      <span
        v-else
        class="cc-provider-status"
        data-state="problem"
        role="status"
        :data-tip="COPY.models.notConnected"
        data-tip-align="end"
      >
        <CanvasIcon name="problem" /><span class="cc-sr">{{ COPY.models.notConnected }}</span>
      </span>
    </header>

    <div v-if="editing === 'remove'" class="cc-settings-confirm" @keydown.esc.prevent.stop="close">
      <p>{{ COPY.models.confirmRemove(provider.name) }}</p>
      <button type="button" @click="close">{{ COPY.models.cancel }}</button>
      <!-- eslint-disable-next-line vue/no-restricted-syntax -- autofocus puts Remove under the finger that asked for it. -->
      <button type="button" class="cc-danger" autofocus @click="remove">
        {{ COPY.models.removeConfirm }}
      </button>
    </div>

    <p v-if="keyMissing" class="cc-settings-problem" role="alert">{{ COPY.models.keyMissing }}</p>
    <ConnectionHelp v-if="failure && !checking" :failure="failure" :kind="provider.kind" />

    <div class="cc-provider-models">
      <div class="cc-provider-models-head">
        <span>{{ COPY.models.modelsHeading(provider.models.length) }}</span>
        <button
          type="button"
          class="cc-icon-button"
          :aria-pressed="editing === 'catalog'"
          :aria-label="COPY.models.browse"
          :data-tip="editing === 'catalog' ? undefined : COPY.models.browse"
          data-tip-align="end"
          @click="editing === 'catalog' ? close() : open('catalog')"
        >
          <CanvasIcon name="search" />
        </button>

        <button
          v-if="provider.kind !== 'demo'"
          type="button"
          class="cc-icon-button"
          :aria-label="COPY.models.addById"
          :data-tip="COPY.models.addById"
          data-tip-align="end"
          @click="open('add')"
        >
          <CanvasIcon name="add" />
        </button>
      </div>

      <ModelCatalog
        v-if="editing === 'catalog'"
        :models="catalog"
        :failure="failure"
        :loading="checking"
        :added="ids"
        :kind="provider.kind"
        @pick="pick"
        @refresh="check"
        @close="close"
      />

      <ModelForm
        v-if="editing === 'add'"
        :provider="provider"
        :taken="ids"
        @save="saveModel"
        @cancel="close"
      />
      <p v-if="provider.models.length === 0 && editing !== 'add'" class="cc-muted">
        {{ COPY.models.noModels }}
      </p>

      <template v-for="model in provider.models" :key="model.id">
        <ModelForm
          v-if="editing === `model:${model.id}`"
          :provider="provider"
          :model="model"
          :taken="ids"
          @save="saveModel"
          @cancel="close"
        />
        <div v-else class="cc-model" :class="{ 'is-active': isActive(model) }">
          <div class="cc-model-row">
            <label class="cc-model-pick" :data-tip="COPY.models.useModel(model.name)">
              <input
                type="radio"
                name="active-model"
                :checked="isActive(model)"
                :aria-label="COPY.models.useModel(model.name)"
                @change="
                  change((current) =>
                    setActive(current, { provider: provider.id, model: model.id }),
                  )
                "
              />
            </label>
            <div class="cc-model-name">
              <strong>{{ model.name }}</strong>
              <span v-if="model.name !== model.id || model.wire">{{ model.wire ?? model.id }}</span>
            </div>
            <span v-if="isActive(model)" class="cc-pill" data-role="record">{{
              COPY.models.activeMark
            }}</span>
            <button
              type="button"
              class="cc-icon-button"
              :disabled="keyMissing"
              :aria-label="
                tests[model.id]?.running ? COPY.models.stop : COPY.models.test(model.name)
              "
              :data-tip="tests[model.id]?.running ? COPY.models.stop : COPY.models.test(model.name)"
              @click="test(model)"
            >
              <CanvasIcon :name="tests[model.id]?.running ? 'stop' : 'play'" />
            </button>
            <button
              v-if="provider.kind !== 'demo'"
              type="button"
              class="cc-icon-button"
              :aria-label="COPY.models.edit(model.name)"
              :data-tip="COPY.models.edit(model.name)"
              @click="open(`model:${model.id}`)"
            >
              <CanvasIcon name="edit" />
            </button>
            <button
              type="button"
              class="cc-icon-button"
              :aria-label="COPY.models.remove(model.name)"
              :data-tip="COPY.models.remove(model.name)"
              data-tip-align="end"
              @click="change((current) => removeModel(current, provider.id, model.id))"
            >
              <CanvasIcon name="remove" />
            </button>
          </div>
          <p v-if="tests[model.id]?.running" class="cc-model-test" role="status">
            {{ COPY.models.testing }}
          </p>
          <p v-else-if="answer(model.id)" class="cc-model-test" data-state="ok" role="status">
            <CanvasIcon name="connected" />{{ answer(model.id) }}
          </p>
          <ConnectionHelp
            v-else-if="testFailure(model.id)"
            :failure="testFailure(model.id)!"
            :kind="provider.kind"
          />
        </div>
      </template>
    </div>
  </section>
</template>
