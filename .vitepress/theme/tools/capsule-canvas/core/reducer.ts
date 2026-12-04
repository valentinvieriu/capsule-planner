/* eslint-disable no-ternary, one-var, sort-vars, max-statements, no-magic-numbers, max-params, unicorn/no-null, unicorn/no-array-callback-reference, unicorn/no-useless-undefined, unicorn/max-nested-calls, typescript/strict-boolean-expressions, typescript/switch-exhaustiveness-check, eslint/no-promise-executor-return -- The house style for small pure helpers: ternaries for choices, one declaration list for a module. */
// `apply` is a pure function: it takes a board and a command and returns the
// Next board with the events that describe what happened. A command that
// Changes nothing returns the same board and no events.

import type { Applied, CapsuleEvent, Command, OutfitFields, PieceFields } from "./commands";
import {
  type Board,
  type Capsule,
  capsuleById,
  type Outfit,
  type OutfitSlot,
  outfitById,
  type Piece,
} from "./model";
import { SINGLE_SLOT_ROLES } from "./taxonomy";

type CommandOf<Type extends Command["type"]> = Extract<Command, { readonly type: Type }>;

const unchanged = (board: Board): Applied => ({ board, events: [] }),
  // A command's optional fields without the ones left undefined.
  defined = <Value extends object>(value: Value): Partial<Value> =>
    Object.fromEntries(
      Object.entries(value).filter(([, field]) => field !== undefined),
    ) as Partial<Value>,
  sameList = (first: readonly unknown[], second: readonly unknown[]): boolean =>
    first.length === second.length &&
    first.every((item: unknown, at: number) => item === second[at]),
  sameRecord = (first: object, second: object): boolean => {
    const left = Object.entries(first),
      right = second as Readonly<Record<string, unknown>>;
    return (
      left.length === Object.keys(second).length &&
      left.every(([key, value]) =>
        Array.isArray(value)
          ? Array.isArray(right[key]) && JSON.stringify(value) === JSON.stringify(right[key])
          : value === right[key],
      )
    );
  },
  unique = (ids: readonly string[]): readonly string[] => [...new Set(ids)],
  // Slots of known pieces; one slot for each single-slot role, the later wins.
  cleanSlots = (board: Board, slots: readonly OutfitSlot[]): readonly OutfitSlot[] => {
    const kept: OutfitSlot[] = [];
    for (const slot of slots) {
      if (board.pieces[slot.pieceId]) {
        const at = kept.findIndex((other: OutfitSlot) => other.role === slot.role);
        if (at !== -1 && SINGLE_SLOT_ROLES.includes(slot.role)) {
          kept.splice(at, 1);
        }
        if (
          !kept.some(
            (other: OutfitSlot) => other.role === slot.role && other.pieceId === slot.pieceId,
          )
        ) {
          kept.push({ role: slot.role, pieceId: slot.pieceId });
        }
      }
    }
    return kept;
  },
  withCapsules = (board: Board, capsules: readonly Capsule[]): Board => ({ ...board, capsules }),
  withOutfits = (board: Board, outfits: readonly Outfit[]): Board => ({ ...board, outfits }),
  // Fields that hold "" to mean "remove" are dropped from the piece here.
  buildPiece = (base: Piece, change: Partial<PieceFields>): Piece => {
    const { swatch, photoId, ...rest } = { ...base, ...defined(change) };
    return {
      ...rest,
      ...(swatch ? { swatch } : {}),
      ...(photoId ? { photoId } : {}),
    };
  };

const pieceAdd = (board: Board, command: CommandOf<"piece.add">): Applied => {
    const { type: _type, id, ...fields } = command,
      name = command.name.trim();
    if (name === "" || board.pieces[id] || id === "") {
      return unchanged(board);
    }
    const piece = buildPiece(
      {
        id,
        name,
        category: command.category,
        subcategory: "",
        colour: "",
        seasons: [],
        occasions: [],
        status: "owned",
        description: "",
        notes: "",
      },
      { ...fields, name },
    );
    return {
      board: {
        ...board,
        pieces: { ...board.pieces, [id]: piece },
        pieceOrder: [...board.pieceOrder, id],
      },
      events: [{ type: "piece.added", piece }],
    };
  },
  pieceEdit = (board: Board, command: CommandOf<"piece.edit">): Applied => {
    const before = board.pieces[command.id];
    if (!before) {
      return unchanged(board);
    }
    const { type: _type, id, ...fields } = command,
      change = defined(fields);
    if (change.name !== undefined) {
      change.name = change.name.trim();
      if (change.name === "") {
        return unchanged(board);
      }
    }
    const piece = buildPiece(before, change);
    if (sameRecord(piece, before)) {
      return unchanged(board);
    }
    return {
      board: { ...board, pieces: { ...board.pieces, [id]: piece } },
      events: [{ type: "piece.edited", piece, before }],
    };
  },
  // Out of the wardrobe, every capsule, and every outfit slot.
  pieceRemove = (board: Board, command: CommandOf<"piece.remove">): Applied => {
    const piece = board.pieces[command.id];
    if (!piece) {
      return unchanged(board);
    }
    const events: CapsuleEvent[] = [{ type: "piece.removed", piece }],
      { [command.id]: _gone, ...pieces } = board.pieces,
      capsules = board.capsules.map((capsule: Capsule) => {
        if (!capsule.pieceIds.includes(command.id)) {
          return capsule;
        }
        const next = {
          ...capsule,
          pieceIds: capsule.pieceIds.filter((id: string) => id !== command.id),
        };
        events.push({ type: "capsule.edited", capsule: next, before: capsule });
        return next;
      }),
      outfits = board.outfits.map((outfit: Outfit) => {
        if (!outfit.slots.some((slot: OutfitSlot) => slot.pieceId === command.id)) {
          return outfit;
        }
        const next = {
          ...outfit,
          slots: outfit.slots.filter((slot: OutfitSlot) => slot.pieceId !== command.id),
        };
        events.push({ type: "outfit.edited", outfit: next, before: outfit });
        return next;
      });
    return {
      board: {
        ...board,
        pieces,
        pieceOrder: board.pieceOrder.filter((id: string) => id !== command.id),
        capsules,
        outfits,
      },
      events,
    };
  },
  capsuleAdd = (board: Board, command: CommandOf<"capsule.add">): Applied => {
    const name = command.name.trim();
    if (name === "" || command.id === "" || capsuleById(board, command.id)) {
      return unchanged(board);
    }
    const capsule: Capsule = {
      id: command.id,
      name,
      season: command.season ?? "",
      notes: command.notes ?? "",
      pieceIds: unique(command.pieceIds ?? []).filter((id: string) => board.pieces[id]),
    };
    return {
      board: withCapsules(board, [...board.capsules, capsule]),
      events: [{ type: "capsule.added", capsule }],
    };
  },
  capsuleEdit = (board: Board, command: CommandOf<"capsule.edit">): Applied => {
    const before = capsuleById(board, command.id);
    if (!before) {
      return unchanged(board);
    }
    const { type: _type, id, ...fields } = command,
      change = defined(fields),
      name = change.name === undefined ? before.name : change.name.trim();
    if (name === "") {
      return unchanged(board);
    }
    const capsule: Capsule = { ...before, ...change, name };
    if (sameRecord(capsule, before)) {
      return unchanged(board);
    }
    return {
      board: withCapsules(
        board,
        board.capsules.map((other: Capsule) => (other.id === id ? capsule : other)),
      ),
      events: [{ type: "capsule.edited", capsule, before }],
    };
  },
  // Its outfits stay and lose their capsule.
  capsuleRemove = (board: Board, command: CommandOf<"capsule.remove">): Applied => {
    const capsule = capsuleById(board, command.id);
    if (!capsule) {
      return unchanged(board);
    }
    const events: CapsuleEvent[] = [{ type: "capsule.removed", capsule }],
      outfits = board.outfits.map((outfit: Outfit) => {
        if (outfit.capsuleId !== command.id) {
          return outfit;
        }
        const { capsuleId: _capsuleId, ...next } = outfit;
        events.push({ type: "outfit.edited", outfit: next, before: outfit });
        return next;
      });
    return {
      board: {
        ...board,
        capsules: board.capsules.filter((other: Capsule) => other.id !== command.id),
        outfits,
      },
      events,
    };
  },
  setCapsulePieces = (board: Board, capsule: Capsule, pieceIds: readonly string[]): Applied => {
    if (sameList(pieceIds, capsule.pieceIds)) {
      return unchanged(board);
    }
    const next = { ...capsule, pieceIds };
    return {
      board: withCapsules(
        board,
        board.capsules.map((other: Capsule) => (other.id === capsule.id ? next : other)),
      ),
      events: [{ type: "capsule.edited", capsule: next, before: capsule }],
    };
  },
  capsuleAddPiece = (board: Board, command: CommandOf<"capsule.addPiece">): Applied => {
    const capsule = capsuleById(board, command.capsuleId);
    if (!capsule || !board.pieces[command.pieceId]) {
      return unchanged(board);
    }
    const rest = capsule.pieceIds.filter((id: string) => id !== command.pieceId),
      at = Math.min(rest.length, Math.max(0, Math.trunc(command.index ?? rest.length)));
    return setCapsulePieces(board, capsule, [
      ...rest.slice(0, at),
      command.pieceId,
      ...rest.slice(at),
    ]);
  },
  capsuleRemovePiece = (board: Board, command: CommandOf<"capsule.removePiece">): Applied => {
    const capsule = capsuleById(board, command.capsuleId);
    return capsule
      ? setCapsulePieces(
          board,
          capsule,
          capsule.pieceIds.filter((id: string) => id !== command.pieceId),
        )
      : unchanged(board);
  },
  // A capsule id the board does not have is dropped.
  buildOutfit = (board: Board, base: Outfit, change: Partial<OutfitFields>): Outfit => {
    const { capsuleId, slots, ...rest } = { ...base, ...defined(change) },
      known = capsuleId ? capsuleById(board, capsuleId) : undefined;
    return { ...rest, ...(known ? { capsuleId } : {}), slots: cleanSlots(board, slots) };
  },
  outfitAdd = (board: Board, command: CommandOf<"outfit.add">): Applied => {
    const { type: _type, id, ...fields } = command,
      name = command.name.trim();
    if (name === "" || id === "" || outfitById(board, id)) {
      return unchanged(board);
    }
    const outfit = buildOutfit(
      board,
      {
        id,
        name,
        slots: [],
        stylingFormula: "",
        description: "",
        occasions: [],
        seasons: [],
        source: "",
        status: "draft",
        notes: "",
      },
      { ...fields, name },
    );
    return {
      board: withOutfits(board, [...board.outfits, outfit]),
      events: [{ type: "outfit.added", outfit }],
    };
  },
  outfitEdit = (board: Board, command: CommandOf<"outfit.edit">): Applied => {
    const before = outfitById(board, command.id);
    if (!before) {
      return unchanged(board);
    }
    const { type: _type, id, ...fields } = command,
      change = defined(fields);
    if (change.name !== undefined) {
      change.name = change.name.trim();
      if (change.name === "") {
        return unchanged(board);
      }
    }
    // "" detaches; an unknown capsule leaves the outfit as it was.
    if (
      change.capsuleId !== undefined &&
      change.capsuleId !== "" &&
      !capsuleById(board, change.capsuleId)
    ) {
      change.capsuleId = before.capsuleId ?? "";
    }
    const outfit = buildOutfit(board, before, change);
    if (sameRecord(outfit, before)) {
      return unchanged(board);
    }
    return {
      board: withOutfits(
        board,
        board.outfits.map((other: Outfit) => (other.id === id ? outfit : other)),
      ),
      events: [{ type: "outfit.edited", outfit, before }],
    };
  },
  outfitRemove = (board: Board, command: CommandOf<"outfit.remove">): Applied => {
    const outfit = outfitById(board, command.id);
    return outfit
      ? {
          board: withOutfits(
            board,
            board.outfits.filter((other: Outfit) => other.id !== command.id),
          ),
          events: [{ type: "outfit.removed", outfit }],
        }
      : unchanged(board);
  };

export const apply = (board: Board, command: Command): Applied => {
  switch (command.type) {
    case "piece.add": {
      return pieceAdd(board, command);
    }
    case "piece.edit": {
      return pieceEdit(board, command);
    }
    case "piece.remove": {
      return pieceRemove(board, command);
    }
    case "capsule.add": {
      return capsuleAdd(board, command);
    }
    case "capsule.edit": {
      return capsuleEdit(board, command);
    }
    case "capsule.remove": {
      return capsuleRemove(board, command);
    }
    case "capsule.addPiece": {
      return capsuleAddPiece(board, command);
    }
    case "capsule.removePiece": {
      return capsuleRemovePiece(board, command);
    }
    case "outfit.add": {
      return outfitAdd(board, command);
    }
    case "outfit.edit": {
      return outfitEdit(board, command);
    }
    case "outfit.remove": {
      return outfitRemove(board, command);
    }
    case "board.load": {
      return command.board === board
        ? unchanged(board)
        : { board: command.board, events: [{ type: "board.loaded" }] };
    }
  }
};
