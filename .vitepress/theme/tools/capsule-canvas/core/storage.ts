/* eslint-disable no-ternary, one-var, sort-vars, max-statements, no-magic-numbers, max-params, unicorn/no-null, unicorn/no-array-callback-reference, unicorn/no-useless-undefined, unicorn/max-nested-calls, typescript/strict-boolean-expressions, typescript/switch-exhaustiveness-check, eslint/no-promise-executor-return -- The house style for small pure helpers: ternaries for choices, one declaration list for a module. */
// Where the board is kept: this browser's localStorage, in one key. The board
// Carries its own `version`; a stored board from a newer tool is left alone
// And not loaded. Nothing leaves the browser.

import { parseBoard, serializeBoard } from "./codec";
import type { Board } from "./model";

// The prefix is the site's earlier name. It stays, so a saved board survives the rename.
export const STORAGE_KEY = "capsule-planner:board";

// The part of `Storage` used here, so a test can pass a map.
export interface KeyValue {
  readonly getItem: (key: string) => string | null;
  readonly setItem: (key: string, value: string) => void;
  readonly removeItem: (key: string) => void;
}

export interface BoardStorage {
  // The saved board, or undefined when there is none or it cannot be read.
  readonly load: () => Board | undefined;
  // False when the browser refused (private mode, full).
  readonly save: (board: Board) => boolean;
  readonly clear: () => void;
}

export const createBoardStorage = (area: KeyValue | undefined): BoardStorage => ({
  load(): Board | undefined {
    try {
      const saved = area?.getItem(STORAGE_KEY);
      return saved ? parseBoard(saved) : undefined;
    } catch {
      return undefined;
    }
  },
  save(board: Board): boolean {
    try {
      area?.setItem(STORAGE_KEY, serializeBoard(board));
      return area !== undefined;
    } catch {
      return false;
    }
  },
  clear(): void {
    try {
      area?.removeItem(STORAGE_KEY);
    } catch {
      // Nothing to clear when the browser refuses storage.
    }
  },
});

// The browser's localStorage, or undefined where it is not there.
export const browserStorage = (): KeyValue | undefined => {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
};
