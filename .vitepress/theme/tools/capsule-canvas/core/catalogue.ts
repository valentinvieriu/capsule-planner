/* eslint-disable no-ternary, one-var, sort-vars, max-statements, no-magic-numbers, max-params, unicorn/no-null, unicorn/no-array-callback-reference, unicorn/no-useless-undefined, unicorn/max-nested-calls, typescript/strict-boolean-expressions, typescript/switch-exhaustiveness-check, eslint/no-promise-executor-return -- The house style for small pure helpers: ternaries for choices, one declaration list for a module. */
// The board as text for a model. AI reads this and never writes: it gets the
// Pieces as one line each under short keys ("w1"), so a model can name a piece
// Without the ids of the board, and the capsule as a plain description with the
// Gaps code already sees.

import { capsuleCounts, capsuleGaps, gapText } from "./checks";
import {
  type Board,
  capsuleById,
  type Outfit,
  outfitsOfCapsule,
  type Piece,
  piecesOfCapsule,
} from "./model";
import { CATEGORIES, categoryLabel, ROLE_LABELS } from "./taxonomy";

export interface Catalogue {
  readonly text: string;
  // Piece id -> key, and key -> piece id.
  readonly keyOf: Record<string, string>;
  readonly idOf: Record<string, string>;
}

const or = (items: readonly string[]): string => (items.length > 0 ? items.join(", ") : "-"),
  line = (key: string, piece: Piece): string =>
    [
      key,
      piece.name,
      piece.subcategory
        ? `${categoryLabel(piece.category)} / ${piece.subcategory}`
        : categoryLabel(piece.category),
      piece.colour || "-",
      or(piece.seasons),
      or(piece.occasions),
      piece.status,
    ].join(" | ");

// One line per known piece, keys w1, w2, … in the order given.
export const catalogue = (board: Board, pieceIds: readonly string[]): Catalogue => {
  const keyOf: Record<string, string> = {},
    idOf: Record<string, string> = {},
    lines: string[] = [];
  for (const id of new Set(pieceIds)) {
    const piece = board.pieces[id];
    if (piece) {
      const key = `w${lines.length + 1}`;
      keyOf[id] = key;
      idOf[key] = id;
      lines.push(line(key, piece));
    }
  }
  return { text: lines.join("\n"), keyOf, idOf };
};

const mark = (piece: Piece): string =>
    piece.status === "owned"
      ? piece.name
      : `${piece.name} (${piece.status === "wishlist" ? "to get" : "retired"})`,
  outfitLine = (board: Board, outfit: Outfit): string => {
    const slots = outfit.slots.map(
      (slot) =>
        `${ROLE_LABELS[slot.role].toLowerCase()}: ${board.pieces[slot.pieceId]?.name ?? "removed piece"}`,
    );
    return `- ${outfit.name} (${outfit.status}): ${slots.length > 0 ? slots.join("; ") : "no pieces yet"}`;
  };

// A capsule for the challenge: name, season, notes, pieces by category, its
// Outfits, the counts, and the gaps code sees.
export const capsuleText = (board: Board, capsuleId: string): string => {
  const capsule = capsuleById(board, capsuleId);
  if (!capsule) {
    return "";
  }
  const pieces = piecesOfCapsule(board, capsule),
    counts = capsuleCounts(board, capsuleId),
    gaps = capsuleGaps(board, capsuleId),
    outfits = outfitsOfCapsule(board, capsuleId),
    out: string[] = [`Capsule: ${capsule.name}${capsule.season ? ` (${capsule.season})` : ""}`];
  if (capsule.notes.trim()) {
    out.push(`Notes: ${capsule.notes.trim()}`);
  }
  out.push("", "Pieces:");
  for (const category of CATEGORIES) {
    const of = pieces.filter((piece: Piece) => piece.category === category.id);
    if (of.length > 0) {
      out.push(`- ${category.label}: ${of.map(mark).join(", ")}`);
    }
  }
  if (pieces.length === 0) {
    out.push("- none");
  }
  out.push(
    "",
    "Outfits:",
    ...(outfits.length > 0 ? outfits.map((outfit) => outfitLine(board, outfit)) : ["- none"]),
    "",
    `Counts: ${counts.pieces} pieces, ${counts.toGet} to get, ${counts.outfits} outfits, ${counts.combinations} combinations`,
    "Gaps code sees:",
    ...(gaps.length > 0 ? gaps.map((gap) => `- ${gapText(board, gap)}`) : ["- none"]),
  );
  return out.join("\n");
};
