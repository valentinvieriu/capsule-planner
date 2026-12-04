// What the board's components share: the board to read and one way to change it.
import type { ComputedRef, InjectionKey, Ref } from "vue";
import type { Command } from "../core/commands";
import type { Board } from "../core/model";
import type { PhotoStore } from "../core/photos";
import type { Route } from "./use-route";

export interface BoardContext {
  readonly board: ComputedRef<Board>;
  // Sends a command as the person. `merge` joins typing into one undo step.
  readonly act: (command: Command, merge?: string) => boolean;
  readonly newId: () => string;
  // Photos live outside the board, in this browser.
  readonly photos: PhotoStore;
  readonly route: Ref<Route>;
  readonly go: (route: Route) => void;
  // Opens the piece editor.
  readonly editPiece: (id: string) => void;
  // Opens Model settings.
  readonly openModels: () => void;
}

export const BOARD_KEY: InjectionKey<BoardContext> = Symbol("capsule-board");
