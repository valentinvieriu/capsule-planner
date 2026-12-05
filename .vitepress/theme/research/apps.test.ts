import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "vite-plus/test";
import { apps, shownPatterns } from "./apps";
import { patternIds } from "./patterns";

const imageDir = fileURLToPath(new URL("../../../docs/public/research/apps/", import.meta.url));

test("every screen has its image, a known pattern, a source and words", () => {
  for (const app of apps) {
    for (const screen of app.screens) {
      assert.ok(screen.file.startsWith(`${app.id}/`), screen.file);
      assert.ok(existsSync(`${imageDir}${screen.file}.webp`), `missing ${screen.file}.webp`);
      assert.ok(patternIds.includes(screen.pattern), screen.pattern);
      assert.match(screen.source, /^https:\/\//u, screen.file);
      assert.ok(screen.alt.length > 0 && screen.caption.length > 0, screen.file);
    }
  }
});

test("an app's listed patterns are the ones no screen shows", () => {
  for (const app of apps) {
    const shown = new Set(shownPatterns(app));
    assert.deepEqual(
      app.listed.filter((id) => shown.has(id)),
      [],
      app.id,
    );
  }
});

test("app ids and screen files are unique", () => {
  const files = apps.flatMap((app) => app.screens.map((screen) => screen.file));
  assert.equal(new Set(apps.map((app) => app.id)).size, apps.length);
  assert.equal(new Set(files).size, files.length);
});
