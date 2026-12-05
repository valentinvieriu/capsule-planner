# The AI layer

Bring-your-own-model machinery for the Canvas. Generic: it knows nothing about capsules except the Demo's script. The board decides what to ask and what to do with the answer.

## What is here

- `ask.ts`: the entry point, `askModel`. Loads the AI SDK on first use.
- `settings.ts`: providers, models, and the chosen model. Plain data, pure edits, stored in `localStorage` under `capsule-planner:model-settings` (the site's earlier name, kept on purpose). A key is written only when the person asks to remember it.
- `templates.ts`: the provider kinds and their defaults.
- `providers.ts`: the model list and connection check (plain `fetch`), the model test, and the SDK model for a provider.
- `live.ts`: what the model is doing while it works (waiting, thinking, answering), time, tokens. Feeds `<LiveStatus>`.
- `scripted-model.ts`, `browser-model.ts`: the Demo provider. `mock-model.ts`: the same script over HTTP for dev. `test-model.ts`: a streaming mock model for tests.

The UI is in `../ui/`: `model-settings.vue` (the dialog), `provider-card.vue`, `provider-form.vue`, `model-form.vue`, `model-catalog.vue`, `connection-help.vue`, `live-status.vue`, `use-model-settings.ts`, and the copy in `ai-copy.ts`.

## Providers

Ollama and LM Studio (on the person's computer, no key), OpenAI and Anthropic (their own key), any OpenAI-compatible endpoint (Custom), and the Demo.

The Demo is a scripted model: no network, no key. It streams a fixed answer in small parts, and its thinking says it is scripted. `AskInput.scriptKey` picks the script; `"challenge-capsule"` is three questions about the example capsule. `"draft-outfit"` reads the request: it answers with the keys of the Burgundy shirt, Black trousers, and Black loafers it finds in the catalogue lines, whatever the numbering. An unknown key gets a short "connect a model" answer.

## askModel

```ts
askModel(input: AskInput, onLive?: (state: LiveState) => void, options?: AskOptions): Promise<string>;
type AskInput = { system: string; prompt: string; signal?: AbortSignal; scriptKey?: string };
```

It streams one answer from the chosen model and returns its whole text. `onLive` hears each change of state. A stop (the `signal`) rejects with an `AbortError`. Other failures reject with `AskError` and a `kind`: `"no-model"`, `"key"`, or `"failed"`. `activeModel()` and `isDemoActive()` tell what an ask would use; `useSettingsFrom()` is called by `use-model-settings.ts` so a key held only in memory is found.

## The two asks

Both read the board and never write it. The answer is AI text in memory, marked as AI (`--cp-ai`), with Stop and the live line.

- **Challenge the capsule** (`ui/use-challenge.ts`, `ui/challenge-panel.vue`, prop `capsuleId`): sends `capsuleText(board, capsuleId)` and shows up to three questions. Silence is not approval. With no model, the panel offers `openModels()`.
- **Suggest pieces** (`ai/draft-outfit.ts`, `ui/use-outfit-draft.ts`, `ui/outfit-draft-panel.vue`, prop `capsuleId?`, emits `use(slots)`): after Sardrobe, the model gets a catalogue with short keys (`w1 | Navy oxford shirt | Tops / Shirt | …`, owned pieces of the capsule, or of the wardrobe) and answers only with keys. `outfitFromAnswer` keeps the keys that exist, once, maps them to roles with `roleForPiece`, keeps the first piece of a single-slot role, and reports unknown keys, dropped pieces, and the missing top, bottom, or shoes. Code never completes the outfit. "Use these pieces" hands the slots to the builder's unsaved form; the person saves.

## Dev server

`vp run dev` serves two routes under the site's base path:

- `/__cors-proxy/*`: a same-origin pass-through to `CORS_PROXY_URL`, for a model endpoint that sends no CORS headers.
- `/__mock-model/v1`: `mock-model.ts`. Add it as a Custom provider with the model `scripted`.

Build these URLs from `import.meta.env.BASE_URL`, never a fixed path.

## Rules

- AI runs in the browser and calls the provider directly. Nothing passes through the site, and the site ships no API key.
- A model on the person's own machine comes first. A hosted provider works with the person's own key, kept in memory unless they ask to remember it.
- The AI code loads only when first used. The app works fully without a model.
- AI questions and suggests. It never writes into the person's data: the board shows the answer next to what it is about, marked as AI, and the person acts or ignores it.
- AI has one colour, `--cp-ai`.
