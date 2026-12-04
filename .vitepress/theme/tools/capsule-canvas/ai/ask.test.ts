/* eslint-disable one-var, sort-vars, no-magic-numbers -- Fixtures first, then the tests in order; fixture sizes. */
// AskModel: with a test model (streamed through test-model.ts) and with the
// Demo provider's script, and what happens when no model is chosen.
import assert from "node:assert/strict";
import { test } from "vite-plus/test";
import { AskError, askModel } from "./ask";
import { SCRIPTS } from "./scripted-model";
import { addDemoProvider, EMPTY_SETTINGS } from "./settings";
import { mockModel } from "./test-model";
import type { LiveState } from "./live";

const reply = (text: string, reasoning?: string) =>
  mockModel({
    doGenerate: () =>
      Promise.resolve({
        content: [
          ...(reasoning === undefined ? [] : [{ type: "reasoning" as const, text: reasoning }]),
          { type: "text" as const, text },
        ],
        finishReason: { unified: "stop" as const, raw: "stop" },
        usage: {
          inputTokens: { total: 5, noCache: 5, cacheRead: 0, cacheWrite: 0 },
          outputTokens: { total: 7, text: 7, reasoning: 0 },
        },
        warnings: [],
      }),
  });

test("a test model's answer is streamed and returned whole", async () => {
  const seen: LiveState[] = [],
    text = await askModel(
      { system: "Ask questions.", prompt: "A capsule." },
      (live: LiveState) => {
        seen.push(live);
      },
      { model: reply("Which shirt?", "Looking.") },
    );
  assert.equal(text, "Which shirt?");
  assert.equal(seen[0]?.activity, "waiting");
  assert.ok(seen.some((live) => live.thoughts.join("") === "Looking."));
  assert.equal(seen.at(-1)?.activity, "waiting");
});

test("with no model chosen, an ask says so and sends nothing", async () => {
  await assert.rejects(
    askModel({ system: "s", prompt: "p" }, undefined, { settings: EMPTY_SETTINGS }),
    (error: unknown) => error instanceof AskError && error.kind === "no-model",
  );
});

test("the Demo plays its script, streamed, and says its thinking is scripted", async () => {
  const settings = addDemoProvider(EMPTY_SETTINGS, "demo"),
    seen: LiveState[] = [],
    text = await askModel(
      { system: "s", prompt: "p", scriptKey: "challenge-capsule" },
      (live: LiveState) => {
        seen.push(live);
      },
      { settings },
    );
  assert.equal(text, SCRIPTS["challenge-capsule"]);
  assert.equal(text.split("\n").length, 3);
  assert.ok(text.split("\n").every((line) => line.endsWith("?")));
  assert.ok(seen.some((live) => live.thoughts.join("").includes("scripted")));
});

test("the Demo can be stopped", async () => {
  const settings = addDemoProvider(EMPTY_SETTINGS, "demo"),
    controller = new AbortController();
  controller.abort();
  await assert.rejects(
    askModel({ system: "s", prompt: "p", signal: controller.signal }, undefined, { settings }),
  );
});
