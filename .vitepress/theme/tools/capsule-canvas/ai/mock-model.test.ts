/* eslint-disable no-magic-numbers, one-var, sort-vars, typescript/no-unsafe-type-assertion -- Port 0 and fixture counts; the server comes first; a listening server's address is an AddressInfo. */
// The scripted model over HTTP (mock-model.ts), through the real SDK provider.
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { afterAll, test } from "vite-plus/test";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText } from "ai";
import { createMockModel } from "./mock-model";
import { SCRIPTS } from "./scripted-model";

const server = createMockModel({ delay: 0 });
await new Promise<void>((resolve: () => void) => {
  server.listen(0, resolve);
});
const base = `http://localhost:${(server.address() as AddressInfo).port}`,
  model = createOpenAICompatible({ name: "mock", baseURL: `${base}/v1` })("scripted");

test("it lists the scripted model", async () => {
  const body = (await (await fetch(`${base}/v1/models`)).json()) as { data: { id: string }[] };
  assert.equal(body.data[0]?.id, "scripted");
});

test("it answers with the capsule script through the SDK", async () => {
  const { text } = await generateText({ model, prompt: "Ask about my capsule." });
  assert.equal(text, SCRIPTS["challenge-capsule"]);
});

afterAll(() => {
  server.close();
});
