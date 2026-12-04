/* eslint-disable no-ternary, no-magic-numbers, sort-vars, max-lines -- A few sentences choose between two wordings; a thousand milliseconds to a second. */
// Every sentence the model settings and the live line show, in one place.
// The board has its own copy; this file holds only the AI layer's.
import type { FailureKind } from "../ai/providers";
import type { ProviderKind, ReasoningLevel } from "../ai/settings";

const seconds = (ms: number): string => (ms / 1000).toFixed(1),
  // "143k", "850": a token count, rounded for reading.
  thousands = (count: number): string =>
    count >= 1000 ? `${Math.round(count / 1000)}k` : String(count),
  NONE = 0,
  tokenCount = (count: number): string => `${count.toLocaleString("en-US")} tokens`,
  // "12 s", "1 min 5 s": how long an ask has run.
  elapsed = (ms: number): string => {
    const all = Math.floor(ms / 1000),
      minutes = Math.floor(all / 60),
      rest = all % 60;
    if (minutes === NONE) {
      return `${all} s`;
    }
    return rest === NONE ? `${minutes} min` : `${minutes} min ${rest} s`;
  },
  PLURAL = new Intl.PluralRules("en"),
  // "1 model", "11 models".
  counted = (count: number, forms: Readonly<Record<"one" | "other", string>>): string =>
    `${count} ${(PLURAL.select(count) === "one" && forms.one) || forms.other}`;

export const AI_COPY = {
  close: "Close",
  copied: "Copied.",
  copyFailed: "The browser did not allow the copy.",
  stop: "Stop",
  // How the AI's answers are marked: as AI, with the model that wrote them.
  mark: (model: string): string => `AI · ${model}`,
  demoMark: "Demo · scripted response",
  // While a model works (live-status.vue): what its stream shows, on one line,
  // Then the time and the tokens so far.
  live: {
    // One an ask, for the line while the model thinks: plain words that claim
    // Nothing about what it thinks of.
    verbs: ["Thinking", "Pondering", "Considering", "Weighing it up", "Mulling it over"],
    waiting: "Waiting for the model…",
    thinking: (verb: string): string => `${verb}…`,
    answer: "Writing its answer…",
    meta: (ms: number, tokens: number): string =>
      tokens > NONE ? `${elapsed(ms)} · ${thousands(tokens)} tokens` : elapsed(ms),
    loading: "The model may be loading, or still reading what you sent.",
    quiet: (ms: number): string =>
      `Nothing from the model for ${elapsed(ms)}. It may be stuck: stop it, or keep waiting.`,
    showThinking: "Show its thinking",
    hideThinking: "Hide its thinking",
    showScripted: "Show the scripted thinking",
    thinkingNote:
      "The model's own notes while it works. Nothing checks them, and they go when it finishes.",
    scriptedNote: "Scripted lines, not a model's thinking. They go when the demo finishes.",
  },
  challenge: {
    button: "Challenge the capsule",
    waiting: "Waiting for the model…",
    noModel: "No model is set. Choose one in the model settings.",
    failed: "The model could not answer.",
    silence: "The model asked nothing. That does not mean the capsule holds.",
    note: "Questions only. Nothing here is saved or changes your capsule.",
  },
  draft: {
    title: "Suggest an outfit",
    label: "What is it for?",
    placeholder: "Dinner out, no jacket",
    button: "✦ Suggest pieces",
    again: "✦ Suggest again",
    waiting: "Waiting for the model…",
    noModel: "No model is set. Choose one in the model settings.",
    failed: "The model could not answer.",
    empty: "There are no owned pieces to suggest from.",
    nothing: "The model named no piece from the catalogue. Try a different request.",
    note: "A suggestion from the pieces you own. Nothing is added until you use it, and you still save the outfit.",
    use: "Use these pieces",
    discard: "Discard",
    missing: (roles: readonly string[]): string => `No ${roles.join(", no ")} in the suggestion.`,
    unknown: (keys: readonly string[]): string =>
      `Ignored, not in the catalogue: ${keys.join(", ")}.`,
    dropped: (names: readonly string[]): string =>
      `Left out, the role already has a piece: ${names.join(", ")}.`,
  },
  models: {
    open: "Model settings",
    title: "Model settings",
    intro:
      "The demo gives scripted responses in your browser. To ask about your own capsule, run a model on your computer with Ollama or LM Studio, or use a hosted provider with your own API key. Your browser talks to the provider directly. Nothing passes through this site.",
    stored: "These settings are kept in this browser.",
    activeHeading: "The model you ask",
    activeHow:
      "Asks about your capsule go to this model. It reads what you send it and answers with questions or suggestions. You decide what to change.",
    noActiveModel: "No model yet",
    providersHeading: "Providers",
    addProvider: "Add provider",
    searchProviders: "Search providers…",
    noProviders: "No provider yet. Add Ollama to use a model on your computer.",
    templates: {
      demo: "Scripted questions for the example capsule, in this browser. No server or key needed.",
      ollama: "A model on your computer, through Ollama.",
      lmstudio: "A model on your computer, through the local server of LM Studio.",
      openai: "Hosted GPT models over the OpenAI API, with your own key.",
      anthropic: "Hosted Claude models over the Messages API, with your own key.",
      custom: "Any OpenAI-compatible endpoint: vLLM, llama.cpp, OpenRouter, and others.",
    } satisfies Record<ProviderKind, string>,
    local: "On your computer",
    demoLocation: "In this browser · scripted responses",
    hosted: "Hosted",
    addTitle: (name: string): string => `Add ${name}`,
    editTitle: (name: string): string => `Edit ${name}`,
    displayName: "Display name",
    baseURL: "Base URL",
    baseURLHint: {
      local: "A server on your computer. It needs no API key.",
      hosted: "The provider’s API. Change it only for a proxy or a gateway.",
      custom: "The base of the endpoint, usually ending in /v1.",
    },
    invalidURL: "Enter a URL that starts with http:// or https://.",
    notLocal: "This server is not on your computer. What you ask is sent to it.",
    apiKey: "API key",
    apiKeyOptional: "API key (optional)",
    apiKeyHint: "Sent only to this provider, straight from your browser.",
    keyRequired: "Enter the API key.",
    rememberKey: "Remember the key in this browser",
    rememberHow:
      "Without this, the app forgets the key when you close the page. Other pages on the same address can read what this browser keeps for this site. Remember a key only on a computer and an account you trust.",
    keyMissing: "The app did not keep the key. Edit the provider and enter it again.",
    cancel: "Cancel",
    save: "Save",
    add: "Add provider",
    edit: (name: string): string => `Edit ${name}`,
    remove: (name: string): string => `Remove ${name}`,
    confirmRemove: (name: string): string => `Remove ${name}?`,
    removeConfirm: "Remove",
    check: "Check the connection again",
    checking: "Checking the connection…",
    connected: (count: number): string =>
      `Connected. ${counted(count, { one: "model", other: "models" })} on the server.`,
    notConnected: "Not connected",
    modelsHeading: (count: number): string => `Models (${count})`,
    noModels: "No models yet. Pick one from the provider’s list, or add one by its ID.",
    browse: "Browse the provider’s models",
    addById: "Add a model by its ID",
    searchModels: "Search models…",
    refresh: "Refresh the list",
    loadingCatalog: "Loading the list…",
    noMatch: "No model matches.",
    added: "Added",
    notText: "Does not write text",
    modelId: "Model ID",
    modelIdHint: "The name the provider knows, such as gemma4:e4b or gpt-5-mini.",
    modelExists: "This model is already added.",
    editModel: "Edit model",
    addModel: "Add model",
    wire: "Wire model (optional)",
    wireHint: "Send this ID to the provider instead of the model ID.",
    outputTokens: "Max output tokens (optional)",
    outputHint: "The most the model writes in one answer. Leave it empty for the provider’s limit.",
    factsHeading: "What Ollama says",
    factsReading: "Reading what Ollama says about this model…",
    factsNone: "Ollama did not say more about this model.",
    factSize: "Size",
    factCan: "Can",
    factContext: "Context",
    size: (parameters?: string, quantization?: string): string =>
      [parameters === undefined ? "" : `${parameters} parameters`, quantization ?? ""]
        .filter((part: string) => part !== "")
        .join(" · "),
    can: (capabilities: readonly string[]): string =>
      capabilities.filter((capability: string) => capability !== "completion").join(", ") ||
      "text only",
    noTools: "This model has no tools. Asking needs them, so this model cannot be used here.",
    context: (loaded?: number, trained?: number): string => {
      const most = trained === undefined ? "" : `It can read up to ${tokenCount(trained)}.`;
      return loaded === undefined
        ? `Not loaded now, so Ollama has not set its context yet. ${most}`.trim()
        : `Ollama runs it with ${tokenCount(loaded)}. ${most}`.trim();
    },
    contextWhere: (needed: number): string =>
      `Set by Context length in Ollama’s settings, not here. An ask needs about ${needed.toLocaleString("en-US")}.`,
    contextTooSmall: (needed: number): string =>
      `Too small: an ask needs about ${needed.toLocaleString("en-US")} tokens. Ollama cuts a longer prompt from its start, where the instructions are. Raise Context length in Ollama’s settings.`,
    notANumber: "Enter a whole number above 0, or leave the field empty.",
    reasoning: "Reasoning effort",
    reasoningDefault: "Model default",
    reasoningLevels: {
      none: "None",
      minimal: "Minimal",
      low: "Low",
      medium: "Medium",
      high: "High",
      xhigh: "Extra high",
      max: "Max",
    } satisfies Record<ReasoningLevel, string>,
    reasoningHint:
      "For a reasoning model. More effort is slower and can give a better answer. Not every model accepts every level.",
    test: (name: string): string => `Test ${name}`,
    testing: "Sending a short prompt…",
    stop: "Stop",
    answered: (ms: number, reply: string): string => `Answered in ${seconds(ms)} s: “${reply}”`,
    answeredEmpty: (ms: number): string =>
      `Answered in ${seconds(ms)} s, with no text. A reasoning model may need more output tokens.`,
    useModel: (name: string): string => `Use ${name}`,
    activeMark: "In use",
    failure: {
      unreachable:
        "The browser could not reach the provider. Check that the server is running and that the base URL is right.",
      key: "The provider refused the API key. Edit the provider and enter the key again.",
      status: "The provider answered with an error.",
      format: "The answer was not a list of models. Check the base URL.",
      timeout:
        "No answer in time. A local model can take a while to load the first time. Try again.",
      stopped: "Stopped.",
    } satisfies Record<FailureKind, string>,
    ollamaOrigins:
      "If Ollama is running, it may refuse requests from this page. Quit Ollama, then start it with this command:",
    ollamaApp:
      "With the Ollama app on a Mac, run this command instead, then quit Ollama and open it again:",
    lmstudioCors: "If LM Studio is running, turn on “Enable CORS” in its server settings.",
    copyCommand: "Copy the command",
  },
} as const;
