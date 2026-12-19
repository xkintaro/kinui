import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tokenBlocks, parseColor, inSrgbGamut, hex, toSrgbFloat } from "./helpers/tokens.mjs";

const css = readFileSync(new URL("../packages/tokens/tokens.css", import.meta.url), "utf8");
const { light, dark, vars } = tokenBlocks(css);
const themes = { light, dark };
const expected = JSON.parse(readFileSync(new URL("./fixtures/token-colors.json", import.meta.url), "utf8"));

const ACCENT = ["primary", "primary-text", "ring", "sidebar-primary", "sidebar-ring", "chart-1"];

test("every color token is written in OKLCH", () => {
  for (const [theme, tokens] of Object.entries(themes)) {
    for (const [name, value] of Object.entries(tokens)) assert.match(value, /^oklch\(/, `${theme} --${name}: ${value}`);
  }
});

test("every token stays inside the sRGB gamut, so all browsers paint the same color", () => {
  for (const [theme, tokens] of Object.entries(themes)) {
    for (const [name, value] of Object.entries(tokens)) assert.ok(inSrgbGamut(parseColor(value, vars)), `${theme} --${name} is out of sRGB gamut`);
  }
});

test("every token paints the sRGB color pinned in tests/fixtures/token-colors.json", () => {
  for (const [theme, tokens] of Object.entries(themes)) {
    assert.deepEqual(Object.keys(tokens).sort(), Object.keys(expected[theme]).sort(), `${theme}: token list differs from the fixture`);
    for (const [name, value] of Object.entries(tokens)) {
      // Alpha is compared as the browser stores legacy rgba(): in 1/255 steps.
      const [pinnedHex, pinnedAlpha = "1"] = expected[theme][name].split(" / ");
      const { alpha } = parseColor(value, vars);
      assert.equal(hex(value, vars), pinnedHex, `${theme} --${name}: ${value}`);
      const alphaDrift = Math.abs(alpha * 255 - Math.round(Number(pinnedAlpha) * 255));
      assert.ok(alphaDrift < 0.05, `${theme} --${name} alpha drifts ${alphaDrift.toFixed(3)}/255 from ${pinnedAlpha}`);
      // Close to the exact pinned value, not just the same after rounding: colors the browser
      // derives with alpha or color-mix() (focus ring at 50%, border/80) then match too.
      // Surfaces designed directly in OKLCH have no earlier hex value to match.
      if (expected.$designedInOklch?.[theme]?.includes(name)) continue;
      const pinned = pinnedHex.slice(1).match(/../g).map(h => parseInt(h, 16));
      const drift = Math.max(...toSrgbFloat(value, vars).map((v, i) => Math.abs(v - pinned[i])));
      assert.ok(drift < 0.05, `${theme} --${name} drifts ${drift.toFixed(3)}/255 from ${expected[theme][name]}`);
    }
  }
});

test("the accent family follows --brand-hue", () => {
  assert.match(vars["--brand-hue"] ?? "", /^\d+(\.\d+)?$/, "--brand-hue must be a plain number on :root");
  for (const [theme, tokens] of Object.entries(themes)) {
    for (const name of ACCENT) assert.ok(tokens[name].includes("var(--brand-hue)"), `${theme} --${name} does not use --brand-hue`);
  }
});
