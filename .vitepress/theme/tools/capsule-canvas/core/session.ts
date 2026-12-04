/* eslint-disable no-ternary, one-var, sort-vars, max-statements, no-magic-numbers, max-params, unicorn/no-null, unicorn/no-array-callback-reference, unicorn/no-useless-undefined, unicorn/max-nested-calls, typescript/strict-boolean-expressions, typescript/switch-exhaustiveness-check, eslint/no-promise-executor-return -- The house style for small pure helpers: ternaries for choices, one declaration list for a module. */
/* eslint-disable sort-vars, one-var -- The session's state comes first, then what works on it. */
// The session is the tool without its UI: it opens the saved board, holds the
// Store, saves every change, and runs the hooks. The Vue layer only renders
// Its state and calls its methods, so the same session runs in a test, or
// Later under an agent.

import { parseBoard, parseExport } from "./codec";
import type { Command } from "./commands";
import { createExampleBoard } from "./example";
import { createHooks, type Hooks } from "./hooks";
import { type Board, createBoard } from "./model";
import type { BoardStorage } from "./storage";
import { type Change, createStore, type DispatchOptions } from "./store";

export interface SessionState {
  readonly board: Board;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  // False when the browser refused to keep the board.
  readonly saved: boolean;
}

export interface SessionOptions {
  readonly storage: BoardStorage;
  readonly hooks?: Hooks;
  readonly clock?: () => number;
  readonly newId?: () => string;
}

export interface Session {
  readonly hooks: Hooks;
  readonly getState: () => SessionState;
  readonly subscribe: (listener: (state: SessionState) => void) => () => void;
  readonly dispatch: (command: Command, options?: DispatchOptions) => boolean;
  readonly undo: () => boolean;
  readonly redo: () => boolean;
  // Start demo: the example board, as one undo step.
  readonly startDemo: () => void;
  // Clear: an empty board, as one undo step.
  readonly clear: () => void;
  // Reads the export format (photos ignored). False when the text is not a board.
  readonly importBoard: (json: string) => boolean;
}

export const createSession = (options: SessionOptions): Session => {
  const hooks = options.hooks ?? createHooks(() => {}),
    store = createStore({
      board: options.storage.load() ?? createBoard(),
      ...(options.clock ? { clock: options.clock } : {}),
      ...(options.newId ? { newId: options.newId } : {}),
    }),
    listeners = new Set<(state: SessionState) => void>();
  let saved = true;

  const state = (): SessionState => ({
      board: store.getBoard(),
      canUndo: store.canUndo(),
      canRedo: store.canRedo(),
      saved,
    }),
    replace = (board: Board): void => {
      store.dispatch({ type: "board.load", board });
    };

  store.subscribe((change: Change) => {
    saved = options.storage.save(change.board);
    for (const listener of listeners) {
      listener(state());
    }
    void hooks.run(change.envelopes, {
      getBoard: store.getBoard,
      dispatch: (command: Command) => store.dispatch(command, { actor: "agent" }),
    });
  });

  return {
    hooks,
    getState: state,
    subscribe(listener: (next: SessionState) => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispatch: (command: Command, dispatchOptions?: DispatchOptions) =>
      store.dispatch(command, dispatchOptions),
    undo: () => store.undo(),
    redo: () => store.redo(),
    startDemo(): void {
      replace(createExampleBoard());
    },
    clear(): void {
      replace(createBoard());
    },
    importBoard(json: string): boolean {
      // The export file, or a bare board; photos are the UI's to put.
      const board = parseExport(json)?.board ?? parseBoard(json);
      if (!board) {
        return false;
      }
      replace(board);
      return true;
    },
  };
};
