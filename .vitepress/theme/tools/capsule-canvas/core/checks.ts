/* eslint-disable no-ternary, one-var, sort-vars, max-statements, no-magic-numbers, max-params, unicorn/no-null, unicorn/no-array-callback-reference, unicorn/no-useless-undefined, unicorn/max-nested-calls, typescript/strict-boolean-expressions, typescript/switch-exhaustiveness-check, eslint/no-promise-executor-return -- The house style for small pure helpers: ternaries for choices, one declaration list for a module. */
// What code can report about a capsule or an outfit. Gaps only: a check says
// What is missing or does not fit, and never ticks, scores, or calls a
// Capsule complete.
//
// Only owned pieces count as having something: a piece still to get fills no
// Role, makes no combination, and is reported as "to get" on its own. A
// Retired piece is reported and counts for nothing.

import {
  type Board,
  type Capsule,
  capsuleById,
  type Outfit,
  outfitById,
  outfitsOfCapsule,
  type Piece,
  piecesOfCapsule,
} from "./model";
import type { Colour, OutfitRole } from "./taxonomy";
import { ROLE_LABELS, swatchOf } from "./taxonomy";

type CoreRole = "top" | "bottom" | "shoes";

const CORE_ROLES: readonly CoreRole[] = ["top", "bottom", "shoes"];

export type Gap =
  // No owned piece for the role (a dress counts as top and bottom).
  | { readonly kind: "missingCore"; readonly capsuleId: string; readonly role: CoreRole }
  // In the capsule, in none of its outfits.
  | { readonly kind: "unusedPiece"; readonly capsuleId: string; readonly pieceId: string }
  // An outfit of the capsule uses a piece that is not in it.
  | {
      readonly kind: "outsidePiece";
      readonly capsuleId: string;
      readonly outfitId: string;
      readonly pieceId: string;
    }
  // A slot points at a removed piece.
  | { readonly kind: "missingPiece"; readonly outfitId: string; readonly role: OutfitRole }
  | { readonly kind: "retiredPiece"; readonly capsuleId: string; readonly pieceId: string }
  // A wishlist piece in the capsule.
  | { readonly kind: "toGet"; readonly capsuleId: string; readonly pieceId: string }
  // An outfit with no top, bottom, or shoes.
  | { readonly kind: "missingRole"; readonly outfitId: string; readonly role: CoreRole };

export interface CapsuleCounts {
  // Owned pieces in the capsule.
  readonly pieces: number;
  // Wishlist pieces in the capsule.
  readonly toGet: number;
  readonly outfits: number;
  // (tops × bottoms + dresses) × max(shoes, 1) over owned pieces; 0 when the
  // Capsule has no top and bottom pair and no dress.
  readonly combinations: number;
}

const isDress = (piece: Piece): boolean => piece.category === "dresses",
  fillsRole = (piece: Piece, role: CoreRole): boolean => {
    if (isDress(piece)) {
      return role !== "shoes";
    }
    return (
      (role === "top" && piece.category === "tops") ||
      (role === "bottom" && (piece.category === "bottoms" || piece.category === "skirts")) ||
      (role === "shoes" && piece.category === "shoes")
    );
  },
  owned = (pieces: readonly Piece[]): readonly Piece[] =>
    pieces.filter((piece: Piece) => piece.status === "owned"),
  countOf = (pieces: readonly Piece[], role: CoreRole): number =>
    pieces.filter((piece: Piece) => !isDress(piece) && fillsRole(piece, role)).length,
  usedIds = (board: Board, capsule: Capsule): ReadonlySet<string> =>
    new Set(
      outfitsOfCapsule(board, capsule.id).flatMap((outfit: Outfit) =>
        outfit.slots.map((slot) => slot.pieceId),
      ),
    );

export const capsuleCounts = (board: Board, capsuleId: string): CapsuleCounts => {
  const capsule = capsuleById(board, capsuleId);
  if (!capsule) {
    return { pieces: 0, toGet: 0, outfits: 0, combinations: 0 };
  }
  const inCapsule = piecesOfCapsule(board, capsule),
    have = owned(inCapsule),
    pairs = countOf(have, "top") * countOf(have, "bottom") + have.filter(isDress).length;
  return {
    pieces: have.length,
    toGet: inCapsule.filter((piece: Piece) => piece.status === "wishlist").length,
    outfits: outfitsOfCapsule(board, capsuleId).length,
    combinations: pairs * Math.max(countOf(have, "shoes"), 1),
  };
};

export const capsuleGaps = (board: Board, capsuleId: string): readonly Gap[] => {
  const capsule = capsuleById(board, capsuleId);
  if (!capsule) {
    return [];
  }
  const inCapsule = piecesOfCapsule(board, capsule),
    have = owned(inCapsule),
    used = usedIds(board, capsule),
    gaps: Gap[] = [];
  for (const role of CORE_ROLES) {
    if (!have.some((piece: Piece) => fillsRole(piece, role))) {
      gaps.push({ kind: "missingCore", capsuleId, role });
    }
  }
  for (const outfit of outfitsOfCapsule(board, capsuleId)) {
    for (const slot of outfit.slots) {
      if (board.pieces[slot.pieceId] && !capsule.pieceIds.includes(slot.pieceId)) {
        gaps.push({ kind: "outsidePiece", capsuleId, outfitId: outfit.id, pieceId: slot.pieceId });
      }
    }
  }
  for (const piece of have) {
    if (!used.has(piece.id)) {
      gaps.push({ kind: "unusedPiece", capsuleId, pieceId: piece.id });
    }
  }
  for (const piece of inCapsule) {
    if (piece.status === "retired") {
      gaps.push({ kind: "retiredPiece", capsuleId, pieceId: piece.id });
    } else if (piece.status === "wishlist") {
      gaps.push({ kind: "toGet", capsuleId, pieceId: piece.id });
    }
  }
  return gaps;
};

export const outfitGaps = (board: Board, outfitId: string): readonly Gap[] => {
  const outfit = outfitById(board, outfitId);
  if (!outfit) {
    return [];
  }
  const gaps: Gap[] = [],
    pieces = outfit.slots.flatMap((slot) => {
      const piece = board.pieces[slot.pieceId];
      if (!piece) {
        gaps.push({ kind: "missingPiece", outfitId, role: slot.role });
      }
      return piece ? [piece] : [];
    }),
    capsule = outfit.capsuleId ? capsuleById(board, outfit.capsuleId) : undefined;
  for (const role of CORE_ROLES) {
    if (!pieces.some((piece: Piece) => fillsRole(piece, role))) {
      gaps.push({ kind: "missingRole", outfitId, role });
    }
  }
  if (capsule) {
    for (const piece of pieces) {
      if (!capsule.pieceIds.includes(piece.id)) {
        gaps.push({
          kind: "outsidePiece",
          capsuleId: capsule.id,
          outfitId,
          pieceId: piece.id,
        });
      }
    }
  }
  return gaps;
};

export const gapText = (board: Board, gap: Gap): string => {
  // A name may be empty (an outfit not yet named), so fall back on it too.
  const named = (name: string | undefined, fallback: string): string =>
      name === undefined || name.trim() === "" ? fallback : name,
    piece = "pieceId" in gap ? named(board.pieces[gap.pieceId]?.name, "A removed piece") : "",
    capsule =
      "capsuleId" in gap ? named(capsuleById(board, gap.capsuleId)?.name, "The capsule") : "",
    outfit = "outfitId" in gap ? named(outfitById(board, gap.outfitId)?.name, "This outfit") : "";
  switch (gap.kind) {
    case "missingCore": {
      return `${capsule} has no ${ROLE_LABELS[gap.role].toLowerCase()}.`;
    }
    case "unusedPiece": {
      return `${piece} is in ${capsule} but in none of its outfits.`;
    }
    case "outsidePiece": {
      return `${outfit} uses ${piece}, which is not in ${capsule}.`;
    }
    case "missingPiece": {
      return `${outfit} has a ${ROLE_LABELS[gap.role].toLowerCase()} slot for a piece that was removed.`;
    }
    case "retiredPiece": {
      return `${piece} is retired but still in ${capsule}.`;
    }
    case "toGet": {
      return `${piece} is still to get.`;
    }
    case "missingRole": {
      return `${outfit} has no ${ROLE_LABELS[gap.role].toLowerCase()}.`;
    }
  }
};

// The colours of the owned pieces in a capsule, most used first.
export const capsulePalette = (
  board: Board,
  capsuleId: string,
): readonly { colour: string; swatch: string; count: number }[] => {
  const capsule = capsuleById(board, capsuleId),
    counts = new Map<Colour, number>();
  for (const piece of capsule ? owned(piecesOfCapsule(board, capsule)) : []) {
    if (piece.colour) {
      counts.set(piece.colour, (counts.get(piece.colour) ?? 0) + 1);
    }
  }
  return [...counts]
    .map(([colour, count]) => ({ colour, swatch: swatchOf(colour) ?? "#b0a090", count }))
    .toSorted(
      (first, second) => second.count - first.count || first.colour.localeCompare(second.colour),
    );
};
