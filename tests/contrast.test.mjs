import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tokenBlocks, contrast } from "./helpers/tokens.mjs";

const { light, dark, vars } = tokenBlocks(readFileSync(new URL("../packages/tokens/tokens.css", import.meta.url), "utf8"));
const themes = { light, dark };

// WCAG 2.2 AA: 4.5:1 for normal text (1.4.3), 3:1 for UI components and focus indicators (1.4.11).
const TEXT = 4.5;
const NON_TEXT = 3;

const surfaces = ["background", "card", "popover", "secondary", "muted", "accent", "sidebar", "sidebar-accent"];

const textPairs = [
  ["foreground", "background"],
  ["card-foreground", "card"],
  ["popover-foreground", "popover"],
  ["primary-foreground", "primary"],
  ["secondary-foreground", "secondary"],
  ["muted-foreground", "muted"],
  ["muted-foreground", "background"],
  ["muted-foreground", "card"],
  ["accent-foreground", "accent"],
  ["destructive-foreground", "destructive"],
  ["sidebar-foreground", "sidebar"],
  ["sidebar-primary-foreground", "sidebar-primary"],
  ["sidebar-accent-foreground", "sidebar-accent"],
  // --primary-text is the accent for text and links on every regular surface.
  ...surfaces.map(surface => ["primary-text", surface]),
];

const nonTextPairs = [
  ["ring", "background"],
  ["ring", "card"],
  ["sidebar-ring", "sidebar"],
  ["destructive", "background"],
];

for (const [name, tokens] of Object.entries(themes)) {
  test(`${name}: text pairs meet WCAG AA ${TEXT}:1`, () => {
    for (const [fg, bg] of textPairs) {
      const ratio = contrast(tokens[fg], tokens[bg], vars);
      assert.ok(ratio >= TEXT, `${name} --${fg} on --${bg}: ${ratio.toFixed(2)}:1 < ${TEXT}:1`);
    }
  });

  test(`${name}: focus rings and non-text indicators meet ${NON_TEXT}:1`, () => {
    for (const [fg, bg] of nonTextPairs) {
      const ratio = contrast(tokens[fg], tokens[bg], vars);
      assert.ok(ratio >= NON_TEXT, `${name} --${fg} on --${bg}: ${ratio.toFixed(2)}:1 < ${NON_TEXT}:1`);
    }
  });
}

test("light --primary is a fill color only: too low for text, which is why --primary-text exists", () => {
  // Documented exception. If this starts passing 4.5:1, --primary-text may no longer be needed.
  assert.ok(contrast(themes.light.primary, themes.light.background, vars) < TEXT);
  assert.notEqual(themes.light["primary-text"], themes.light.primary);
});
