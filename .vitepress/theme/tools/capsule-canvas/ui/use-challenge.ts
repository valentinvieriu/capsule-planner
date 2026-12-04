/* eslint-disable max-statements, no-magic-numbers, prefer-destructuring, unicorn/prefer-export-from, func-style, sort-vars, one-var, no-ternary -- Handlers are hoisted function declarations; state is grouped by role. */
// "Challenge the capsule": one ask to the chosen model about one capsule. The
// Answer is AI text. It lives in memory only: never stored, never written to the
// Board, and gone when the page closes. The AI code loads on the first ask.
import { ref } from "vue";
import type { LiveState } from "../ai/live";
import { capsuleText } from "../core/catalogue";
import type { Board } from "../core/model";
import { AI_COPY } from "./ai-copy";

export type ChallengeState = "idle" | "running" | "done" | "no-model" | "failed";

export const CHALLENGE_SYSTEM = [
  "You question a capsule wardrobe. Ask up to three questions about it.",
  "Look for gaps, colour balance, pieces in no outfit, and overlaps.",
  "Ask questions only. Give no shopping advice and never invent a piece: speak only of pieces the capsule lists.",
  "Number the questions, one per line.",
].join(" ");

export const useChallenge = (getBoard: () => Board, getCapsuleId: () => string) => {
  const state = ref<ChallengeState>("idle"),
    answer = ref(""),
    mark = ref(""),
    demo = ref(false),
    problem = ref(""),
    live = ref<LiveState>();
  let controller: AbortController | undefined;

  function stop(): void {
    controller?.abort();
  }

  async function run(): Promise<void> {
    if (state.value === "running") {
      return;
    }
    const mine = new AbortController();
    controller = mine;
    state.value = "running";
    answer.value = "";
    problem.value = "";
    live.value = undefined;
    try {
      const { askModel, activeModel, isDemoActive } = await import("../ai/ask"),
        chosen = activeModel();
      demo.value = isDemoActive();
      mark.value = demo.value ? AI_COPY.demoMark : AI_COPY.mark(chosen?.model.name ?? "model");
      answer.value = await askModel(
        {
          system: CHALLENGE_SYSTEM,
          prompt: capsuleText(getBoard(), getCapsuleId()),
          signal: mine.signal,
          scriptKey: "challenge-capsule",
        },
        (next: LiveState) => {
          live.value = next;
        },
      );
      state.value = "done";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        state.value = "idle";
      } else if (error instanceof Error && error.name === "AskError" && "kind" in error) {
        const { kind } = error as Error & { kind: string };
        state.value = kind === "no-model" || kind === "key" ? "no-model" : "failed";
        problem.value = error.message;
      } else {
        state.value = "failed";
        problem.value = error instanceof Error ? error.message : String(error);
      }
    } finally {
      controller = undefined;
    }
  }

  // A new capsule starts with a clean rail: the answer was about the last one.
  function reset(): void {
    stop();
    state.value = "idle";
    answer.value = "";
    problem.value = "";
    live.value = undefined;
  }

  return { state, answer, mark, demo, problem, live, run, stop, reset };
};
