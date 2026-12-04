<script setup lang="ts">
/* eslint-disable no-ternary, sort-vars, one-var -- Short choices in the template; state is grouped by role. */
// Why a call to a provider failed, and what to do about it. When the browser
// Gets no answer from Ollama, the usual cause is that Ollama refuses requests
// From this page's origin: the help shows the command that allows it, with
// This page's own origin filled in.
import { computed, ref } from "vue";
import type { Failure } from "../ai/providers";
import type { ProviderKind } from "../ai/settings";
import CanvasIcon from "./canvas-icon.vue";
import { copyText } from "./clipboard";
import { AI_COPY as COPY } from "./ai-copy";

const props = defineProps<{
  failure: Failure;
  kind: ProviderKind;
}>();

// The settings are a modal dialog, over the board's toast, so the copy button
// Answers itself: its icon turns into a tick for a moment.
const copied = ref(""),
  SHOWN = 2000,
  copy = (text: string): void => {
    void copyText(text, (message: string) => {
      copied.value = message === COPY.copied ? text : "";
      setTimeout(() => {
        copied.value = "";
      }, SHOWN);
    });
  },
  { origin } = globalThis.location,
  serve = `OLLAMA_ORIGINS="${origin}" ollama serve`,
  app = `launchctl setenv OLLAMA_ORIGINS "${origin}"`,
  detail = computed(() => {
    const { status, detail: said } = props.failure;
    if (props.failure.kind !== "status" && props.failure.kind !== "key") {
      return "";
    }
    return status === undefined ? said : `${status}: ${said}`;
  });
</script>

<template>
  <div class="cc-settings-problem" role="alert">
    <p>
      {{ COPY.models.failure[failure.kind] }}
    </p>
    <p v-if="detail" class="cc-settings-detail">{{ detail }}</p>
    <template v-if="failure.kind === 'unreachable' && kind === 'ollama'">
      <p>{{ COPY.models.ollamaOrigins }}</p>
      <div class="cc-settings-command">
        <code>{{ serve }}</code>
        <button
          type="button"
          class="cc-icon-button"
          :aria-label="COPY.models.copyCommand"
          :data-tip="COPY.models.copyCommand"
          data-tip-align="end"
          @click="copy(serve)"
        >
          <CanvasIcon :name="copied === serve ? 'saved' : 'copy'" />
        </button>
      </div>
      <p>{{ COPY.models.ollamaApp }}</p>
      <div class="cc-settings-command">
        <code>{{ app }}</code>
        <button
          type="button"
          class="cc-icon-button"
          :aria-label="COPY.models.copyCommand"
          :data-tip="COPY.models.copyCommand"
          data-tip-align="end"
          @click="copy(app)"
        >
          <CanvasIcon :name="copied === app ? 'saved' : 'copy'" />
        </button>
      </div>
    </template>
    <p v-else-if="failure.kind === 'unreachable' && kind === 'lmstudio'">
      {{ COPY.models.lmstudioCors }}
    </p>
  </div>
</template>
