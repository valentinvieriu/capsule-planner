/* eslint-disable one-var -- Provider kinds and templates have separate exported types between them. */
// Provider templates. A template fills the "Add provider" form; the user can
// Change the name and the base URL. To add a provider, add a template here:
// The API it speaks and how its models are listed are in providers.ts, keyed
// By its kind, and its description is in ui/ai-copy.ts.
export const PROVIDER_KINDS = [
  "demo",
  "ollama",
  "lmstudio",
  "openai",
  "anthropic",
  "custom",
] as const;
export type ProviderKind = (typeof PROVIDER_KINDS)[number];

export const DEMO_MODEL_ID = "scripted";

export interface ProviderTemplate {
  readonly kind: ProviderKind;
  readonly name: string;
  readonly baseURL: string;
  // On the user's machine: no key, and the app prefers it.
  readonly local: boolean;
  readonly key: "none" | "optional" | "required";
}

export const TEMPLATES: Readonly<Record<ProviderKind, ProviderTemplate>> = {
  demo: {
    kind: "demo",
    name: "Demo · scripted",
    // Only an address for the SDK's request format. The demo never fetches it.
    baseURL: "http://demo.localhost/v1",
    local: true,
    key: "none",
  },
  ollama: {
    kind: "ollama",
    name: "Ollama (local)",
    baseURL: "http://localhost:11434/v1",
    local: true,
    key: "none",
  },
  lmstudio: {
    kind: "lmstudio",
    name: "LM Studio (local)",
    baseURL: "http://localhost:1234/v1",
    local: true,
    key: "none",
  },
  openai: {
    kind: "openai",
    name: "OpenAI",
    baseURL: "https://api.openai.com/v1",
    local: false,
    key: "required",
  },
  anthropic: {
    kind: "anthropic",
    name: "Anthropic",
    baseURL: "https://api.anthropic.com/v1",
    local: false,
    key: "required",
  },
  custom: {
    kind: "custom",
    name: "Custom endpoint",
    baseURL: "http://localhost:8080/v1",
    local: false,
    key: "optional",
  },
};
