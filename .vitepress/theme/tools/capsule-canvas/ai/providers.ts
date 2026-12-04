/// <reference types="vite-plus/client" />
/* eslint-disable sort-vars, one-var, no-ternary, no-magic-numbers, max-statements -- Helpers come before what uses them; the numbers are timeouts, statuses, and token limits. */
/* eslint-disable typescript/prefer-readonly-parameter-types -- fetch, RequestInit, and AbortSignal are the platform's own mutable types. */
// Talking to a provider. Two kinds of call, kept apart on purpose (plan,
// Phase 2a: connection problems should not be mixed up with SDK problems):
//
//   - The catalog and the connection check are a plain `fetch` of the
//     Provider's model list. They tell whether the browser can reach the
//     Provider at all, and which models it has.
//   - The model test, and every ask, go through the AI SDK, which loads
//     Only when first used (a dynamic import), so the app never carries it
//     Unless someone asks a model.
//
// It imports nothing from ui/: it takes settings and returns plain results.

import type { LanguageModel } from "ai";
import { type ModelSettings, type ProviderSettings, TEMPLATES, wireOf } from "./settings";
import { DEMO_MODEL_ID } from "./templates";

export interface CatalogModel {
  readonly id: string;
  readonly name?: string;
  // A text model the app can use. Embedding, image, and audio models are
  // Listed, but cannot be added.
  readonly usable: boolean;
  readonly capabilities: readonly string[];
  // Bytes on disk, from a local server that reports it.
  readonly size?: number;
  readonly parameters?: string;
}

export type FailureKind = "unreachable" | "key" | "status" | "format" | "timeout" | "stopped";

export interface Failure {
  readonly kind: FailureKind;
  readonly status?: number;
  // What the server or the browser said, for the details line.
  readonly detail: string;
}

export type Result<Value> =
  | { readonly ok: true; readonly value: Value }
  | { readonly ok: false; readonly failure: Failure };

export interface CallOptions {
  readonly fetch?: typeof fetch;
  readonly signal?: AbortSignal;
  readonly timeout?: number;
}

export interface TestReply {
  readonly ms: number;
  readonly reply: string;
}

const CATALOG_TIMEOUT = 8000,
  // A local model may need a while to load into memory on its first call.
  TEST_TIMEOUT = 180_000,
  TEST_TOKENS = 512,
  TEST_PROMPT = "Reply with one word: ready",
  // Names that mark a model that does not write text.
  NOT_TEXT =
    /embed|whisper|tts|dall-e|gpt-image|moderation|transcribe|realtime|audio|rerank|flux|stable-diffusion|z-image/iu,
  ok = <Value>(value: Value): Result<Value> => ({ ok: true, value }),
  fail = <Value>(kind: FailureKind, detail: string, status?: number): Result<Value> => ({
    ok: false,
    failure: status === undefined ? { kind, detail } : { kind, detail, status },
  }),
  isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
    typeof value === "object" && value !== null && !Array.isArray(value),
  // Ollama's own API sits beside its OpenAI-compatible one: ".../v1" → "...".
  ollamaRoot = (baseURL: string): string => baseURL.replace(/\/v1$/u, ""),
  text = (value: unknown): string => (typeof value === "string" ? value : ""),
  signalFor = (options: CallOptions, fallback: number): AbortSignal => {
    const timeout = AbortSignal.timeout(options.timeout ?? fallback);
    return options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
  },
  byUse = (one: CatalogModel, other: CatalogModel): number =>
    Number(other.usable) - Number(one.usable) || one.id.localeCompare(other.id);

// The headers a provider needs: none for a local server, the user's key for a
// Hosted one. Anthropic answers a browser only when it says so.
export const headersFor = (provider: ProviderSettings): Record<string, string> => {
  const key = provider.apiKey ?? "";
  if (provider.kind === "anthropic") {
    return {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    };
  }
  return key === "" ? {} : { authorization: `Bearer ${key}` };
};

// Why fetch threw: a timeout, a stop, or no answer at all. A TypeError from
// Fetch means the browser got no answer: the server is not running, or it
// Refused this page.
const thrown = (error: unknown, url: string): Failure => {
  if (error instanceof DOMException && error.name === "TimeoutError") {
    return { kind: "timeout", detail: url };
  }
  if (error instanceof DOMException && error.name === "AbortError") {
    return { kind: "stopped", detail: url };
  }
  return { kind: "unreachable", detail: error instanceof Error ? error.message : String(error) };
};

const send = async (
  url: string,
  init: RequestInit,
  options: CallOptions,
): Promise<Response | Failure> => {
  const run = options.fetch ?? globalThis.fetch.bind(globalThis);
  try {
    return await run(url, { ...init, signal: signalFor(options, CATALOG_TIMEOUT) });
  } catch (error) {
    return thrown(error, url);
  }
};

// One GET or POST, turned into a result.
const call = async (
  url: string,
  init: RequestInit,
  options: CallOptions,
): Promise<Result<unknown>> => {
  const response = await send(url, init, options);
  if (!(response instanceof Response)) {
    return { ok: false, failure: response };
  }
  if (!response.ok) {
    const said = await response.text().catch(() => "");
    return fail(
      response.status === 401 || response.status === 403 ? "key" : "status",
      said.slice(0, 300) || response.statusText,
      response.status,
    );
  }
  try {
    return ok((await response.json()) as unknown);
  } catch {
    return fail("format", url);
  }
};

const fromOllama = (value: unknown): CatalogModel[] | undefined => {
    if (!isRecord(value) || !Array.isArray(value.models)) {
      return undefined;
    }
    return value.models.filter(isRecord).map((model: Readonly<Record<string, unknown>>) => {
      const id = text(model.name) || text(model.model),
        capabilities = Array.isArray(model.capabilities) ? model.capabilities.map(text) : [],
        details = isRecord(model.details) ? model.details : {},
        entry: CatalogModel = {
          id,
          // Older Ollama versions list no capabilities: judge by the name then.
          usable:
            capabilities.length > 0 ? capabilities.includes("completion") : !NOT_TEXT.test(id),
          capabilities,
          size: typeof model.size === "number" ? model.size : undefined,
          parameters: text(details.parameter_size) || undefined,
        };
      return entry;
    });
  },
  // OpenAI, Anthropic, and every OpenAI-compatible server: { data: [{ id }] }.
  fromList = (value: unknown, useDisplayName = false): CatalogModel[] | undefined => {
    if (!isRecord(value) || !Array.isArray(value.data)) {
      return undefined;
    }
    return value.data.filter(isRecord).flatMap((model) => {
      const id = text(model.id);
      const name = useDisplayName ? text(model.display_name) : "";
      return id
        ? [{ id, ...(name ? { name } : {}), usable: !NOT_TEXT.test(id), capabilities: [] }]
        : [];
    });
  };

// The provider's models. Reaching this list is also the connection check.
export const listModels = async (
  provider: ProviderSettings,
  options: CallOptions = {},
): Promise<Result<readonly CatalogModel[]>> => {
  if (provider.kind === "demo") {
    return ok([{ id: DEMO_MODEL_ID, usable: true, capabilities: ["completion"] }]);
  }
  const headers = headersFor(provider);
  if (provider.kind === "ollama") {
    const native = await call(`${ollamaRoot(provider.baseURL)}/api/tags`, { headers }, options);
    const models = native.ok ? fromOllama(native.value) : undefined;
    if (models) {
      return ok(models.toSorted(byUse));
    }
    // Not reachable at all: the OpenAI-compatible list will not be either.
    if (!native.ok && native.failure.kind !== "status") {
      return native;
    }
  }
  const query = provider.kind === "anthropic" ? "?limit=1000" : "",
    listed = await call(`${provider.baseURL}/models${query}`, { headers }, options);
  if (!listed.ok) {
    return listed;
  }
  const models = fromList(listed.value);
  return models ? ok(models.toSorted(byUse)) : fail("format", `${provider.baseURL}/models`);
};

// The context an ask needs from a local server: a system prompt, the person's
// Data, and room for a thinking model, which writes 1-2k tokens a step. Ollama
// Cuts a prompt that does not fit from its start, where the instructions are.
export const CONTEXT_NEEDED = 16_384;

// What a local Ollama says about one model, shown read only: its size, what it
// Can do, the context it was trained for, and the context Ollama runs it with
// (only while it is loaded; Ollama's Context length setting decides it, and a
// Request through the OpenAI-compatible API cannot change it). Other providers
// Do not say.
export interface ModelInfo {
  readonly parameters?: string;
  readonly quantization?: string;
  readonly capabilities?: readonly string[];
  readonly trainedContext?: number;
  readonly loadedContext?: number;
}

export const modelInfo = async (
  provider: ProviderSettings,
  id: string,
  options: CallOptions = {},
): Promise<ModelInfo | undefined> => {
  if (provider.kind !== "ollama") {
    return undefined;
  }
  const root = ollamaRoot(provider.baseURL),
    headers = headersFor(provider),
    [shown, running] = await Promise.all([
      call(
        `${root}/api/show`,
        {
          method: "POST",
          headers: { ...headers, "content-type": "application/json" },
          body: JSON.stringify({ model: id }),
        },
        options,
      ),
      call(`${root}/api/ps`, { headers }, options),
    ]);
  if (!shown.ok || !isRecord(shown.value)) {
    return undefined;
  }
  const show = shown.value,
    details = isRecord(show.details) ? show.details : {},
    facts = isRecord(show.model_info) ? show.model_info : {},
    [, trained] =
      Object.entries(facts).find(([key]: readonly [string, unknown]) =>
        key.endsWith(".context_length"),
      ) ?? [],
    loaded =
      running.ok && isRecord(running.value) && Array.isArray(running.value.models)
        ? running.value.models
            .filter(isRecord)
            .find((model) => text(model.name) === id || text(model.model) === id)
        : undefined,
    parameters = text(details.parameter_size),
    quantization = text(details.quantization_level);
  return {
    ...(parameters === "" ? {} : { parameters }),
    ...(quantization === "" ? {} : { quantization }),
    ...(Array.isArray(show.capabilities) ? { capabilities: show.capabilities.map(text) } : {}),
    ...(typeof trained === "number" ? { trainedContext: trained } : {}),
    ...(typeof loaded?.context_length === "number" ? { loadedContext: loaded.context_length } : {}),
  };
};

// Chat completions: OpenAI's newer models take `max_completion_tokens` and refuse the old name.
export const newTokenLimit = (body: Readonly<Record<string, unknown>>): Record<string, unknown> => {
  if (!("max_tokens" in body)) {
    return { ...body };
  }
  const { max_tokens: limit, ...rest } = body;
  return { ...rest, max_completion_tokens: limit };
};

// The AI SDK's model for a provider and one of its models. Loads the SDK
// Provider package on first use.
export const languageModel = async (
  provider: ProviderSettings,
  model: ModelSettings,
): Promise<LanguageModel> => {
  const wire = wireOf(model),
    apiKey = provider.apiKey === "" ? undefined : provider.apiKey,
    { baseURL } = provider;
  if (provider.kind === "demo") {
    const [{ createOpenAICompatible }, { demoFetch }] = await Promise.all([
      import("@ai-sdk/openai-compatible"),
      import("./browser-model"),
    ]);
    return createOpenAICompatible({
      name: "demo",
      baseURL,
      fetch: demoFetch(),
      includeUsage: true,
    })(wire);
  }
  if (provider.kind === "anthropic") {
    const { createAnthropic } = await import("@ai-sdk/anthropic");
    return createAnthropic({
      apiKey,
      baseURL,
      headers: { "anthropic-dangerous-direct-browser-access": "true" },
    })(wire);
  }
  if (provider.kind === "openai") {
    const { createOpenAI } = await import("@ai-sdk/openai");
    return createOpenAI({ apiKey, baseURL })(wire);
  }
  const { createOpenAICompatible } = await import("@ai-sdk/openai-compatible");
  return createOpenAICompatible({
    name: TEMPLATES[provider.kind].kind,
    baseURL,
    apiKey,
    // Asks stream (live.ts); the last part then counts the tokens.
    includeUsage: true,
    // Gateways in front of OpenAI's newer models (such as Hyperspace) refuse `max_tokens`.
    ...(provider.kind === "custom" ? { transformRequestBody: newTokenLimit } : {}),
  })(wire);
};

const statusOf = (error: unknown): number | undefined =>
  isRecord(error) && typeof error.statusCode === "number" ? error.statusCode : undefined;

// Sends one short prompt through the AI SDK, with the model's own settings, and
// Times the answer. This is the test that the model really answers.
export const testModel = async (
  provider: ProviderSettings,
  model: ModelSettings,
  options: CallOptions = {},
): Promise<Result<TestReply>> => {
  const started = performance.now();
  try {
    const [{ generateText }, languageModelOf] = await Promise.all([
        import("ai"),
        languageModel(provider, model),
      ]),
      result = await generateText({
        model: languageModelOf,
        prompt: TEST_PROMPT,
        maxOutputTokens: model.outputTokens ?? TEST_TOKENS,
        ...(model.reasoning ? { reasoning: model.reasoning } : {}),
        maxRetries: 0,
        abortSignal: signalFor(options, TEST_TIMEOUT),
      });
    return ok({ ms: Math.round(performance.now() - started), reply: result.text.trim() });
  } catch (error) {
    const status = statusOf(error),
      detail = error instanceof Error ? error.message : String(error);
    if (error instanceof DOMException && error.name === "TimeoutError") {
      return fail("timeout", detail);
    }
    if (error instanceof DOMException && error.name === "AbortError") {
      return fail("stopped", detail);
    }
    if (status === 401 || status === 403) {
      return fail("key", detail, status);
    }
    if (status !== undefined) {
      return fail("status", detail, status);
    }
    return fail(/fetch|network|load failed/iu.test(detail) ? "unreachable" : "status", detail);
  }
};
