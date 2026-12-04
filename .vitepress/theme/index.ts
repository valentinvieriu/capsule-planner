import DefaultTheme from "vitepress/theme-without-fonts";
import type { Theme } from "vitepress";
import { defineAsyncComponent, h } from "vue";
import CapsulePreview from "./components/capsule-preview.vue";
import QuoteBlock from "./components/quote-block.vue";
import "./tokens.css";
import "./style.css";
import "./tools.css";
import "./proto.css";

const theme: Theme = {
  extends: DefaultTheme,
  // The home hero shows the example capsule in its image column.
  Layout: () =>
    // eslint-disable-next-line unicorn/no-null -- Vue's h() takes null props when only slots are passed.
    h(DefaultTheme.Layout, null, {
      "home-hero-image": () => h(CapsulePreview),
    }),
  // eslint-disable-next-line oxlint/prefer-readonly-parameter-types
  enhanceApp({ app }) {
    app.component("QuoteBlock", QuoteBlock);
    // The app loads only on its own page, so the guide's pages do not carry it.
    app.component(
      "CapsuleCanvas",
      defineAsyncComponent(() => import("./tools/capsule-canvas/ui/capsule-canvas.vue")),
    );
  },
};

export default theme;
