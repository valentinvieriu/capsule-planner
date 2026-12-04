/* eslint-disable no-magic-numbers, one-var, sort-vars, no-ternary, sort-vars, typescript/prefer-readonly-parameter-types, typescript/switch-exhaustiveness-check -- A flush interval and a size cap; the state is grouped by role; short choices between two values. */
// What the model is doing while an ask runs, read from the parts it streams.
// <LiveStatus> shows it, so the person sees a slow model at work and can tell
// It from a stuck one. It says only what code sees: a call that has sent
// Nothing yet, thinking text arriving, an answer being written, and the tokens
// And time so far. Nothing here is stored or part of the person's data.
//
// The thinking is the model's own text. Nothing checks it, so the UI shows it
// Folded, marked as AI, only while the ask runs, and it is gone when the ask
// Ends. A model that sends no thinking (most hosted ones) simply has none: the
// Line then goes from waiting to writing.
//
// Plain TypeScript; the stream parts are the AI SDK's, by type only.
import type { TextStreamPart, ToolSet } from "ai";

//   Waiting   a model call has started and sent nothing yet
//   Thinking  thinking text is arriving
//   Answer    it is writing its answer
export type Activity = "waiting" | "thinking" | "answer";

export interface LiveState {
  readonly activity: Activity;
  // When the ask started, and when the model last sent a part (or the call
  // Started): milliseconds, as `now` gives them.
  readonly started: number;
  readonly last: number;
  // Output tokens so far: what the provider counted for finished calls, and an
  // Estimate (four characters a token) for the call that runs.
  readonly tokens: number;
  // The thinking so far, in order; the end is kept.
  readonly thoughts: readonly string[];
}

export interface LiveTracker {
  // One part of a model call's stream.
  readonly part: (part: TextStreamPart<ToolSet>) => void;
  // Sends what is still held back, and stops the timer.
  readonly end: () => void;
}

// The thinking kept, in characters, from its end: enough to read where a model
// Gets stuck, without holding a long ramble in memory.
export const THINKING_KEPT = 40_000;
// Text arrives a token at a time; the UI is told at most this often.
export const LIVE_EVERY = 150;

// Keeps the end of the thinking within the limit, dropping whole thoughts first.
const trimmed = (thoughts: readonly string[]): readonly string[] => {
  let total = thoughts.reduce((sum: number, one: string) => sum + one.length, 0);
  const kept = [...thoughts];
  while (total > THINKING_KEPT && kept.length > 0) {
    const [first] = kept;
    if (first === undefined) {
      break;
    }
    const over = total - THINKING_KEPT;
    if (first.length <= over) {
      kept.shift();
      total -= first.length;
    } else {
      kept[0] = first.slice(over);
      total -= over;
    }
  }
  return kept;
};

export const trackLive = (
  emit: (live: LiveState) => void,
  now: () => number = Date.now,
  every: number = LIVE_EVERY,
): LiveTracker => {
  const started = now();
  let live: LiveState = {
      activity: "waiting",
      started,
      last: started,
      tokens: 0,
      thoughts: [],
    },
    // Tokens of finished calls, and characters of the call that runs.
    counted = 0,
    running = 0,
    // A new call starts a new thought.
    fresh = true,
    timer: ReturnType<typeof setTimeout> | undefined;

  const send = (): void => {
      clearTimeout(timer);
      timer = undefined;
      emit(live);
    },
    later = (): void => {
      timer ??= setTimeout(send, every);
    },
    change = (next: Partial<LiveState>, soon: boolean): void => {
      live = { ...live, ...next, tokens: counted + Math.round(running / 4) };
      if (soon) {
        send();
      } else {
        later();
      }
    },
    think = (text: string): void => {
      const last = live.thoughts.at(-1),
        thoughts =
          !fresh && last !== undefined
            ? [...live.thoughts.slice(0, -1), last + text]
            : [...live.thoughts, text];
      fresh = false;
      running += text.length;
      change(
        { thoughts: trimmed(thoughts), activity: "thinking", last: now() },
        live.activity !== "thinking",
      );
    };

  emit(live);
  return {
    part(part: TextStreamPart<ToolSet>): void {
      switch (part.type) {
        case "start-step": {
          fresh = true;
          running = 0;
          change({ activity: "waiting", last: now() }, live.activity !== "waiting");
          break;
        }
        case "reasoning-delta": {
          if (part.text !== "") {
            think(part.text);
          }
          break;
        }
        case "text-delta": {
          running += part.text.length;
          change({ activity: "answer", last: now() }, live.activity !== "answer");
          break;
        }
        case "finish-step": {
          counted += part.usage.outputTokens ?? Math.round(running / 4);
          running = 0;
          change({ activity: "waiting", last: now() }, true);
          break;
        }
        default: {
          break;
        }
      }
    },
    end(): void {
      if (timer !== undefined) {
        send();
      }
    },
  };
};
