<script setup lang="ts">
/* eslint-disable one-var, sort-vars, no-ternary -- State is grouped by role; short choices between two wordings. */
// The outfit builder's one ask: suggest pieces for a request. The suggestion is
// AI text, marked as AI, in memory only. "Use these pieces" hands the slots to
// The builder's unsaved form; nothing is written to the board, and the person
// Still saves the outfit.
import { computed, inject } from "vue";
import type { OutfitSlot } from "../core/model";
import { ROLE_LABELS } from "../core/taxonomy";
import { AI_COPY as COPY } from "./ai-copy";
import { BOARD_KEY } from "./keys";
import LiveStatus from "./live-status.vue";
import PieceThumb from "./piece-thumb.vue";
import { useOutfitDraft } from "./use-outfit-draft";

const props = defineProps<{ capsuleId?: string }>(),
  emit = defineEmits<{ use: [slots: OutfitSlot[]] }>(),
  context = inject(BOARD_KEY),
  { state, request, suggestion, mark, demo, problem, live, run, stop, discard } = useOutfitDraft(
    () => context!.board.value,
    () => props.capsuleId,
  ),
  nameOf = (id: string): string => context!.board.value.pieces[id]?.name ?? id,
  rows = computed(() =>
    (suggestion.value?.slots ?? []).flatMap((slot) => {
      const piece = context!.board.value.pieces[slot.pieceId];
      return piece ? [{ slot, piece }] : [];
    }),
  );

function use(): void {
  if (suggestion.value && suggestion.value.slots.length > 0) {
    emit("use", [...suggestion.value.slots]);
    discard();
  }
}
</script>

<template>
  <section class="cc-suggest" :aria-label="COPY.draft.title">
    <label class="cc-suggest-label">
      <span>{{ COPY.draft.label }}</span>
      <input
        v-model="request"
        type="text"
        class="cc-suggest-input"
        :placeholder="COPY.draft.placeholder"
        :disabled="state === 'running'"
        @keydown.enter.prevent="run"
      />
    </label>
    <button type="button" class="cc-button cc-primary" :disabled="state === 'running'" @click="run">
      {{ suggestion ? COPY.draft.again : COPY.draft.button }}
    </button>
    <p class="cc-suggest-note">{{ COPY.draft.note }}</p>
    <LiveStatus
      v-if="state === 'running'"
      :live="live"
      :fallback="COPY.draft.waiting"
      :demo="demo"
      @stop="stop"
    />
    <div v-else-if="state === 'no-model'" class="cc-suggest-note-box" role="status">
      <p>{{ COPY.draft.noModel }}</p>
      <button type="button" class="cc-button" @click="context!.openModels()">
        {{ COPY.models.open }}
      </button>
    </div>
    <p v-else-if="state === 'empty'" role="status">{{ COPY.draft.empty }}</p>
    <p v-else-if="state === 'failed'" class="cc-problem" role="alert">
      {{ COPY.draft.failed }} {{ problem }}
    </p>
    <div v-else-if="state === 'done' && suggestion" class="cc-suggest-answer" role="status">
      <p class="cc-suggest-mark">{{ mark }}</p>
      <p v-if="rows.length === 0">{{ COPY.draft.nothing }}</p>
      <ul v-else class="cc-suggest-pieces">
        <li v-for="row in rows" :key="row.piece.id">
          <PieceThumb :piece="row.piece" size="s" :label="true" />
          <span class="cc-suggest-role">{{ ROLE_LABELS[row.slot.role] }}</span>
        </li>
      </ul>
      <p v-if="suggestion.missing.length > 0" class="cc-suggest-gap">
        {{ COPY.draft.missing(suggestion.missing) }}
      </p>
      <p v-if="suggestion.dropped.length > 0" class="cc-suggest-gap">
        {{ COPY.draft.dropped(suggestion.dropped.map(nameOf)) }}
      </p>
      <p v-if="suggestion.unknownKeys.length > 0" class="cc-suggest-gap">
        {{ COPY.draft.unknown(suggestion.unknownKeys) }}
      </p>
      <div class="cc-suggest-actions">
        <button v-if="rows.length > 0" type="button" class="cc-button cc-primary" @click="use">
          {{ COPY.draft.use }}
        </button>
        <button type="button" class="cc-button" @click="discard">{{ COPY.draft.discard }}</button>
      </div>
    </div>
  </section>
</template>

<style>
.cc-suggest {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.cc-suggest-label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.875rem;
}
.cc-suggest-input {
  padding: 0.4rem 0.6rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: inherit;
  font: inherit;
}
.cc-suggest-note {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--vp-c-text-2);
}
.cc-suggest-answer {
  padding-left: 0.75rem;
  border-left: 2px solid var(--cp-ai);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.cc-suggest-mark {
  margin: 0;
  font-size: 0.75rem;
  color: var(--cp-ai);
}
.cc-suggest-pieces {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.cc-suggest-pieces li {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}
.cc-suggest-role {
  font-size: 0.75rem;
  color: var(--vp-c-text-2);
}
.cc-suggest-gap {
  margin: 0;
  font-size: 0.8125rem;
}
.cc-suggest-actions {
  display: flex;
  gap: 0.5rem;
}
</style>
