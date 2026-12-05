import assert from "node:assert/strict";
import { test } from "vite-plus/test";
import { chromaOf, contrastOf, contrastWord, lightnessOf } from "./colour";

test("lightness runs from black to white, and greys have no chroma", () => {
  assert.equal(lightnessOf("#000000"), 0);
  assert.equal(lightnessOf("#ffffff"), 100);
  assert.equal(chromaOf("#808080"), 0);
  assert.ok(chromaOf("#b23a3a") > chromaOf("#d9c8a9"));
});

test("contrast is the gap in lightness, put into three words", () => {
  assert.equal(contrastOf("#000000", "#ffffff"), 100);
  assert.equal(contrastWord(contrastOf("#d9c8a9", "#d9c8a9")), "Tonal");
  assert.equal(contrastWord(35), "Medium");
  assert.equal(contrastWord(80), "High");
});
