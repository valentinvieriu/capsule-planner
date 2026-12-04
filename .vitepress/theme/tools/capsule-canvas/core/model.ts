/* eslint-disable no-ternary, one-var, sort-vars, max-statements, no-magic-numbers, max-params, unicorn/no-null, unicorn/no-array-callback-reference, unicorn/no-useless-undefined, unicorn/max-nested-calls, typescript/strict-boolean-expressions, typescript/switch-exhaustiveness-check, eslint/no-promise-executor-return -- The house style for small pure helpers: ternaries for choices, one declaration list for a module. */
// The board: a person's wardrobe, the capsules curated from it, and the
// Outfits built from its pieces. The flow is Wardrobe -> Capsule -> Outfits.
//
// - The wardrobe is every piece: owned, wanted (wishlist), or retired.
// - A capsule is a curated, ordered selection of wardrobe pieces for a season
//   Or a purpose. A piece may be in several capsules. A wishlist piece in a
//   Capsule is a piece still to get.
// - An outfit fills roles (top, bottom, shoes, …) with wardrobe pieces. It may
//   Belong to one capsule, and then it should use only that capsule's pieces.
//
// A piece names its image by `photoId`. The photo store keeps uploaded images
// In this browser. The example uses images shipped with the site.

import {
  OUTFIT_ROLES,
  type CategoryId,
  type Colour,
  type Occasion,
  type OutfitRole,
  type Season,
} from "./taxonomy";

export const SCHEMA_VERSION = 2;

export type PieceStatus = "owned" | "wishlist" | "retired";

export const PIECE_STATUSES: readonly PieceStatus[] = ["owned", "wishlist", "retired"];

export interface Piece {
  readonly id: string;
  readonly name: string;
  readonly category: CategoryId;
  // One of the category's subcategories, or "" when not chosen.
  readonly subcategory: string;
  // A controlled colour, or "" when not chosen.
  readonly colour: Colour | "";
  // A hex swatch that overrides the colour's own, such as "#1f2a44".
  readonly swatch?: string;
  readonly seasons: readonly Season[];
  readonly occasions: readonly Occasion[];
  readonly status: PieceStatus;
  // What the piece is like, in the person's words.
  readonly description: string;
  readonly notes: string;
  // The key of the piece's photo, when it has one.
  readonly photoId?: string;
}

export interface Capsule {
  readonly id: string;
  readonly name: string;
  // Free text, such as "Spring 2027" or "Office, autumn".
  readonly season: string;
  readonly notes: string;
  // Piece ids, in the order the person arranged them.
  readonly pieceIds: readonly string[];
}

export interface OutfitSlot {
  readonly role: OutfitRole;
  readonly pieceId: string;
}

export type OutfitStatus = "draft" | "ready";

export interface Outfit {
  readonly id: string;
  readonly name: string;
  // The capsule the outfit was built for, if any.
  readonly capsuleId?: string;
  // At most one slot per single-slot role; any number of accessories.
  readonly slots: readonly OutfitSlot[];
  // The outfit as a formula, such as "white shirt + long denim + loafer".
  readonly stylingFormula: string;
  // Why it works, in the person's words.
  readonly description: string;
  readonly occasions: readonly Occasion[];
  readonly seasons: readonly Season[];
  // Where the idea came from: a link or a few words.
  readonly source: string;
  readonly status: OutfitStatus;
  readonly notes: string;
}

export interface Board {
  readonly version: number;
  readonly pieces: Readonly<Record<string, Piece>>;
  // Wardrobe order: piece ids, newest last.
  readonly pieceOrder: readonly string[];
  readonly capsules: readonly Capsule[];
  readonly outfits: readonly Outfit[];
}

export const createBoard = (): Board => ({
  version: SCHEMA_VERSION,
  pieces: {},
  pieceOrder: [],
  capsules: [],
  outfits: [],
});

export const pieceById = (board: Board, id: string): Piece | undefined => board.pieces[id];

export const capsuleById = (board: Board, id: string): Capsule | undefined =>
  board.capsules.find((capsule) => capsule.id === id);

export const outfitById = (board: Board, id: string): Outfit | undefined =>
  board.outfits.find((outfit) => outfit.id === id);

// Every piece of the wardrobe, in wardrobe order.
export const allPieces = (board: Board): readonly Piece[] =>
  board.pieceOrder.flatMap((id: string) => {
    const piece = board.pieces[id];
    return piece ? [piece] : [];
  });

// The pieces of a capsule, in its order. Ids of removed pieces are skipped.
export const piecesOfCapsule = (board: Board, capsule: Capsule): readonly Piece[] =>
  capsule.pieceIds.flatMap((id: string) => {
    const piece = board.pieces[id];
    return piece ? [piece] : [];
  });

export const outfitsOfCapsule = (board: Board, capsuleId: string): readonly Outfit[] =>
  board.outfits.filter((outfit) => outfit.capsuleId === capsuleId);

// Read the outfit from top to shoes and accessories, skipping missing pieces.
export const piecesOfOutfit = (board: Board, outfit: Outfit): readonly Piece[] =>
  OUTFIT_ROLES.flatMap((role) =>
    outfit.slots.flatMap((slot) => {
      const piece = slot.role === role ? pieceById(board, slot.pieceId) : undefined;
      return piece ? [piece] : [];
    }),
  );
