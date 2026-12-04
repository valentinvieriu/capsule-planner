/* eslint-disable typescript/prefer-readonly-parameter-types -- The mock model and its results are the AI SDK's own mutable types. */
// For tests: a mock model whose streamed calls play back its scripted
// `doGenerate` results, part by part. Asks stream
// (live.ts), so each test keeps its script, and `doGenerateCalls`, as it was,
// And runs through the same stream the app reads.
import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";

type Settings = NonNullable<ConstructorParameters<typeof MockLanguageModelV4>[0]>;
type Generated = Awaited<ReturnType<MockLanguageModelV4["doGenerate"]>>;
type Streamed = Awaited<ReturnType<MockLanguageModelV4["doStream"]>>;
export type StreamPart = Streamed["stream"] extends ReadableStream<infer Part> ? Part : never;

// The parts a provider would stream for one generated result.
export const partsOf = (result: Generated): StreamPart[] => {
  const parts: StreamPart[] = [{ type: "stream-start", warnings: result.warnings }];
  for (const [index, one] of result.content.entries()) {
    const id = `part-${index}`;
    if (one.type === "text") {
      parts.push(
        { type: "text-start", id },
        { type: "text-delta", id, delta: one.text },
        { type: "text-end", id },
      );
    } else if (one.type === "reasoning") {
      parts.push(
        { type: "reasoning-start", id },
        { type: "reasoning-delta", id, delta: one.text },
        { type: "reasoning-end", id },
      );
    } else if (one.type === "tool-call") {
      parts.push(one);
    } else {
      throw new Error(`The test model does not stream "${one.type}" content.`);
    }
  }
  parts.push({ type: "finish", finishReason: result.finishReason, usage: result.usage });
  return parts;
};

// A stream of the given parts, as a provider's `doStream` returns it.
export const streamOf = (parts: readonly StreamPart[]): Streamed => ({
  stream: simulateReadableStream({
    chunks: [...parts],
    initialDelayInMs: null,
    chunkDelayInMs: null,
  }),
});

export const mockModel = ({ doGenerate }: Pick<Settings, "doGenerate">): MockLanguageModelV4 => {
  const model: MockLanguageModelV4 = new MockLanguageModelV4({
    doGenerate,
    doStream: async (options) => streamOf(partsOf(await model.doGenerate(options))),
  });
  return model;
};
