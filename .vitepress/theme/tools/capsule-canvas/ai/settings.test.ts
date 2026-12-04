/* eslint-disable one-var, sort-vars -- Fixtures first, then the tests in order. */
// The model settings: what is saved reads back equal, a key is saved only on
// Request, the Demo starts without replacing a chosen model.
import assert from "node:assert/strict";
import { test } from "vite-plus/test";
import {
  addDemoProvider,
  addModel,
  addProvider,
  activeModel,
  EMPTY_SETTINGS,
  keepKeys,
  needsKey,
  parseSettings,
  removeProvider,
  serializeSettings,
  setActive,
  STORAGE_KEY,
} from "./settings";

const ollama = {
    id: "p1",
    kind: "ollama" as const,
    name: "Ollama (local)",
    baseURL: "http://localhost:11434/v1",
    models: [],
  },
  openai = {
    id: "p2",
    kind: "openai" as const,
    name: "OpenAI",
    baseURL: "https://api.openai.com/v1",
    models: [],
    apiKey: "sk-secret",
  };

test("settings use the capsule-planner storage key", () => {
  assert.equal(STORAGE_KEY, "capsule-planner:model-settings");
});

test("saved settings read back equal", () => {
  let settings = addProvider(EMPTY_SETTINGS, ollama);
  settings = addModel(settings, "p1", { id: "gemma", name: "Gemma", outputTokens: 800 });
  assert.deepEqual(parseSettings(serializeSettings(settings)), settings);
  assert.equal(activeModel(settings)?.model.id, "gemma");
});

test("a key is saved only when the person asks to remember it", () => {
  const settings = addProvider(EMPTY_SETTINGS, openai);
  assert.ok(!serializeSettings(settings).includes("sk-secret"));
  assert.equal(needsKey(parseSettings(serializeSettings(settings)).providers[0]), true);
  const kept = addProvider(EMPTY_SETTINGS, { ...openai, rememberKey: true });
  assert.ok(serializeSettings(kept).includes("sk-secret"));
  // A key in memory survives a reload of the stored settings.
  const loaded = keepKeys(parseSettings(serializeSettings(settings)), settings);
  assert.equal(loaded.providers[0]?.apiKey, "sk-secret");
});

test("the Demo never replaces a chosen model, and removing a provider clears the choice", () => {
  let settings = addModel(addProvider(EMPTY_SETTINGS, ollama), "p1", {
    id: "gemma",
    name: "Gemma",
  });
  settings = addDemoProvider(settings, "demo");
  assert.equal(activeModel(settings)?.model.id, "gemma");
  settings = setActive(settings, { provider: "demo", model: "scripted" });
  assert.equal(activeModel(settings)?.provider.kind, "demo");
  assert.equal(activeModel(removeProvider(settings, "demo")), undefined);
});

test("garbage reads as empty settings", () => {
  assert.deepEqual(parseSettings("not json"), EMPTY_SETTINGS);
  assert.deepEqual(parseSettings(null), EMPTY_SETTINGS);
});
