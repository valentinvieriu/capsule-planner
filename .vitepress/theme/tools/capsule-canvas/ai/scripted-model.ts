/* eslint-disable no-magic-numbers, one-var, sort-vars, no-ternary -- Chunk sizes and token estimates; short choices between two values. */
// The Demo provider's script, as OpenAI-compatible responses. The browser demo
// (browser-model.ts) and the dev HTTP mock (mock-model.ts) both play it, so the
// Real SDK path, streaming, and live status run unchanged. Everything here is
// Scripted, and the app says so: the thinking says it is scripted.
//
// A script is picked by `scriptKey` (AskInput in ask.ts), sent as the
// `x-script-key` header. A request with no key, or an unknown one, gets
// DEFAULT_SCRIPT.

export const SCRIPT_HEADER = "x-script-key";
export const DEFAULT_SCRIPT = "challenge-capsule";

// The example capsule these scripts are written for.
export const SCRIPTS: Readonly<Record<string, string>> = {
  "challenge-capsule": [
    "1. The Burgundy shirt is in no outfit, and it is marked for Fall and Winter. Would you wear it this spring, and with which trousers?",
    "2. The only jacket is the Navy bomber jacket. What do you wear over the White shirt on a cold Meeting day?",
    "3. Three of the five outfits use the White sneakers. What do you wear on a wet day while the Brown loafers are still to get?",
  ].join("\n"),
};

// Scripts that read the request: they take the prompt and answer from it.
// "draft-outfit" answers with the keys of the Burgundy shirt, the Black
// Trousers, and the Black loafers it finds in the catalogue lines, so it works
// Whatever the numbering of the keys.
const DRAFT_PIECES = ["Burgundy shirt", "Black trousers", "Black loafers"];

export const draftOutfitAnswer = (prompt: string): string => {
  const keys: string[] = [];
  for (const name of DRAFT_PIECES) {
    for (const line of prompt.split("\n")) {
      const [key = "", piece = ""] = line.split("|").map((part: string) => part.trim());
      if (key !== "" && piece.toLowerCase() === name.toLowerCase()) {
        keys.push(key);
        break;
      }
    }
  }
  return keys.length === 0 ? FALLBACK_DRAFT : keys.join(",");
};

export const FALLBACK_DRAFT = "none";

const DYNAMIC: Readonly<Record<string, (prompt: string) => string>> = {
  "draft-outfit": draftOutfitAnswer,
};

export const SCRIPTED_THINKING =
  "This is a scripted demo, not a model thinking. It reads nothing you wrote: it plays a fixed set of questions for the example capsule. Connect a model in the model settings to ask about your own.";

export const FALLBACK_ANSWER =
  "The demo has a script for the example capsule only. Connect a model in the model settings to ask about your own.";

export interface ScriptedRequest {
  readonly model?: string;
  readonly stream?: boolean;
  readonly messages?: readonly { readonly role: string; readonly content: unknown }[];
}

export interface ScriptedReply {
  readonly status: number;
  readonly body: unknown;
  // The text of the answer, kept for streaming and the dev log.
  readonly text: string;
}

const textOf = (content: unknown): string => {
  if (typeof content === "string") {
    return content;
  }
  if (Array.isArray(content)) {
    return content
      .map((part: unknown) =>
        typeof part === "object" && part !== null && "text" in part && typeof part.text === "string"
          ? part.text
          : "",
      )
      .join("\n");
  }
  return "";
};

export const answerFor = (
  key: string | null | undefined,
  messages: ScriptedRequest["messages"] = [],
): string => {
  const dynamic = key === null || key === undefined ? undefined : DYNAMIC[key];
  if (dynamic !== undefined) {
    return dynamic(messages.map((message) => textOf(message.content)).join("\n"));
  }
  return SCRIPTS[key ?? DEFAULT_SCRIPT] ?? FALLBACK_ANSWER;
};

export const scriptedReply = (
  key: string | null | undefined,
  body: ScriptedRequest,
): ScriptedReply => {
  if (body.model !== "scripted") {
    return {
      status: 404,
      text: "",
      body: { error: { message: 'The demo model is "scripted".' } },
    };
  }
  const text = answerFor(key, body.messages),
    tokens = Math.round((SCRIPTED_THINKING.length + text.length) / 4);
  return {
    status: 200,
    text,
    body: {
      id: "scripted-1",
      object: "chat.completion",
      created: 0,
      model: "scripted",
      choices: [
        {
          index: 0,
          message: { role: "assistant", content: text },
          finish_reason: "stop",
        },
      ],
      usage: { prompt_tokens: 0, completion_tokens: tokens, total_tokens: tokens },
    },
  };
};

// A few words at a time, spaces kept, so the streamed text joins back exactly.
const words = (text: string): string[] => text.match(/\S+\s*|\s+/gu) ?? [];

// A reply as the server-sent events of a streamed chat completion, in the
// Shape Ollama sends: the thinking in `reasoning`, then the text, then the
// Finish and the tokens. Each string is one event.
export const streamedReply = (reply: ScriptedReply): string[] => {
  const chunk = (delta: unknown, finish?: string): string =>
      `data: ${JSON.stringify({
        id: "scripted-1",
        object: "chat.completion.chunk",
        created: 0,
        model: "scripted",
        // eslint-disable-next-line unicorn/no-null -- The wire format: no finish reason yet.
        choices: [{ index: 0, delta, finish_reason: finish ?? null }],
      })}\n\n`,
    events = [chunk({ role: "assistant", content: "" })];
  for (const word of words(SCRIPTED_THINKING)) {
    events.push(chunk({ reasoning: word }));
  }
  for (const word of words(reply.text)) {
    events.push(chunk({ content: word }));
  }
  const tokens = Math.round((SCRIPTED_THINKING.length + reply.text.length) / 4);
  events.push(
    chunk({}, "stop"),
    `data: ${JSON.stringify({
      id: "scripted-1",
      object: "chat.completion.chunk",
      created: 0,
      model: "scripted",
      choices: [],
      usage: { prompt_tokens: 0, completion_tokens: tokens, total_tokens: tokens },
    })}\n\n`,
    "data: [DONE]\n\n",
  );
  return events;
};
