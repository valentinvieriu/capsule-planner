/**
 * The wardrobe apps we compare and the screens collected from each, classified by pattern.
 * The data is in apps-data.ts; the images are in docs/public/research/apps/<app>/<file>.webp.
 */
import { appData } from "./apps-data";
import { type PatternId, patternIds } from "./patterns";

/** Where a screen came from: an App Store or Play listing, the maker's own site, or our own capture with demo data. */
export type ScreenKind = "store" | "maker" | "live";

export interface Screen {
  /** `<app>/<name>`, without the extension. */
  readonly file: string;
  readonly pattern: PatternId;
  readonly kind: ScreenKind;
  /** A short name for the screen, shown after the kind. */
  readonly label?: string;
  /** The page the image came from. */
  readonly source: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
  readonly caption: string;
}

export type AppGroup = "mobile" | "browser" | "open-source";

export interface App {
  readonly id: string;
  readonly name: string;
  readonly group: AppGroup;
  readonly site?: string;
  readonly store?: string;
  readonly platforms?: string;
  readonly pricing?: string;
  readonly positioning?: string;
  /** Set when the app's pages are no longer safe to link: its links are then not shown. */
  readonly caution?: string;
  /** Patterns the maker describes but no collected screen shows. */
  readonly listed: readonly PatternId[];
  readonly screens: readonly Screen[];
}

export const apps: readonly App[] = appData;

export const groupNames: Readonly<Record<AppGroup, string>> = {
  mobile: "Mobile apps",
  browser: "Browser tools",
  "open-source": "Open source",
};

export const kindNames: Readonly<Record<ScreenKind, string>> = {
  store: "App Store screen",
  maker: "Maker screen",
  live: "Live capture",
};

export const appById = new Map<string, App>(apps.map((app) => [app.id, app]));

export const screenAppId = (screen: Screen): string => screen.file.split("/")[0] ?? "";

export const screenById = new Map<string, Screen>(
  apps.flatMap((app) => app.screens.map((screen) => [screen.file, screen] as const)),
);

/** The patterns an app shows on a collected screen, in pattern order. */
export const shownPatterns = (app: App): PatternId[] =>
  patternIds.filter((id) => app.screens.some((screen) => screen.pattern === id));

/** Every screen of one pattern, one app after another in the apps' order. */
export const screensFor = (pattern: PatternId): { app: App; screen: Screen }[] =>
  apps.flatMap((app) =>
    app.screens.filter((screen) => screen.pattern === pattern).map((screen) => ({ app, screen })),
  );

/** How an app covers a pattern: on a screen we collected, only in the maker's words, or not at all. */
export const coverage = (app: App, pattern: PatternId): "shown" | "listed" | "none" => {
  if (app.screens.some((screen) => screen.pattern === pattern)) {
    return "shown";
  }
  return app.listed.includes(pattern) ? "listed" : "none";
};
