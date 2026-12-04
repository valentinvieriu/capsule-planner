/* eslint-disable one-var, sort-vars, no-ternary, no-magic-numbers, max-statements, no-inline-comments, prefer-destructuring, func-style -- House style for small helpers and tests. */
// The outfit draft with the Demo provider and with no model.
import assert from "node:assert/strict";
import { test } from "vite-plus/test";
import { useSettingsFrom } from "../ai/ask";
import { addDemoProvider, EMPTY_SETTINGS } from "../ai/settings";
import { createExampleBoard, EXAMPLE_CAPSULE_ID } from "../core/example";
import { createBoard } from "../core/model";
import { ownedPieceIds, useOutfitDraft } from "./use-outfit-draft";

test("an empty wardrobe has nothing to suggest from", async () => {
  useSettingsFrom(() => addDemoProvider(EMPTY_SETTINGS, "demo"));
  const draft = useOutfitDraft(createBoard, () => {});
  await draft.run();
  assert.equal(draft.state.value, "empty");
});

test("no model: the state says so", async () => {
  useSettingsFrom(() => EMPTY_SETTINGS);
  const draft = useOutfitDraft(createExampleBoard, () => EXAMPLE_CAPSULE_ID);
  await draft.run();
  assert.equal(draft.state.value, "no-model");
  assert.equal(draft.suggestion.value, undefined);
});

test("the Demo suggests the Burgundy shirt, Black trousers, and Black loafers", async () => {
  useSettingsFrom(() => addDemoProvider(EMPTY_SETTINGS, "demo"));
  const board = createExampleBoard(),
    draft = useOutfitDraft(
      () => board,
      () => EXAMPLE_CAPSULE_ID,
    );
  await draft.run();
  assert.equal(draft.state.value, "done");
  assert.equal(draft.demo.value, true);
  const names = (draft.suggestion.value?.slots ?? []).map(
    (slot) => board.pieces[slot.pieceId]?.name,
  );
  assert.deepEqual(names, ["Burgundy shirt", "Black trousers", "Black loafers"]);
  assert.deepEqual(draft.suggestion.value?.missing, []);
  draft.discard();
  assert.equal(draft.suggestion.value, undefined);
});

test("only owned pieces are offered", () => {
  const board = createExampleBoard();
  for (const id of ownedPieceIds(board)) {
    assert.equal(board.pieces[id]?.status, "owned");
  }
});
