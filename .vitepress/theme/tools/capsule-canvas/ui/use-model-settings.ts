/* eslint-disable sort-vars, one-var -- State first, then what works on it. */
// The model settings for the page: one copy, read from localStorage once, and
// Saved on every change. A change in another tab reaches this one through the
// `storage` event; keys this tab holds in memory are kept (ai/settings.ts).
import { shallowRef } from "vue";
import { useSettingsFrom } from "../ai/ask";
import {
  type AiSettings,
  EMPTY_SETTINGS,
  keepKeys,
  parseSettings,
  serializeSettings,
  STORAGE_KEY,
} from "../ai/settings";

const settings = shallowRef<AiSettings>(EMPTY_SETTINGS),
  read = (): AiSettings => {
    try {
      return parseSettings(localStorage.getItem(STORAGE_KEY));
    } catch {
      return EMPTY_SETTINGS;
    }
  },
  // eslint-disable-next-line typescript/prefer-readonly-parameter-types -- The browser's own event type.
  fromOtherTab = (event: StorageEvent): void => {
    if (event.key === STORAGE_KEY) {
      settings.value = keepKeys(read(), settings.value);
    }
  };
let started = false;

export const useModelSettings = (): {
  readonly settings: typeof settings;
  readonly change: (edit: (current: AiSettings) => AiSettings) => void;
} => {
  if (!started) {
    started = true;
    settings.value = read();
    // Asks (ai/ask.ts) read the page's settings, so a key kept in memory is found.
    useSettingsFrom(() => settings.value);
    globalThis.addEventListener("storage", fromOtherTab);
  }
  return {
    settings,
    change(edit: (current: AiSettings) => AiSettings): void {
      settings.value = edit(settings.value);
      try {
        localStorage.setItem(STORAGE_KEY, serializeSettings(settings.value));
      } catch {
        // Without storage the settings last until the page closes.
      }
    },
  };
};
