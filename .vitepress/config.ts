import { defineConfig } from "vitepress";
import markdownItContainer from "markdown-it-container";
import { corsProxyHandler } from "./cors-proxy";
import { sidebar } from "./sidebars";
import { mockModelHandler } from "./theme/tools/capsule-canvas/ai/mock-model";

// The markdown-it type the container plugin was built against (its own copy of the types).
// eslint-disable-next-line no-magic-numbers -- The first parameter.
type ContainerHost = Parameters<typeof markdownItContainer>[0];
// The site is served from a sub-path on GitHub Pages; CI sets BASE_PATH.
const base = process.env.BASE_PATH ?? "/",
  LOCAL_DIR = ".the-third-outfit",
  customContainers = [
    "timeline",
    "home-section",
    "home-pillars",
    "home-split",
    "home-band",
    "home-guide",
    "home-idea",
    "home-values",
    "home-questions",
    "learn-map",
    "manifesto-preamble",
    "manifesto-values",
    "manifesto-value",
    "manifesto-closing",
  ] as const,
  description =
    "How to build a capsule wardrobe: a strategy, a small set of pieces that work together, outfits, upkeep, and ideas, with a board to plan it.";

export default defineConfig({
  markdown: {
    // eslint-disable-next-line typescript/prefer-readonly-parameter-types -- VitePress defines this callback's parameter type.
    config(md) {
      // eslint-disable-next-line typescript/no-unsafe-type-assertion -- VitePress types its markdown-it instance with its own copy of the types.
      const markdownIt = md as unknown as ContainerHost;
      for (const name of customContainers) {
        markdownIt.use(markdownItContainer, name);
      }
    },
  },
  vite: {
    server: {
      fs: {
        // An explicit deny list replaces Vite's defaults. Keep those rules too.
        deny: [
          ".env",
          ".env.*",
          "*.{crt,pem,key,p12,pfx,cer,der}",
          ".npmrc",
          ".yarnrc.yml",
          "**/.git/**",
          `**/${LOCAL_DIR}/**`,
        ],
      },
      watch: { ignored: [`**/${LOCAL_DIR}/**`] },
    },
    plugins: [
      // The scripted model, in `vp run dev` only, never in the build:
      // A Custom provider with base URL http://localhost:5173/__mock-model/v1
      // And the model "scripted" (ai/mock-model.ts).
      {
        name: "mock-model",
        apply: "serve",
        // eslint-disable-next-line typescript/prefer-readonly-parameter-types -- Vite defines this callback's parameter type.
        configureServer(server) {
          server.middlewares.use("/__mock-model", mockModelHandler());
        },
      },
      // A same-origin pass-through to one model endpoint that sends no CORS headers:
      // CORS_PROXY_URL (default http://127.0.0.1:6655). Use
      // http://localhost:5173/__cors-proxy/<path> as a provider's base URL.
      {
        name: "cors-proxy",
        apply: "serve",
        // eslint-disable-next-line typescript/prefer-readonly-parameter-types -- Vite defines this callback's parameter type.
        configureServer(server) {
          server.middlewares.use("/__cors-proxy", corsProxyHandler());
        },
      },
    ],
  },
  // Site pages live in docs/; everything else in the repo root stays out of the build.
  srcDir: "docs",
  base,
  lang: "en-US",
  title: "The Third Outfit",
  description,
  cleanUrls: true,
  lastUpdated: true,
  head: [
    [
      "link",
      {
        rel: "icon",
        type: "image/svg+xml",
        href: `${base}the-third-outfit-icon.svg`,
        sizes: "any",
      },
    ],
    ["meta", { property: "og:title", content: "The Third Outfit" }],
    [
      "meta",
      {
        property: "og:description",
        content: description,
      },
    ],
  ],
  themeConfig: {
    search: { provider: "local" },
    // The mark, in burgundy on paper and in paper on charcoal. The tab icon above
    // Is a heavier cut of it.
    logo: {
      light: "/the-third-outfit-mark.svg",
      dark: "/the-third-outfit-mark-dark.svg",
      alt: "",
    },
    nav: [
      { text: "Learn", link: "/learn/", activeMatch: "^/learn/" },
      { text: "Research", link: "/research/", activeMatch: "^/research/" },
      { text: "Principles", link: "/principles" },
      // A direct link, styled as a button in proto.css: reading left, the app right.
      { text: "Canvas", link: "/canvas/", activeMatch: "^/canvas/" },
    ],
    sidebar,
    outline: { level: "deep" },
    footer: {
      message: "Fewer pieces, more outfits.",
    },
  },
});
