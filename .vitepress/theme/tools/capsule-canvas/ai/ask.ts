/* eslint-disable no-magic-numbers, one-var, sort-vars, no-ternary, typescript/prefer-readonly-parameter-types, typescript/no-non-null-assertion -- Short choices between two values; state is grouped by role; the SDK and the platform use mutable types. */
// The one entry point the board calls: ask the chosen model one question and
// Read its answer as streamed text. The AI SDK loads on the first ask (a
// Dynamic import), so the app carries no AI code until someone asks.
//
// What the answer is for is the caller's: the board shows it next to what it
// Is about, marked as AI. Nothing here stores an answer or writes into the
// Person's data.
import type { LanguageModel } from "ai";
import { languageModel } from "./providers";
import { trackLive, type LiveState } from "./live";
import { SCRIPT_HEADER } from "./scripted-model";
import {
  type AiSettings,
  activeModel as pick,
  EMPTY_SETTINGS,
  type ModelSettings,
  needsKey,
  parseSettings,
  type ProviderSettings,
  STORAGE_KEY,
} from "./settings";

export interface AskInput {
  // The instructions: what the model is, and how it answers.
  readonly system: string;
  // The question, with everything the model may read.
  readonly prompt: string;
  readonly signal?: AbortSignal;
  // Which script the Demo provider plays (scripted-model.ts, SCRIPTS). Other
  // Providers ignore it.
  readonly scriptKey?: string;
}

export interface AskOptions {
  // Settings to ask with; default is the page's settings (see `useSettingsFrom`).
  readonly settings?: AiSettings;
  // A model to ask instead of the chosen one. For tests.
  readonly model?: LanguageModel;
}

export type AskFailure = "no-model" | "key" | "failed";

// An ask that could not run or got no answer. A stop by the person is not one:
// It rejects with the signal's own AbortError, as `fetch` does.
export class AskError extends Error {
  readonly kind: AskFailure;
  constructor(kind: AskFailure, message: string) {
    super(message);
    this.name = "AskError";
    this.kind = kind;
  }
}

const readStored = (): AiSettings => {
  try {
    return parseSettings(localStorage.getItem(STORAGE_KEY));
  } catch {
    return EMPTY_SETTINGS;
  }
};

let read: () => AiSettings = readStored;

// The settings UI tells where the page's settings are, so a key kept only in
// Memory is found. Without it, asks read what the browser stored.
export const useSettingsFrom = (reader: () => AiSettings): void => {
  read = reader;
};

// The model an ask would use now, or nothing when none is chosen.
export const activeModel = (
  settings: AiSettings = read(),
): { readonly provider: ProviderSettings; readonly model: ModelSettings } | undefined =>
  pick(settings);

// Whether the chosen model is the scripted Demo. Callers mark its answers so.
export const isDemoActive = (settings: AiSettings = read()): boolean =>
  pick(settings)?.provider.kind === "demo";

const isAbort = (error: unknown): boolean =>
  error instanceof DOMException && error.name === "AbortError";

// Streams one answer from the chosen model and returns its whole text.
// `onLive` hears what the model is doing (live.ts) for <LiveStatus>.
export const askModel = async (
  input: AskInput,
  onLive?: (state: LiveState) => void,
  options: AskOptions = {},
): Promise<string> => {
  const chosen = activeModel(options.settings);
  if (options.model === undefined) {
    if (chosen === undefined) {
      throw new AskError("no-model", "No model is chosen. Choose one in the model settings.");
    }
    if (needsKey(chosen.provider)) {
      throw new AskError("key", "This provider needs its API key. Enter it in the model settings.");
    }
  }
  const tracker = trackLive(onLive ?? (() => {}));
  try {
    const [{ streamText }, model] = await Promise.all([
        import("ai"),
        options.model === undefined
          ? languageModel(chosen!.provider, chosen!.model)
          : Promise.resolve(options.model),
      ]),
      demo = chosen?.provider.kind === "demo",
      result = streamText({
        model,
        instructions: input.system,
        prompt: input.prompt,
        maxRetries: 0,
        ...(input.signal ? { abortSignal: input.signal } : {}),
        ...(chosen?.model.outputTokens === undefined
          ? {}
          : { maxOutputTokens: chosen.model.outputTokens }),
        ...(chosen?.model.reasoning === undefined ? {} : { reasoning: chosen.model.reasoning }),
        ...(demo && input.scriptKey !== undefined
          ? { headers: { [SCRIPT_HEADER]: input.scriptKey } }
          : {}),
      });
    let text = "";
    for await (const part of result.stream) {
      if (part.type === "error") {
        throw part.error;
      }
      if (part.type === "abort") {
        break;
      }
      tracker.part(part);
      if (part.type === "text-delta") {
        text += part.text;
      }
    }
    // The SDK ends a stopped stream quietly; a stop is a rejection, as `fetch` makes it.
    input.signal?.throwIfAborted();
    return text.trim();
  } catch (error) {
    if (isAbort(error) || error instanceof AskError) {
      throw error;
    }
    throw new AskError("failed", error instanceof Error ? error.message : String(error));
  } finally {
    tracker.end();
  }
};
