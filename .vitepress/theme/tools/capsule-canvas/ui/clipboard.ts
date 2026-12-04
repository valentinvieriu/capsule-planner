// Copies text and says so, through the app's short message.
import { AI_COPY as COPY } from "./ai-copy";

export const copyText = async (text: string, notify?: (message: string) => void): Promise<void> => {
  try {
    await navigator.clipboard.writeText(text);
    notify?.(COPY.copied);
  } catch {
    notify?.(COPY.copyFailed);
  }
};

// A sentence and the content under it, as Markdown.
export const itemMarkdown = (title: string, body: string): string =>
  `${[title.trim(), body.trim()].filter((part: string) => part !== "").join("\n\n")}\n`;
