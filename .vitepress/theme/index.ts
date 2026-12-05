import DefaultTheme from "vitepress/theme-without-fonts";
import type { Theme } from "vitepress";
import { defineAsyncComponent, h } from "vue";
import CapsuleFigure from "./components/capsule-figure.vue";
import CapsuleSheet from "./components/capsule-sheet.vue";
import AppMatrix from "./components/app-matrix.vue";
import AppSheet from "./components/app-sheet.vue";
import PatternGallery from "./components/pattern-gallery.vue";
import QuoteBlock from "./components/quote-block.vue";
import ResearchScreen from "./components/research-screen.vue";
import "./tokens.css";
import "./style.css";
import "./tools.css";
import "./proto.css";
import "./research/research.css";

const theme: Theme = {
  extends: DefaultTheme,
  // The home hero shows the example capsule in its image column.
  Layout: () =>
    // eslint-disable-next-line unicorn/no-null -- Vue's h() takes null props when only slots are passed.
    h(DefaultTheme.Layout, null, {
      "home-hero-image": () =>
        h(CapsuleSheet, { class: "hero-figure", variant: "pieces", compact: true }),
    }),
  // eslint-disable-next-line oxlint/prefer-readonly-parameter-types
  enhanceApp({ app }) {
    app.component("QuoteBlock", QuoteBlock);
    // The guide's figures, used in Markdown without an import.
    app.component("CapsuleSheet", CapsuleSheet);
    app.component("CapsuleFigure", CapsuleFigure);
    // The research pages' app comparison, drawn from research/apps-data.ts.
    app.component("AppMatrix", AppMatrix);
    app.component("AppSheet", AppSheet);
    app.component("PatternGallery", PatternGallery);
    app.component("ResearchScreen", ResearchScreen);
    // The app loads only on its own page, so the guide's pages do not carry it.
    app.component(
      "CapsuleCanvas",
      defineAsyncComponent(() => import("./tools/capsule-canvas/ui/capsule-canvas.vue")),
    );
  },
};

export default theme;
