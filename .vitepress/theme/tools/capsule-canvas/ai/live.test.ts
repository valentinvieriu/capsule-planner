/* eslint-disable no-magic-numbers, one-var, sort-vars, typescript/no-unsafe-type-assertion -- Fixture times and sizes; a test reads the state in order; the parts are written by hand, in the SDK's shape. */
// What <LiveStatus> shows while a model works (live.ts): only what the stream
// Says, the thinking kept in order, and the tokens so far.
import assert from "node:assert/strict";
import { test } from "vite-plus/test";
import type { TextStreamPart, ToolSet } from "ai";
import { type LiveState, THINKING_KEPT, trackLive } from "./live";

type Part = TextStreamPart<ToolSet>;

const part = (value: Readonly<Record<string, unknown>>): Part => value as unknown as Part,
  start = part({ type: "start-step" }),
  thinks = (text: string): Part => part({ type: "reasoning-delta", id: "r", text }),
  writes = (text: string): Part => part({ type: "text-delta", id: "t", text }),
  finish = (outputTokens?: number): Part => part({ type: "finish-step", usage: { outputTokens } }),
  // A tracker that tells every change at once, on a clock the test moves.
  tracked = () => {
    const seen: LiveState[] = [];
    let clock = 1000;
    const tracker = trackLive(
      (live: LiveState) => {
        seen.push(live);
      },
      () => clock,
      0,
    );
    return {
      tracker,
      seen,
      last: (): LiveState => {
        tracker.end();
        const live = seen.at(-1);
        assert.ok(live !== undefined);
        return live;
      },
      wait: (ms: number) => {
        clock += ms;
      },
    };
  };

test("an ask starts by waiting for the model, then says what the stream shows", () => {
  const { tracker, last, wait } = tracked();
  assert.equal(last().activity, "waiting");
  tracker.part(start);
  wait(4000);
  tracker.part(thinks("We need to read the capsule."));
  assert.equal(last().activity, "thinking");
  assert.equal(last().last, 5000);
  tracker.part(writes("1. Which"));
  assert.equal(last().activity, "answer");
  tracker.part(finish(120));
  assert.equal(last().activity, "waiting");
  assert.equal(last().tokens, 120);
});

test("the thinking is kept in order, one thought a call", () => {
  const { tracker, last } = tracked();
  tracker.part(start);
  tracker.part(thinks("First "));
  tracker.part(thinks("call."));
  tracker.part(finish(10));
  tracker.part(start);
  tracker.part(thinks("Second call."));
  assert.deepEqual(last().thoughts, ["First call.", "Second call."]);
});

test("tokens of a running call are estimated, and a finished one counts what the provider said", () => {
  const { tracker, last } = tracked();
  tracker.part(start);
  tracker.part(thinks("x".repeat(400)));
  assert.equal(last().tokens, 100);
  tracker.part(finish());
  assert.equal(last().tokens, 100);
  tracker.part(start);
  tracker.part(thinks("y".repeat(40)));
  tracker.part(finish(30));
  assert.equal(last().tokens, 130);
});

test("a long ramble keeps its end, within the limit", () => {
  const { tracker, last } = tracked();
  tracker.part(start);
  tracker.part(thinks("a".repeat(THINKING_KEPT)));
  tracker.part(finish(1));
  tracker.part(start);
  tracker.part(thinks("the end"));
  const kept = last().thoughts.join("");
  assert.equal(kept.length, THINKING_KEPT);
  assert.ok(kept.endsWith("the end"));
});

test("text a token at a time is told at most once in a while, and a new activity at once", async () => {
  const seen: LiveState[] = [],
    tracker = trackLive((live: LiveState) => {
      seen.push(live);
    }, Date.now);
  tracker.part(start);
  tracker.part(thinks("one"));
  const told = seen.length;
  for (let at = 0; at < 50; at += 1) {
    tracker.part(thinks(" more"));
  }
  assert.equal(seen.length, told);
  tracker.part(writes("Answer"));
  assert.equal(seen.length, told + 1);
  assert.equal(seen.at(-1)?.activity, "answer");
  tracker.part(writes(" goes on"));
  await new Promise((resolve) => {
    setTimeout(resolve, 200);
  });
  assert.equal(seen.length, told + 2);
  tracker.end();
});
