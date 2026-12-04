<script setup lang="ts">
/* eslint-disable sort-vars, one-var, no-ternary, no-magic-numbers -- State is grouped by role; short choices between two wordings; the waits before a hint, and a tick a second. */
// What the model is doing while it works, on one line: what its stream shows
// (ai/live.ts), the time and the tokens so far, and a way to Stop. Under it,
// When the model sends nothing for a while, what that may mean. The model's
// Thinking is folded: it is AI text that nothing checks, so it opens only on a
// Click, marked as AI, and it goes when the ask ends. It sits next to what the
// Ask is about: no feed. Only the line is announced to a screen reader.
//
// Contract:
//   Props  live?      LiveState from askModel's onLive; none yet = show `fallback`
//          Fallback   the line before the model's first part
//          Demo       true when the Demo provider answers (its thinking is scripted)
//   Emits  stop       the person pressed Stop: abort the ask's AbortController
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import type { LiveState } from "../ai/live";
import { AI_COPY as COPY } from "./ai-copy";
import CanvasIcon from "./canvas-icon.vue";

const props = defineProps<{
    live?: LiveState | undefined;
    fallback: string;
    demo: boolean;
  }>(),
  emit = defineEmits<{ stop: [] }>(),
  T = COPY.live,
  // A call that sends nothing this long may be loading; this long, stuck.
  LOADING_MS = 10_000,
  QUIET_MS = 60_000,
  now = ref(Date.now()),
  timer = setInterval(() => {
    now.value = Date.now();
  }, 1000),
  open = ref(false),
  box = ref<HTMLElement>();

onBeforeUnmount(() => {
  clearInterval(timer);
});

const line = computed(() => {
    const { live } = props;
    if (live === undefined) {
      return props.fallback;
    }
    switch (live.activity) {
      case "waiting": {
        return T.waiting;
      }
      case "thinking": {
        // One verb an ask, the same while it runs.
        return T.thinking(T.verbs[live.started % T.verbs.length] ?? "Thinking");
      }
      default: {
        return T.answer;
      }
    }
  }),
  meta = computed(() =>
    props.live === undefined
      ? ""
      : T.meta(Math.max(0, now.value - props.live.started), props.live.tokens),
  ),
  hint = computed(() => {
    const { live } = props;
    if (live === undefined) {
      return "";
    }
    const quiet = now.value - live.last;
    if (quiet >= QUIET_MS) {
      return T.quiet(quiet);
    }
    return live.activity === "waiting" && quiet >= LOADING_MS ? T.loading : "";
  }),
  thoughts = computed(() => props.live?.thoughts ?? []),
  size = computed(() => thoughts.value.reduce((sum: number, one: string) => sum + one.length, 0));

// Open, the thinking follows its end, unless the person scrolled up to read.
watch(size, async () => {
  const element = box.value;
  if (!open.value || element === undefined) {
    return;
  }
  const atEnd = element.scrollHeight - element.scrollTop - element.clientHeight < 48;
  await nextTick();
  if (atEnd) {
    element.scrollTop = element.scrollHeight;
  }
});
watch(open, async (isOpen: boolean) => {
  await nextTick();
  if (isOpen && box.value !== undefined) {
    box.value.scrollTop = box.value.scrollHeight;
  }
});
</script>

<template>
  <div class="cc-live">
    <p class="cc-ask-status-line">
      <CanvasIcon name="spark" class="cc-ask-status-mark cc-live-mark" />
      <span class="cc-ask-status-text">
        <span role="status" aria-live="polite">{{ line }}</span>
        <span v-if="meta" class="cc-live-meta"> · {{ meta }}</span>
      </span>
      <button type="button" class="cc-quiet" @click="emit('stop')">{{ COPY.stop }}</button>
    </p>
    <p v-if="hint" class="cc-live-hint">{{ hint }}</p>
    <template v-if="thoughts.length > 0">
      <button type="button" class="cc-live-toggle" :aria-expanded="open" @click="open = !open">
        {{ open ? T.hideThinking : demo ? T.showScripted : T.showThinking }}
      </button>
      <div
        v-if="open"
        ref="box"
        class="cc-live-thinking"
        tabindex="0"
        :aria-label="demo ? T.showScripted : T.showThinking"
      >
        <p class="cc-live-note">{{ demo ? T.scriptedNote : T.thinkingNote }}</p>
        <p v-for="(thought, index) in thoughts" :key="index" class="cc-live-text">
          {{ thought.trim() }}
        </p>
      </div>
    </template>
  </div>
</template>

<style>
/* The live line. Scoped by class names only, so it renders in any host. */
.cc-live {
  font-size: 0.8125rem;
  color: var(--ds-ink-2);
}
.cc-live .cc-ask-status-line {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
}
.cc-live .cc-ask-status-mark {
  flex: none;
  width: 0.875rem;
  height: 0.875rem;
  color: var(--cp-ai);
}
.cc-live .cc-ask-status-text {
  flex: 1;
  min-width: 0;
}
.cc-live .cc-quiet {
  min-height: 1.5rem;
  padding: 0 0.5rem;
  border-color: transparent;
  font-size: 0.75rem;
  color: var(--ds-ink-3);
  background: none;
}
.cc-live .cc-quiet:hover {
  color: var(--ds-ink-1);
}
.cc-live .cc-live-meta {
  color: var(--ds-ink-3);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.cc-live .cc-live-hint {
  margin: 0.25rem 0 0 1.375rem;
  font-size: 0.75rem;
  color: var(--ds-ink-3);
}
.cc-live button.cc-live-toggle {
  display: block;
  min-height: 1.5rem;
  margin: 0.125rem 0 0 1.375rem;
  padding: 0;
  border: 0;
  font-size: 0.75rem;
  color: var(--cp-ai);
  background: none;
  cursor: pointer;
}
.cc-live button.cc-live-toggle:hover {
  text-decoration: underline;
}
/* AI text no guard checks: grey, small, framed by the AI's colour. */
.cc-live .cc-live-thinking {
  max-height: 12rem;
  margin: 0.25rem 0 0 1.375rem;
  padding: 0.375rem 0.625rem;
  overflow: auto;
  border-left: 2px solid oklch(from var(--cp-ai) l c h / 0.5);
  font-size: 0.75rem;
  line-height: 1.45;
  color: var(--ds-ink-3);
  background: oklch(from var(--cp-ai) l c h / 0.04);
}
.cc-live .cc-live-thinking > p {
  margin: 0 0 0.375rem;
}
.cc-live .cc-live-thinking > p:last-child {
  margin-bottom: 0;
}
.cc-live .cc-live-note {
  font-style: italic;
}
.cc-live .cc-live-text {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.cc-live .cc-live-mark {
  animation: cc-live-breathe 1.6s ease-in-out infinite;
}
@keyframes cc-live-breathe {
  50% {
    opacity: 0.4;
  }
}
@media (prefers-reduced-motion: reduce) {
  .cc-live .cc-live-mark {
    animation: none;
  }
}
</style>
