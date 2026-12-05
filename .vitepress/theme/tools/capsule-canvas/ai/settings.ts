/* eslint-disable sort-vars, one-var, no-ternary, no-magic-numbers, max-lines -- One module holds the settings, how they are read, and every edit; helpers come before what uses them; short choices read best inline; 1 is the settings' version and 0 no tokens. */
// The model settings: which providers the app can talk to, which of their
// Models are set up, and which one the app asks. Plain data and pure
// Functions, so every change is a new value and the tests need no browser.
//
// The rules ("AI" rules in ai/README.md): the browser talks to the
// Provider directly, nothing passes through this site, and the site ships no
// API key. A local server (Ollama, LM Studio) needs none. A hosted provider
// (OpenAI, Anthropic) takes the user's own key.
//
// The settings are kept in this browser's localStorage, under a key that is not
// The canvas's own, so a later tool can read them too. A key is not: every
// Site on one origin shares one localStorage,
// So a key stays in memory until the page closes, unless the user asks to
// Remember it (`rememberKey`).

export { PROVIDER_KINDS, type ProviderKind, type ProviderTemplate, TEMPLATES } from "./templates";
import { DEMO_MODEL_ID, type ProviderKind, PROVIDER_KINDS, TEMPLATES } from "./templates";

// The AI SDK's reasoning levels (LanguageModelV4CallOptions["reasoning"]),
// Without "provider-default": no value means the model's default.
export const REASONING_LEVELS = [
  "none",
  "minimal",
  "low",
  "medium",
  "high",
  "xhigh",
  "max",
] as const;
export type ReasoningLevel = (typeof REASONING_LEVELS)[number];

export interface ModelSettings {
  // The model's name on the server ("gemma4:26b-mxfp8"); unique per provider.
  readonly id: string;
  // The name the app shows.
  readonly name: string;
  // Sent to the server instead of the id, when set.
  readonly wire?: string;
  readonly outputTokens?: number;
  readonly reasoning?: ReasoningLevel;
}

export interface ProviderSettings {
  readonly id: string;
  readonly kind: ProviderKind;
  readonly name: string;
  // The API's base, such as "http://localhost:11434/v1".
  readonly baseURL: string;
  readonly models: readonly ModelSettings[];
  // The user's own key for a hosted provider. Saved only with `rememberKey`.
  readonly apiKey?: string;
  readonly rememberKey?: boolean;
}

export interface ModelRef {
  readonly provider: string;
  readonly model: string;
}

export interface AiSettings {
  readonly version: 1;
  readonly providers: readonly ProviderSettings[];
  // The model the app asks; none until the user picks or adds one.
  readonly active?: ModelRef;
}

// The prefix is the site's earlier name. It stays, so saved settings survive the rename.
export const STORAGE_KEY = "capsule-planner:model-settings";

export const EMPTY_SETTINGS: AiSettings = { version: 1, providers: [] };

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "0.0.0.0"]),
  isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
    typeof value === "object" && value !== null && !Array.isArray(value),
  text = (value: unknown): string => (typeof value === "string" ? value.trim() : ""),
  positive = (value: unknown): number | undefined =>
    typeof value === "number" && Number.isInteger(value) && value > 0 ? value : undefined,
  parseURL = (input: string): URL | undefined => {
    try {
      return new URL(input);
    } catch {
      return undefined;
    }
  },
  parseJSON = (input: string): unknown => {
    try {
      return JSON.parse(input) as unknown;
    } catch {
      return undefined;
    }
  };

// A base URL as the tools use it: http or https, no trailing slash, no query.
// "" when it is not a URL a browser can call.
export const normalizeBaseURL = (input: string): string => {
  const url = parseURL(input.trim());
  if (!url || (url.protocol !== "http:" && url.protocol !== "https:")) {
    return "";
  }
  url.search = "";
  url.hash = "";
  return url.href.replace(/\/+$/u, "");
};

// The tools are meant for a model on the user's own machine (rule 10). A URL
// On another host still works, but the settings say so.
export const isLocalURL = (baseURL: string): boolean => {
  const hostname = parseURL(baseURL)?.hostname ?? "";
  return LOCAL_HOSTS.has(hostname) || hostname.endsWith(".localhost");
};

export const wireOf = (model: ModelSettings): string => model.wire ?? model.id;

export const sanitizeModel = (value: unknown): ModelSettings | undefined => {
  if (!isRecord(value) || text(value.id) === "") {
    return undefined;
  }
  // Optional fields are left out rather than stored as undefined, so saved
  // Settings read back equal to the ones that were saved.
  const id = text(value.id),
    wire = text(value.wire),
    outputTokens = positive(value.outputTokens),
    reasoning = REASONING_LEVELS.find((level: ReasoningLevel) => level === value.reasoning);
  return {
    id,
    name: text(value.name) || id,
    ...(wire === "" || wire === id ? {} : { wire }),
    ...(outputTokens === undefined ? {} : { outputTokens }),
    ...(reasoning === undefined ? {} : { reasoning }),
  };
};

const sanitizeProvider = (value: unknown): ProviderSettings | undefined => {
  if (!isRecord(value)) {
    return undefined;
  }
  const kind = PROVIDER_KINDS.find((each: ProviderKind) => each === value.kind),
    baseURL = normalizeBaseURL(text(value.baseURL)),
    id = text(value.id);
  if (!kind || baseURL === "" || id === "") {
    return undefined;
  }
  const seen = new Set<string>(),
    models = (Array.isArray(value.models) ? value.models : [])
      .map((model: unknown) => sanitizeModel(model))
      .filter((model: ModelSettings | undefined): model is ModelSettings => {
        if (!model || seen.has(model.id)) {
          return false;
        }
        seen.add(model.id);
        return true;
      });
  return {
    id,
    kind,
    name: text(value.name) || TEMPLATES[kind].name,
    baseURL,
    models,
    ...(value.rememberKey === true ? { apiKey: text(value.apiKey), rememberKey: true } : {}),
  };
};

const findModel = (settings: AiSettings, ref: ModelRef | undefined): boolean =>
  ref !== undefined &&
  settings.providers.some(
    (provider: ProviderSettings) =>
      provider.id === ref.provider &&
      provider.models.some((model: ModelSettings) => model.id === ref.model),
  );

// The chosen model, when it still exists.
export const activeModel = (
  settings: AiSettings,
): { readonly provider: ProviderSettings; readonly model: ModelSettings } | undefined => {
  const provider = settings.providers.find(
      (each: ProviderSettings) => each.id === settings.active?.provider,
    ),
    model = provider?.models.find((each: ModelSettings) => each.id === settings.active?.model);
  return provider && model ? { provider, model } : undefined;
};

// Reads settings saved by any version of this file; drops what it cannot use.
export const parseSettings = (raw: string | null): AiSettings => {
  if (raw === null || raw === "") {
    return EMPTY_SETTINGS;
  }
  const value = parseJSON(raw);
  if (!isRecord(value) || !Array.isArray(value.providers)) {
    return EMPTY_SETTINGS;
  }
  const seen = new Set<string>(),
    providers = value.providers
      .map((provider: unknown) => sanitizeProvider(provider))
      .filter((provider: ProviderSettings | undefined): provider is ProviderSettings => {
        if (!provider || seen.has(provider.id)) {
          return false;
        }
        seen.add(provider.id);
        return true;
      }),
    settings: AiSettings = { version: 1, providers },
    active = isRecord(value.active)
      ? { provider: text(value.active.provider), model: text(value.active.model) }
      : undefined;
  return findModel(settings, active) ? { ...settings, active } : settings;
};

// A key is written only when the user asked to remember it.
export const serializeSettings = (settings: AiSettings): string =>
  JSON.stringify({
    ...settings,
    providers: settings.providers.map((provider: ProviderSettings) => {
      if (provider.rememberKey === true) {
        return provider;
      }
      const { apiKey: _key, ...rest } = provider;
      return rest;
    }),
  });

// Keys held in memory survive a reload of the settings from storage (another
// Tab saved them), as long as the provider is still there.
export const keepKeys = (loaded: AiSettings, current: AiSettings): AiSettings => ({
  ...loaded,
  providers: loaded.providers.map((provider: ProviderSettings) => {
    const known = current.providers.find((each: ProviderSettings) => each.id === provider.id);
    return provider.apiKey === undefined && known?.apiKey !== undefined
      ? { ...provider, apiKey: known.apiKey }
      : provider;
  }),
});

// A hosted provider that needs a key and has none (it was not remembered).
export const needsKey = (provider: ProviderSettings): boolean =>
  TEMPLATES[provider.kind].key === "required" && (provider.apiKey ?? "") === "";

// The edits. Each returns new settings and leaves the old ones as they were.

export const addProvider = (settings: AiSettings, provider: ProviderSettings): AiSettings => ({
  ...settings,
  providers: [...settings.providers, provider],
});

export const updateProvider = (
  settings: AiSettings,
  id: string,
  change: Readonly<Partial<Pick<ProviderSettings, "name" | "baseURL" | "apiKey" | "rememberKey">>>,
): AiSettings => ({
  ...settings,
  providers: settings.providers.map((provider: ProviderSettings) =>
    provider.id === id ? { ...provider, ...change } : provider,
  ),
});

// A chosen model that pointed at the removed provider has no model afterwards.
export const removeProvider = (settings: AiSettings, id: string): AiSettings => {
  const next: AiSettings = {
    version: 1,
    providers: settings.providers.filter((provider: ProviderSettings) => provider.id !== id),
  };
  return findModel(next, settings.active) ? { ...next, active: settings.active } : next;
};

// Adding the first model makes it the app's, so one step is enough to start.
export const addModel = (
  settings: AiSettings,
  providerId: string,
  model: ModelSettings,
): AiSettings => {
  const provider = settings.providers.find((each: ProviderSettings) => each.id === providerId);
  if (!provider || provider.models.some((each: ModelSettings) => each.id === model.id)) {
    return settings;
  }
  const next: AiSettings = {
    ...settings,
    providers: settings.providers.map((each: ProviderSettings) =>
      each.id === providerId ? { ...each, models: [...each.models, model] } : each,
    ),
  };
  return activeModel(next) ? next : { ...next, active: { provider: providerId, model: model.id } };
};

export const updateModel = (
  settings: AiSettings,
  providerId: string,
  model: ModelSettings,
): AiSettings => ({
  ...settings,
  providers: settings.providers.map((provider: ProviderSettings) =>
    provider.id === providerId
      ? {
          ...provider,
          models: provider.models.map((each: ModelSettings) =>
            each.id === model.id ? model : each,
          ),
        }
      : provider,
  ),
});

export const removeModel = (
  settings: AiSettings,
  providerId: string,
  modelId: string,
): AiSettings => {
  const next: AiSettings = {
    version: 1,
    providers: settings.providers.map((provider: ProviderSettings) =>
      provider.id === providerId
        ? {
            ...provider,
            models: provider.models.filter((model: ModelSettings) => model.id !== modelId),
          }
        : provider,
    ),
  };
  return findModel(next, settings.active) ? { ...next, active: settings.active } : next;
};

export const setActive = (settings: AiSettings, ref: ModelRef | undefined): AiSettings => {
  if (ref === undefined || !findModel(settings, ref)) {
    return { version: 1, providers: settings.providers };
  }
  return { ...settings, active: ref };
};

// Starting the demo never replaces another provider or the chosen model.
export const addDemoProvider = (settings: AiSettings, id: string): AiSettings => {
  const existing = settings.providers.find(
      (provider: ProviderSettings) => provider.kind === "demo",
    ),
    provider = existing ?? {
      id,
      kind: TEMPLATES.demo.kind,
      name: TEMPLATES.demo.name,
      baseURL: TEMPLATES.demo.baseURL,
      models: [],
    },
    next = addModel(existing ? settings : addProvider(settings, provider), provider.id, {
      id: DEMO_MODEL_ID,
      name: TEMPLATES.demo.name,
    });
  return activeModel(next)
    ? next
    : setActive(next, { provider: provider.id, model: DEMO_MODEL_ID });
};
