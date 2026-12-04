/* eslint-disable no-ternary, one-var, sort-vars, max-statements, no-magic-numbers, max-params, unicorn/no-null, unicorn/no-array-callback-reference, unicorn/no-useless-undefined, unicorn/max-nested-calls, typescript/strict-boolean-expressions, typescript/switch-exhaustiveness-check, eslint/no-promise-executor-return -- The house style for small pure helpers: ternaries for choices, one declaration list for a module. */
// A board as a plain JSON file, and back. `parseBoard` is strict about shape
// And forgiving about content: it keeps what is valid and empties the rest
// (an unknown colour, season, or role), and rebuilds the links so a hand-edited
// File cannot leave a capsule or an outfit pointing at nothing. Version-1
// Data (the one-capsule board) is not read: there is nothing to migrate.

import {
  type Board,
  type Capsule,
  type Outfit,
  type OutfitSlot,
  type Piece,
  PIECE_STATUSES,
  type PieceStatus,
  SCHEMA_VERSION,
} from "./model";
import { isCategory, isColour, isOccasion, isOutfitRole, isSeason } from "./taxonomy";

// A file: the board, and optionally its photos as data URLs keyed by photo id.
export interface ExportFile {
  readonly board: Board;
  readonly photos?: Readonly<Record<string, string>>;
}

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
    typeof value === "object" && value !== null && !Array.isArray(value),
  text = (value: unknown): string => (typeof value === "string" ? value : ""),
  list = <Item extends string>(
    value: unknown,
    check: (item: unknown) => item is Item,
  ): readonly Item[] =>
    Array.isArray(value) ? [...new Set(value.filter((item): item is Item => check(item)))] : [],
  strings = (value: unknown): readonly string[] =>
    Array.isArray(value)
      ? [...new Set(value.filter((item): item is string => typeof item === "string"))]
      : [],
  parsePiece = (id: string, value: unknown): Piece | undefined => {
    if (!isRecord(value) || !isCategory(value.category) || text(value.name).trim() === "") {
      return undefined;
    }
    const swatch = text(value.swatch),
      photoId = text(value.photoId),
      status = PIECE_STATUSES.find((each: PieceStatus) => each === value.status) ?? "owned";
    return {
      id,
      name: text(value.name).trim(),
      category: value.category,
      subcategory: text(value.subcategory),
      colour: isColour(value.colour) ? value.colour : "",
      ...(swatch ? { swatch } : {}),
      seasons: list(value.seasons, isSeason),
      occasions: list(value.occasions, isOccasion),
      status,
      description: text(value.description),
      notes: text(value.notes),
      ...(photoId ? { photoId } : {}),
    };
  },
  parseCapsule = (value: unknown, pieces: Readonly<Record<string, Piece>>): Capsule | undefined =>
    isRecord(value) && text(value.id) !== "" && text(value.name).trim() !== ""
      ? {
          id: text(value.id),
          name: text(value.name).trim(),
          season: text(value.season),
          notes: text(value.notes),
          pieceIds: strings(value.pieceIds).filter((id: string) => pieces[id]),
        }
      : undefined,
  parseSlots = (value: unknown, pieces: Readonly<Record<string, Piece>>): readonly OutfitSlot[] =>
    Array.isArray(value)
      ? value.flatMap((slot: unknown): OutfitSlot[] =>
          isRecord(slot) &&
          isOutfitRole(slot.role) &&
          typeof slot.pieceId === "string" &&
          pieces[slot.pieceId]
            ? [{ role: slot.role, pieceId: slot.pieceId }]
            : [],
        )
      : [],
  parseOutfit = (
    value: unknown,
    pieces: Readonly<Record<string, Piece>>,
    capsules: readonly Capsule[],
  ): Outfit | undefined => {
    if (!isRecord(value) || text(value.id) === "" || text(value.name).trim() === "") {
      return undefined;
    }
    const capsuleId = text(value.capsuleId);
    return {
      id: text(value.id),
      name: text(value.name).trim(),
      ...(capsules.some((capsule: Capsule) => capsule.id === capsuleId) ? { capsuleId } : {}),
      slots: parseSlots(value.slots, pieces),
      stylingFormula: text(value.stylingFormula),
      description: text(value.description),
      occasions: list(value.occasions, isOccasion),
      seasons: list(value.seasons, isSeason),
      source: text(value.source),
      status: value.status === "ready" ? "ready" : "draft",
      notes: text(value.notes),
    };
  };

// The board in a value, or undefined when it is not a version-2 board.
export const boardFrom = (value: unknown): Board | undefined => {
  if (!isRecord(value) || value.version !== SCHEMA_VERSION || !isRecord(value.pieces)) {
    return undefined;
  }
  const pieces: Record<string, Piece> = {};
  for (const [id, given] of Object.entries(value.pieces)) {
    const piece = parsePiece(id, given);
    if (piece) {
      pieces[id] = piece;
    }
  }
  const ordered = strings(value.pieceOrder).filter((id: string) => pieces[id]),
    pieceOrder = [...ordered, ...Object.keys(pieces).filter((id: string) => !ordered.includes(id))],
    seen = new Set<string>(),
    capsules = (Array.isArray(value.capsules) ? value.capsules : []).flatMap(
      (given: unknown): Capsule[] => {
        const capsule = parseCapsule(given, pieces);
        if (!capsule || seen.has(capsule.id)) {
          return [];
        }
        seen.add(capsule.id);
        return [capsule];
      },
    ),
    seenOutfits = new Set<string>(),
    outfits = (Array.isArray(value.outfits) ? value.outfits : []).flatMap(
      (given: unknown): Outfit[] => {
        const outfit = parseOutfit(given, pieces, capsules);
        if (!outfit || seenOutfits.has(outfit.id)) {
          return [];
        }
        seenOutfits.add(outfit.id);
        return [outfit];
      },
    );
  return { version: SCHEMA_VERSION, pieces, pieceOrder, capsules, outfits };
};

export const serializeBoard = (board: Board): string => JSON.stringify(board);

export const parseBoard = (json: string): Board | undefined => {
  try {
    return boardFrom(JSON.parse(json));
  } catch {
    return undefined;
  }
};

// The export file: the board, and the photos as data URLs when given.
export const serializeExport = (board: Board, photos?: Readonly<Record<string, string>>): string =>
  JSON.stringify(
    { board, ...(photos && Object.keys(photos).length > 0 ? { photos } : {}) },
    undefined,
    2,
  );

export const parseExport = (json: string): ExportFile | undefined => {
  try {
    const value: unknown = JSON.parse(json);
    if (!isRecord(value)) {
      return undefined;
    }
    const board = boardFrom(value.board);
    if (!board) {
      return undefined;
    }
    const photos: Record<string, string> = {};
    if (isRecord(value.photos)) {
      for (const [id, url] of Object.entries(value.photos)) {
        if (typeof url === "string" && url.startsWith("data:")) {
          photos[id] = url;
        }
      }
    }
    return Object.keys(photos).length > 0 ? { board, photos } : { board };
  } catch {
    return undefined;
  }
};

// After an import: each piece follows its photo to the new id in `renamed`,
// Keeps a bundled id (the site serves that image), and otherwise loses a
// Photo id that the file did not bring along.
export const remapPhotoIds = (
  board: Board,
  renamed: Readonly<Record<string, string>>,
  isBundled: (photoId: string) => boolean,
): Board => ({
  ...board,
  pieces: Object.fromEntries(
    // eslint-disable-next-line typescript/prefer-readonly-parameter-types -- The entry is a plain pair.
    Object.entries(board.pieces).map(([key, piece]) => {
      const { photoId, ...rest } = piece,
        next =
          photoId === undefined
            ? undefined
            : (renamed[photoId] ?? (isBundled(photoId) ? photoId : undefined));
      return [key, next === undefined ? rest : { ...rest, photoId: next }];
    }),
  ),
});
