/* eslint-disable max-statements, no-magic-numbers, prefer-destructuring, unicorn/prefer-export-from, no-ternary, one-var, sort-vars, no-magic-numbers -- Short choices between two values; state is grouped by role. */
// "Suggest pieces": ask a model for one outfit out of the catalogue, answering
// Only with keys (after Sardrobe, MIT). Code keeps the keys that exist and turns
// Them into slots for the person to review. Unlike Sardrobe, code never
// Completes the outfit: it reports what is missing, and the person decides.
import type { Catalogue } from "../core/catalogue";
import type { Board, OutfitSlot } from "../core/model";
import { OUTFIT_ROLES, type OutfitRole, roleForPiece, SINGLE_SLOT_ROLES } from "../core/taxonomy";

export const OUTFIT_SYSTEM = [
  "You suggest one practical outfit from a wardrobe catalogue.",
  "Each line of the catalogue is: key | name | category | colour | seasons | occasions | status.",
  "Use only pieces from the catalogue, and name each one by its key.",
  "Answer only with the keys, separated by commas, for example: w1,w4,w9. Write no other words.",
  "Respect every piece the request names and every exclusion, such as no jacket.",
  "A complete outfit normally has a top (or a dress), a bottom (unless a dress), and shoes.",
  "Add a layer or an accessory only when the request asks for one or the occasion calls for it.",
  "If the catalogue cannot make the outfit, give the keys that fit and leave the rest out.",
].join(" ");

export const outfitPrompt = (
  catalogue: Pick<Catalogue, "text">,
  request: string,
): { system: string; prompt: string } => ({
  system: OUTFIT_SYSTEM,
  prompt: [
    "Catalogue:",
    catalogue.text,
    "",
    `Request: ${request.trim() === "" ? "A practical everyday outfit." : request.trim()}`,
    "",
    "Answer with the keys only.",
  ].join("\n"),
});

export type CoreRole = "top" | "bottom" | "shoes";

export interface OutfitDraft {
  readonly slots: readonly OutfitSlot[];
  // Tokens that looked like keys but are not in the catalogue.
  readonly unknownKeys: readonly string[];
  // Piece ids the model named for a role that holds one piece, after the first.
  readonly dropped: readonly string[];
  // Core roles with no piece (a dress fills top and bottom).
  readonly missing: readonly CoreRole[];
}

const CORE: readonly CoreRole[] = ["top", "bottom", "shoes"],
  tokens = (answer: string): string[] =>
    answer
      .split(/[\s,;]+/u)
      .map((token: string) => token.replaceAll(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
      .filter((token: string) => token !== "");

export const missingRoles = (board: Board, slots: readonly OutfitSlot[]): readonly CoreRole[] => {
  const dress = slots.some((slot) => board.pieces[slot.pieceId]?.category === "dresses");
  return CORE.filter(
    (role: CoreRole) => !slots.some((slot) => slot.role === role) && !(dress && role !== "shoes"),
  );
};

export const outfitFromAnswer = (
  answer: string,
  catalogue: Pick<Catalogue, "idOf">,
  board: Board,
): OutfitDraft => {
  const lookup = new Map(
      Object.entries(catalogue.idOf).map(([key, id]) => [key.toLowerCase(), id] as const),
    ),
    seen = new Set<string>(),
    unknownKeys: string[] = [],
    dropped: string[] = [],
    chosen: OutfitSlot[] = [];
  for (const token of tokens(answer)) {
    const id = lookup.get(token.toLowerCase());
    if (id === undefined) {
      if (/\d/u.test(token) && !unknownKeys.includes(token)) {
        unknownKeys.push(token);
      }
      continue;
    }
    const piece = board.pieces[id];
    if (piece === undefined || seen.has(id)) {
      continue;
    }
    seen.add(id);
    const role: OutfitRole = roleForPiece(piece.category, piece.subcategory);
    if (SINGLE_SLOT_ROLES.includes(role) && chosen.some((slot) => slot.role === role)) {
      dropped.push(id);
    } else {
      chosen.push({ role, pieceId: id });
    }
  }
  const slots = [...chosen].toSorted(
    (a, b) => OUTFIT_ROLES.indexOf(a.role) - OUTFIT_ROLES.indexOf(b.role),
  );
  return { slots, unknownKeys, dropped, missing: missingRoles(board, slots) };
};
