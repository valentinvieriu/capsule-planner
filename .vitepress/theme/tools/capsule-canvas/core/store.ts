/* eslint-disable no-ternary, one-var, sort-vars, max-statements, no-magic-numbers, max-params, unicorn/no-null, unicorn/no-array-callback-reference, unicorn/no-useless-undefined, unicorn/max-nested-calls, typescript/strict-boolean-expressions, typescript/switch-exhaustiveness-check, eslint/no-promise-executor-return -- The house style for small pure helpers: ternaries for choices, one declaration list for a module. */
/* eslint-disable no-magic-numbers -- 0 is an empty history here, not a tuned value. */
/* eslint-disable sort-vars, one-var -- The store's state comes first, then what works on it. */
// The store holds one board, applies commands to it, and keeps the undo
// History. Every change reaches the listeners as one `Change`: the board
// Before and after, and the events in envelopes that say who caused them.
//
// AI reads the board and never changes it: the store refuses every command,
// Undo, redo, and load whose actor is an agent.

import type { CapsuleEvent, Command } from "./commands";
import type { Board } from "./model";
import { apply } from "./reducer";

// Who caused a change. Hooks use it to tell a person's edit from an agent's.
export type Actor = "user" | "agent" | "system";

export type Cause = "command" | "undo" | "redo" | "load";

export interface EventEnvelope {
  readonly id: string;
  readonly at: number;
  readonly actor: Actor;
  readonly cause: Cause;
  readonly event: CapsuleEvent;
}

export interface Change {
  readonly board: Board;
  readonly previous: Board;
  readonly envelopes: readonly EventEnvelope[];
}

export interface DispatchOptions {
  readonly actor?: Actor;
  // Commands that share a merge key become one undo step, such as the edits
  // Of one text field while it has the focus.
  readonly merge?: string;
}

export interface StoreOptions {
  readonly board: Board;
  readonly clock?: () => number;
  readonly newId?: () => string;
  // The number of undo steps to keep.
  readonly limit?: number;
}

export interface Store {
  readonly getBoard: () => Board;
  readonly canUndo: () => boolean;
  readonly canRedo: () => boolean;
  // False when the command changed nothing, or when an agent sent it.
  readonly dispatch: (command: Command, options?: DispatchOptions) => boolean;
  readonly undo: (actor?: Actor) => boolean;
  readonly redo: (actor?: Actor) => boolean;
  // Replaces the board and clears the history. An agent cannot load.
  readonly load: (board: Board, actor?: Actor) => boolean;
  readonly subscribe: (listener: (change: Change) => void) => () => void;
}

interface Origin {
  readonly actor: Actor;
  readonly cause: Cause;
}

const DEFAULT_LIMIT = 100;

// eslint-disable-next-line max-lines-per-function -- One closure holds the board and its history; the methods are small and share it.
export const createStore = (options: StoreOptions): Store => {
  const clock = options.clock ?? ((): number => Date.now()),
    limit = options.limit ?? DEFAULT_LIMIT,
    listeners = new Set<(change: Change) => void>(),
    newId = options.newId ?? ((): string => crypto.randomUUID());
  let { board } = options,
    future: readonly Board[] = [],
    lastMerge = "",
    notifying = false,
    past: readonly Board[] = [];

  const commit = (next: Board, events: readonly CapsuleEvent[], origin: Origin): void => {
      const at = clock(),
        previous = board,
        envelopes = events.map((event: CapsuleEvent): EventEnvelope => ({
          id: newId(),
          at,
          ...origin,
          event,
        }));
      board = next;
      notifying = true;
      try {
        for (const listener of listeners) {
          listener({ board: next, previous, envelopes });
        }
      } finally {
        notifying = false;
      }
    },
    restored = (next: Board, cause: "undo" | "redo", actor: Actor): void => {
      lastMerge = "";
      commit(next, [{ type: "board.restored", cause }], { actor, cause });
    },
    remember = (merge: string): void => {
      if (merge === "" || merge !== lastMerge) {
        past = [...past, board].slice(-limit);
      }
      lastMerge = merge;
      future = [];
    };

  return {
    getBoard: () => board,
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
    dispatch(command: Command, dispatchOptions: DispatchOptions = {}): boolean {
      const actor = dispatchOptions.actor ?? "user";
      if (actor === "agent") {
        return false;
      }
      if (notifying) {
        // A listener that dispatches would hide one change inside another.
        throw new Error("Do not dispatch from a store listener. Use a hook instead.");
      }
      const result = apply(board, command);
      if (result.events.length === 0) {
        return false;
      }
      remember(dispatchOptions.merge ?? "");
      commit(result.board, result.events, { actor, cause: "command" });
      return true;
    },
    undo(actor: Actor = "user"): boolean {
      const next = past.at(-1);
      if (!next || actor === "agent") {
        return false;
      }
      past = past.slice(0, -1);
      future = [...future, board];
      restored(next, "undo", actor);
      return true;
    },
    redo(actor: Actor = "user"): boolean {
      const next = future.at(-1);
      if (!next || actor === "agent") {
        return false;
      }
      future = future.slice(0, -1);
      past = [...past, board];
      restored(next, "redo", actor);
      return true;
    },
    load(next: Board, actor: Actor = "system"): boolean {
      if (actor === "agent") {
        return false;
      }
      past = [];
      future = [];
      lastMerge = "";
      commit(next, [{ type: "board.restored", cause: "load" }], { actor, cause: "load" });
      return true;
    },
    subscribe(listener: (change: Change) => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};
