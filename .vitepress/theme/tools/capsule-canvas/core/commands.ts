/* eslint-disable no-ternary, one-var, sort-vars, max-statements, no-magic-numbers, max-params, unicorn/no-null, unicorn/no-array-callback-reference, unicorn/no-useless-undefined, unicorn/max-nested-calls, typescript/strict-boolean-expressions, typescript/switch-exhaustiveness-check, eslint/no-promise-executor-return -- The house style for small pure helpers: ternaries for choices, one declaration list for a module. */
// Every change to a board is a command, and every command that changes
// Something is answered with events that say what happened. These two lists
// Are the tool's protocol: the UI, undo, saving, and hooks all speak it. An
// Agent may read, never dispatch (see store.ts). The reducer (reducer.ts)
// Turns one into the other.

import type { Board, Capsule, Outfit, OutfitSlot, Piece } from "./model";

// The fields of a piece a command may set; `id` is given separately.
export type PieceFields = Omit<Piece, "id">;

export type CapsuleFields = Pick<Capsule, "name" | "season" | "notes">;

export type OutfitFields = Omit<Outfit, "id">;

export type Command =
  // A new piece joins the end of the wardrobe. Fields left out take their
  // Empty value (status "owned").
  | ({ readonly type: "piece.add"; readonly id: string } & Pick<PieceFields, "name" | "category"> &
      Partial<PieceFields>)
  // Edit a piece. A field left out stays as it is; `swatch: ""` and
  // `photoId: ""` remove them.
  | ({ readonly type: "piece.edit"; readonly id: string } & Partial<PieceFields>)
  // Removes the piece from the wardrobe, from every capsule, and from every
  // Outfit slot. The photo store is cleaned by a hook, not by the reducer.
  | { readonly type: "piece.remove"; readonly id: string }
  | ({
      readonly type: "capsule.add";
      readonly id: string;
      readonly pieceIds?: readonly string[];
    } & Pick<CapsuleFields, "name"> &
      Partial<CapsuleFields>)
  | ({ readonly type: "capsule.edit"; readonly id: string } & Partial<CapsuleFields>)
  // Removes the capsule; its outfits stay and lose their `capsuleId`.
  | { readonly type: "capsule.remove"; readonly id: string }
  // Puts a wardrobe piece in a capsule, at `index` (the end when left out).
  // A piece already in the capsule moves to `index`.
  | {
      readonly type: "capsule.addPiece";
      readonly capsuleId: string;
      readonly pieceId: string;
      readonly index?: number;
    }
  | { readonly type: "capsule.removePiece"; readonly capsuleId: string; readonly pieceId: string }
  // Fields left out take their empty value (status "draft").
  | ({ readonly type: "outfit.add"; readonly id: string } & Pick<OutfitFields, "name"> &
      Partial<OutfitFields>)
  // `capsuleId: ""` detaches the outfit from its capsule.
  | ({ readonly type: "outfit.edit"; readonly id: string } & Partial<OutfitFields>)
  | { readonly type: "outfit.remove"; readonly id: string }
  // Replaces the whole board: an import, Start demo, or Clear. One undo step.
  | { readonly type: "board.load"; readonly board: Board };

export type CapsuleEvent =
  | { readonly type: "piece.added"; readonly piece: Piece }
  | { readonly type: "piece.edited"; readonly piece: Piece; readonly before: Piece }
  | { readonly type: "piece.removed"; readonly piece: Piece }
  | { readonly type: "capsule.added"; readonly capsule: Capsule }
  | { readonly type: "capsule.edited"; readonly capsule: Capsule; readonly before: Capsule }
  | { readonly type: "capsule.removed"; readonly capsule: Capsule }
  | { readonly type: "outfit.added"; readonly outfit: Outfit }
  | { readonly type: "outfit.edited"; readonly outfit: Outfit; readonly before: Outfit }
  | { readonly type: "outfit.removed"; readonly outfit: Outfit }
  | { readonly type: "board.loaded" }
  // The store adds this one after an undo, a redo, or a load.
  | { readonly type: "board.restored"; readonly cause: "undo" | "redo" | "load" };

export type CapsuleEventType = CapsuleEvent["type"];

export type { OutfitSlot };

export interface Applied {
  readonly board: Board;
  readonly events: readonly CapsuleEvent[];
}
