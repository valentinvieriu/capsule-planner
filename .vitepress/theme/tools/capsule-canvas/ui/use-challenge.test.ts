/* eslint-disable one-var, sort-vars, no-ternary, no-magic-numbers, max-statements, no-inline-comments, prefer-destructuring, func-style -- House style for small helpers and tests. */
// The challenge's state handling, with the Demo provider and with no model.
import assert from "node:assert/strict";
import { test } from "vite-plus/test";
import { useSettingsFrom } from "../ai/ask";
import { addDemoProvider, EMPTY_SETTINGS } from "../ai/settings";
import { createExampleBoard, EXAMPLE_CAPSULE_ID } from "../core/example";
import { useChallenge } from "./use-challenge";

test("no model: the state says so and nothing is stored", async () => {
  useSettingsFrom(() => EMPTY_SETTINGS);
  const challenge = useChallenge(createExampleBoard, () => EXAMPLE_CAPSULE_ID);
  await challenge.run();
  assert.equal(challenge.state.value, "no-model");
  assert.equal(challenge.answer.value, "");
});

test("the Demo provider answers with the scripted questions, marked as demo", async () => {
  useSettingsFrom(() => addDemoProvider(EMPTY_SETTINGS, "demo"));
  const challenge = useChallenge(createExampleBoard, () => EXAMPLE_CAPSULE_ID);
  await challenge.run();
  assert.equal(challenge.state.value, "done");
  assert.match(challenge.answer.value, /^1\./u);
  assert.equal(challenge.demo.value, true);
  challenge.reset();
  assert.equal(challenge.answer.value, "");
  assert.equal(challenge.state.value, "idle");
});
