/* eslint-disable one-var, sort-vars, no-ternary, no-magic-numbers, max-statements, no-inline-comments, prefer-destructuring, func-style -- House style for small helpers and tests. */
// The outfit draft: the prompt asks for keys, and the answer is kept only as far as it is real.
import assert from "node:assert/strict";
import { test } from "vite-plus/test";
import type { Board, Piece } from "../core/model";
import { createBoard } from "../core/model";
import { answerFor } from "./scripted-model";
import { outfitFromAnswer, outfitPrompt } from "./draft-outfit";

const piece = (id: string, name: string, category: Piece["category"], sub: string): Piece => ({
    id,
    name,
    category,
    subcategory: sub,
    colour: "",
    seasons: [],
    occasions: [],
    status: "owned",
    description: "",
    notes: "",
  }),
  pieces = [
    piece("a", "Burgundy shirt", "tops", "Shirt"),
    piece("b", "Grey T-shirt", "tops", "T-shirt"),
    piece("c", "Black trousers", "bottoms", "Trousers"),
    piece("d", "Black loafers", "shoes", "Loafers"),
    piece("e", "Black watch", "accessories", "Watch"),
    piece("f", "Red dress", "dresses", "Casual"),
  ],
  board: Board = {
    ...createBoard(),
    pieces: Object.fromEntries(pieces.map((one) => [one.id, one])),
    pieceOrder: pieces.map((one) => one.id),
  },
  idOf = { w1: "a", w2: "b", w3: "c", w4: "d", w5: "e", w6: "f" },
  text = pieces
    .map((one, index) => `w${index + 1} | ${one.name} | ${one.category} | | | | owned`)
    .join("\n");

test("the prompt carries the catalogue and the request", () => {
  const { system, prompt } = outfitPrompt({ text }, "Dinner, no jacket");
  assert.match(system, /only with the keys/u);
  assert.match(prompt, /w1 \| Burgundy shirt/u);
  assert.match(prompt, /Request: Dinner, no jacket/u);
});

test("only real keys are kept, once, in role order", () => {
  const draft = outfitFromAnswer("w4, w3 ,w1,w1,w9", { idOf }, board);
  assert.deepEqual(
    draft.slots.map((slot) => `${slot.role}:${slot.pieceId}`),
    ["top:a", "bottom:c", "shoes:d"],
  );
  assert.deepEqual(draft.unknownKeys, ["w9"]);
  assert.deepEqual(draft.missing, []);
});

test("a second piece for a single slot is dropped, and what is missing is reported", () => {
  const draft = outfitFromAnswer("W1 and w2, w5", { idOf }, board);
  assert.deepEqual(draft.dropped, ["b"]);
  assert.deepEqual(
    draft.slots.map((slot) => slot.pieceId),
    ["a", "e"],
  );
  assert.deepEqual(draft.missing, ["bottom", "shoes"]);
});

test("a dress fills top and bottom; nothing is added", () => {
  const draft = outfitFromAnswer("w6", { idOf }, board);
  assert.deepEqual(draft.missing, ["shoes"]);
  assert.equal(draft.slots.length, 1);
});

test("the demo script finds its pieces in the catalogue lines", () => {
  const { prompt } = outfitPrompt({ text: text.replace("w1 |", "w7 |") }, ""),
    answer = answerFor("draft-outfit", [{ role: "user", content: prompt }]);
  assert.equal(answer, "w7,w3,w4");
});
