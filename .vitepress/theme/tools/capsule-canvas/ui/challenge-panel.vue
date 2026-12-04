<script setup lang="ts">
/* eslint-disable one-var, sort-vars -- State is grouped by role. */
// The capsule page's rail: challenge this capsule. The answer is AI text,
// Marked as AI, in memory only. It is never stored and never written to the board.
import { inject, watch } from "vue";
import { AI_COPY as COPY } from "./ai-copy";
import LiveStatus from "./live-status.vue";
import { BOARD_KEY } from "./keys";
import { useChallenge } from "./use-challenge";

const props = defineProps<{ capsuleId: string }>(),
  context = inject(BOARD_KEY),
  { state, answer, mark, demo, problem, live, run, stop, reset } = useChallenge(
    () => context!.board.value,
    () => props.capsuleId,
  );

watch(() => props.capsuleId, reset);
</script>

<template>
  <section class="cc-challenge">
    <button type="button" class="cc-button cc-primary" :disabled="state === 'running'" @click="run">
      {{ COPY.challenge.button }}
    </button>
    <p class="cc-challenge-note-line">{{ COPY.challenge.note }}</p>
    <LiveStatus
      v-if="state === 'running'"
      :live="live"
      :fallback="COPY.challenge.waiting"
      :demo="demo"
      @stop="stop"
    />
    <div v-else-if="state === 'no-model'" class="cc-challenge-note" role="status">
      <p>{{ COPY.challenge.noModel }}</p>
      <button type="button" class="cc-button" @click="context!.openModels()">
        {{ COPY.models.open }}
      </button>
    </div>
    <p v-else-if="state === 'failed'" class="cc-problem" role="alert">
      {{ COPY.challenge.failed }} {{ problem }}
    </p>
    <div v-else-if="state === 'done'" class="cc-challenge-answer" role="status">
      <p class="cc-challenge-mark">{{ mark }}</p>
      <p v-if="answer" class="cc-challenge-text">{{ answer }}</p>
      <p v-else>{{ COPY.challenge.silence }}</p>
    </div>
  </section>
</template>

<style>
.cc-challenge {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.cc-challenge-note-line {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--vp-c-text-2);
}
.cc-challenge-mark {
  margin: 0 0 0.25rem;
  font-size: 0.75rem;
  color: var(--cp-ai);
}
.cc-challenge-answer {
  padding-left: 0.75rem;
  border-left: 2px solid var(--cp-ai);
}
.cc-challenge-text {
  margin: 0;
  white-space: pre-line;
}
</style>
