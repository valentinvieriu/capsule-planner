/* eslint-disable no-magic-numbers, max-statements, id-length, one-var, sort-vars, max-lines -- Fixture numbers and ids; each test builds a board, then checks it in order. */
import assert from "node:assert/strict";
import { test } from "vite-plus/test";
import { catalogue, capsuleText } from "./catalogue";
import { capsuleCounts, capsuleGaps, capsulePalette, gapText, outfitGaps } from "./checks";
import { parseBoard, parseExport, remapPhotoIds, serializeBoard, serializeExport } from "./codec";
import type { Command } from "./commands";
import { createExampleBoard, EXAMPLE_CAPSULE_ID, examplePhotoPieceId } from "./example";
import { emptyFilters, facetOptions, groupPieces, matchesFilters, matchesSearch } from "./filters";
import { type Board, createBoard, piecesOfOutfit } from "./model";
import { memoryPhotoStore, prunePhotos } from "./photos";
import { apply } from "./reducer";
import { createSession } from "./session";
import { createBoardStorage, STORAGE_KEY } from "./storage";
import { createStore } from "./store";

const run = (board: Board, ...commands: readonly Command[]): Board =>
    commands.reduce((next: Board, command: Command) => apply(next, command).board, board),
  piece = (id: string, name = id): Command => ({ type: "piece.add", id, name, category: "tops" }),
  map = (entries: Record<string, string>) => ({
    getItem: (key: string) => entries[key] ?? null,
    setItem: (key: string, value: string) => {
      entries[key] = value;
    },
    removeItem: (key: string) => {
      delete entries[key];
    },
  });

test("pieces: names are trimmed, an empty name or a duplicate id changes nothing", () => {
  const board = run(createBoard(), piece("a", "  Shirt "));
  assert.equal(board.pieces.a?.name, "Shirt");
  assert.equal(board.pieces.a?.status, "owned");
  assert.deepEqual(board.pieceOrder, ["a"]);
  assert.equal(apply(board, piece("a", "Again")).events.length, 0);
  assert.equal(apply(board, piece("b", "  ")).events.length, 0);
  assert.equal(apply(board, { type: "piece.edit", id: "a", name: "Shirt" }).events.length, 0);
  assert.equal(apply(board, { type: "piece.edit", id: "a", name: " " }).events.length, 0);
  const edited = run(board, { type: "piece.edit", id: "a", swatch: "#fff", photoId: "p1" });
  assert.equal(edited.pieces.a?.swatch, "#fff");
  const cleared = run(edited, { type: "piece.edit", id: "a", swatch: "", photoId: "" });
  assert.equal("swatch" in (cleared.pieces.a ?? {}), false);
  assert.equal("photoId" in (cleared.pieces.a ?? {}), false);
});

test("piece.remove cascades out of capsules and outfit slots; capsule.remove detaches outfits", () => {
  const board = run(
    createBoard(),
    piece("a"),
    piece("b"),
    { type: "capsule.add", id: "c", name: "C", pieceIds: ["a", "b", "ghost"] },
    {
      type: "outfit.add",
      id: "o",
      name: "O",
      capsuleId: "c",
      slots: [
        { role: "top", pieceId: "a" },
        { role: "accessories", pieceId: "b" },
      ],
    },
  );
  assert.deepEqual(board.capsules[0]?.pieceIds, ["a", "b"]);
  const result = apply(board, { type: "piece.remove", id: "a" });
  assert.deepEqual(result.board.capsules[0]?.pieceIds, ["b"]);
  assert.deepEqual(result.board.outfits[0]?.slots, [{ role: "accessories", pieceId: "b" }]);
  assert.deepEqual(
    result.events.map((event) => event.type),
    ["piece.removed", "capsule.edited", "outfit.edited"],
  );
  assert.deepEqual(result.board.pieceOrder, ["b"]);
  const detached = run(board, { type: "capsule.remove", id: "c" });
  assert.equal(detached.outfits.length, 1);
  assert.equal(detached.outfits[0]?.capsuleId, undefined);
  assert.equal(apply(board, { type: "piece.remove", id: "nope" }).events.length, 0);
});

test("capsule.addPiece ignores unknown pieces and moves a member", () => {
  const board = run(createBoard(), piece("a"), piece("b"), piece("c"), {
    type: "capsule.add",
    id: "k",
    name: "K",
    pieceIds: ["a", "b"],
  });
  assert.equal(
    apply(board, { type: "capsule.addPiece", capsuleId: "k", pieceId: "x" }).events.length,
    0,
  );
  assert.equal(
    apply(board, { type: "capsule.addPiece", capsuleId: "k", pieceId: "b" }).events.length,
    0,
  );
  const moved = run(board, { type: "capsule.addPiece", capsuleId: "k", pieceId: "b", index: 0 });
  assert.deepEqual(moved.capsules[0]?.pieceIds, ["b", "a"]);
  const added = run(moved, { type: "capsule.addPiece", capsuleId: "k", pieceId: "c", index: 1 });
  assert.deepEqual(added.capsules[0]?.pieceIds, ["b", "c", "a"]);
  assert.deepEqual(
    run(added, { type: "capsule.removePiece", capsuleId: "k", pieceId: "c" }).capsules[0]?.pieceIds,
    ["b", "a"],
  );
});

test("outfit slots: one per single-slot role (the later wins), unknown pieces dropped", () => {
  const board = run(createBoard(), piece("a"), piece("b"), piece("w"), {
    type: "outfit.add",
    id: "o",
    name: " Look ",
    slots: [
      { role: "top", pieceId: "a" },
      { role: "top", pieceId: "b" },
      { role: "accessories", pieceId: "w" },
      { role: "accessories", pieceId: "a" },
      { role: "shoes", pieceId: "gone" },
    ],
  });
  assert.equal(board.outfits[0]?.name, "Look");
  assert.deepEqual(board.outfits[0]?.slots, [
    { role: "top", pieceId: "b" },
    { role: "accessories", pieceId: "w" },
    { role: "accessories", pieceId: "a" },
  ]);
  assert.equal(apply(board, { type: "outfit.add", id: "p", name: "" }).events.length, 0);
  const attached = run(
    board,
    { type: "capsule.add", id: "k", name: "K" },
    {
      type: "outfit.edit",
      id: "o",
      capsuleId: "k",
    },
  );
  assert.equal(attached.outfits[0]?.capsuleId, "k");
  assert.equal(
    run(attached, { type: "outfit.edit", id: "o", capsuleId: "" }).outfits[0]?.capsuleId,
    undefined,
  );
  assert.equal(
    apply(attached, { type: "outfit.edit", id: "o", capsuleId: "nope" }).events.length,
    0,
  );
});

test("the store refuses agents, and undo works for a person", () => {
  const store = createStore({ board: createBoard() });
  assert.equal(store.dispatch(piece("a"), { actor: "agent" }), false);
  assert.equal(store.getBoard().pieceOrder.length, 0);
  assert.equal(store.dispatch(piece("a")), true);
  assert.equal(store.undo("agent"), false);
  assert.equal(store.load(createExampleBoard(), "agent"), false);
  assert.equal(store.undo(), true);
  assert.equal(store.getBoard().pieceOrder.length, 0);
});

test("storage and export round trip; old and broken data is ignored, odd values repaired", () => {
  const board = createExampleBoard(),
    entries: Record<string, string> = {},
    storage = createBoardStorage(map(entries));
  assert.equal(storage.load(), undefined);
  assert.equal(storage.save(board), true);
  assert.ok(entries[STORAGE_KEY]);
  assert.deepEqual(storage.load(), board);
  assert.deepEqual(parseBoard(serializeBoard(board)), board);
  const exported = parseExport(
    serializeExport(board, { p1: "data:image/png;base64,AAAA", bad: "x" }),
  );
  assert.deepEqual(exported?.board, board);
  assert.deepEqual(exported?.photos, { p1: "data:image/png;base64,AAAA" });
  assert.equal(parseExport("nope"), undefined);
  assert.equal(parseBoard(JSON.stringify({ version: 1, capsule: {}, pieces: {} })), undefined);
  const repaired = parseBoard(
    JSON.stringify({
      version: 2,
      pieces: {
        a: {
          name: "A",
          category: "tops",
          colour: "Mauve",
          seasons: ["Summer", "Monsoon"],
          occasions: ["Brunch"],
        },
        b: { name: "B", category: "hats" },
      },
      capsules: [{ id: "k", name: "K", pieceIds: ["a", "b", "zz"] }],
      outfits: [
        {
          id: "o",
          name: "O",
          capsuleId: "none",
          slots: [
            { role: "cape", pieceId: "a" },
            { role: "top", pieceId: "a" },
          ],
        },
      ],
    }),
  );
  assert.equal(repaired?.pieces.a?.colour, "");
  assert.deepEqual(repaired?.pieces.a?.seasons, ["Summer"]);
  assert.deepEqual(repaired?.pieces.a?.occasions, []);
  assert.equal(repaired?.pieces.b, undefined);
  assert.deepEqual(repaired?.capsules[0]?.pieceIds, ["a"]);
  assert.equal(repaired?.outfits[0]?.capsuleId, undefined);
  assert.deepEqual(repaired?.outfits[0]?.slots, [{ role: "top", pieceId: "a" }]);
});

test("the session: demo, clear, import, undo", () => {
  const entries: Record<string, string> = {},
    session = createSession({ storage: createBoardStorage(map(entries)) });
  session.startDemo();
  assert.equal(session.getState().board.capsules[0]?.id, EXAMPLE_CAPSULE_ID);
  assert.ok(entries[STORAGE_KEY]);
  const json = serializeExport(session.getState().board);
  session.clear();
  assert.equal(session.getState().board.pieceOrder.length, 0);
  assert.equal(session.importBoard("{"), false);
  assert.equal(session.importBoard(json), true);
  assert.equal(session.getState().board.outfits.length, 3);
  assert.equal(session.undo(), true);
  assert.equal(session.getState().board.pieceOrder.length, 0);
});

test("filters: search, facets, grouping", () => {
  const board = createExampleBoard(),
    pieces = board.pieceOrder.map((id) => board.pieces[id]);
  assert.deepEqual(
    facetOptions(pieces, "category").map((o) => o.value),
    ["Tops", "Bottoms", "Outerwear", "Shoes", "Accessories"],
  );
  assert.equal(facetOptions(pieces, "category")[0]?.count, 6);
  const navyOrBlack = { ...emptyFilters(), colour: ["Navy", "Black"], category: ["Tops"] };
  assert.deepEqual(
    pieces.filter((p) => matchesFilters(p, navyOrBlack)).map((p) => p.name),
    ["Navy oxford shirt", "Black shirt"],
  );
  assert.equal(pieces.filter((p) => matchesFilters(p, emptyFilters())).length, 16);
  assert.deepEqual(
    pieces.filter((p) => matchesSearch(p, "LOAFERS black")).map((p) => p.name),
    ["Black loafers"],
  );
  assert.equal(
    pieces.filter((p) => matchesFilters(p, { ...emptyFilters(), status: ["Wishlist"] })).length,
    1,
  );
  assert.deepEqual(
    groupPieces(pieces, "category").map((g) => g.label),
    ["Tops", "Bottoms", "Outerwear", "Shoes", "Accessories"],
  );
  const bySeason = groupPieces([{ ...pieces[0], seasons: [] }, ...pieces.slice(1, 3)], "season");
  assert.equal(bySeason.at(-1)?.label, "Unspecified");
});

test("checks on the example: the gaps, the counts, the palette", () => {
  const board = createExampleBoard(),
    gaps = capsuleGaps(board, EXAMPLE_CAPSULE_ID),
    texts = gaps.map((gap) => gapText(board, gap));
  assert.deepEqual(
    gaps.filter((gap) => gap.kind === "unusedPiece").map((gap) => board.pieces[gap.pieceId]?.name),
    ["Burgundy shirt", "Grey T-shirt", "White shirt", "Navy bomber jacket"],
  );
  assert.deepEqual(
    gaps.filter((gap) => gap.kind === "toGet").map((gap) => board.pieces[gap.pieceId]?.name),
    ["Brown loafers"],
  );
  assert.equal(gaps.length, 5);
  assert.ok(texts.includes("Brown loafers is still to get."));
  // Owned only: 6 tops × 3 bottoms × 2 shoes. Brown loafers (to get) add nothing.
  assert.deepEqual(capsuleCounts(board, EXAMPLE_CAPSULE_ID), {
    pieces: 13,
    toGet: 1,
    outfits: 3,
    combinations: 36,
  });
  assert.equal(capsulePalette(board, EXAMPLE_CAPSULE_ID)[0]?.colour, "Black");
  assert.deepEqual(outfitGaps(board, "office-day"), []);
  const bare = run(board, {
    type: "outfit.add",
    id: "x",
    name: "X",
    capsuleId: EXAMPLE_CAPSULE_ID,
    slots: [{ role: "top", pieceId: "light-jeans" }],
  });
  assert.deepEqual(
    outfitGaps(bare, "x").map((gap) => gap.kind),
    ["missingRole", "missingRole", "outsidePiece"],
  );
  assert.ok(capsuleGaps(bare, EXAMPLE_CAPSULE_ID).some((gap) => gap.kind === "outsidePiece"));
  const empty = run(createBoard(), { type: "capsule.add", id: "e", name: "E" });
  assert.equal(capsuleCounts(empty, "e").combinations, 0);
  assert.equal(capsuleGaps(empty, "e").length, 3);
});

test("the catalogue and the capsule text", () => {
  const board = createExampleBoard(),
    { text, keyOf, idOf } = catalogue(board, [
      "navy-oxford",
      "ghost",
      "brown-loafers",
      "navy-oxford",
    ]);
  assert.equal(
    text,
    "w1 | Navy oxford shirt | Tops / Shirt | Navy | Spring, Fall | Work, Casual | owned\nw2 | Brown loafers | Shoes / Loafers | Brown | Spring, Fall | Work, Casual | wishlist",
  );
  assert.equal(keyOf["brown-loafers"], "w2");
  assert.equal(idOf.w1, "navy-oxford");
  const about = capsuleText(board, EXAMPLE_CAPSULE_ID);
  assert.ok(about.startsWith("Capsule: Everyday capsule (Spring 2027)"));
  assert.ok(
    about.includes(
      "- Office day (ready): top: Navy oxford shirt; bottom: Grey trousers; shoes: White sneakers",
    ),
  );
  assert.ok(about.includes("13 pieces, 1 to get, 3 outfits, 36 combinations"));
  assert.ok(about.includes("- Burgundy shirt is in Everyday capsule but in none of its outfits."));
  assert.equal(capsuleText(board, "nope"), "");
});

test("prunePhotos removes only photos no piece uses", async () => {
  const store = memoryPhotoStore(),
    kept = await store.put(new Blob(["a"])),
    stale = await store.put(new Blob(["b"])),
    board = run(createBoard(), {
      type: "piece.add",
      id: "a",
      name: "A",
      category: "tops",
      photoId: kept,
    });
  assert.equal(await prunePhotos(store, board), 1);
  assert.deepEqual(await store.ids(), [kept]);
  assert.equal(await store.get(stale), undefined);
});

test("example photo ids map to piece ids; anything else maps to nothing", () => {
  const board = createExampleBoard(),
    [first] = Object.values(board.pieces);
  assert.equal(examplePhotoPieceId(first?.photoId ?? ""), first?.id);
  assert.notEqual(first?.photoId, undefined);
  assert.equal(examplePhotoPieceId("0b9e6f1c-7a52-4a4e-9a56-3d2f6a1c8e11"), undefined);
  assert.equal(examplePhotoPieceId("example:no-such-piece"), undefined);
});

test("piecesOfOutfit reads roles in order and skips missing pieces", () => {
  const board = run(createBoard(), piece("shoes"), piece("top"), {
      type: "outfit.add",
      id: "o",
      name: "O",
      slots: [
        { role: "shoes", pieceId: "shoes" },
        { role: "top", pieceId: "top" },
      ],
    }),
    [outfit] = board.outfits;
  if (outfit === undefined) {
    throw new Error("the outfit was not added");
  }
  assert.deepEqual(
    piecesOfOutfit(board, outfit).map((each) => each.id),
    ["top", "shoes"],
  );
  // A slot whose piece was removed from the board is skipped.
  const stale = {
    ...outfit,
    slots: [...outfit.slots, { role: "bottom" as const, pieceId: "gone" }],
  };
  assert.equal(piecesOfOutfit(board, stale).length, 2);
});

test("remapPhotoIds follows renamed photos, keeps bundled ids, drops the rest", () => {
  const board = run(createBoard(), piece("a"), piece("b"), piece("c"), piece("d")),
    ids: Record<string, string | undefined> = { a: "old", b: "example:x", c: "lost" },
    withPhotos: Board = {
      ...board,
      pieces: Object.fromEntries(
        Object.entries(board.pieces).map(([key, each]) => [key, { ...each, photoId: ids[key] }]),
      ),
    },
    out = remapPhotoIds(withPhotos, { old: "new" }, (id) => id.startsWith("example:"));
  assert.equal(out.pieces.a?.photoId, "new");
  assert.equal(out.pieces.b?.photoId, "example:x");
  assert.equal(out.pieces.c?.photoId, undefined);
  assert.equal(out.pieces.d?.photoId, undefined);
});
