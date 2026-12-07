import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { tokenBlocks } from "./helpers/tokens.mjs";

const root = new URL("../", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");
const json = path => JSON.parse(read(path));
const packages = {
  tokens: json("packages/tokens/package.json"),
  tailwind: json("packages/tailwind/package.json"),
};
const cssFiles = dir => readdirSync(new URL(dir, root)).filter(name => name.endsWith(".css"));

test("every package export resolves to a file inside the package", () => {
  for (const [dir, pkg] of Object.entries(packages)) {
    for (const value of Object.values(pkg.exports)) {
      const targets = typeof value === "string" ? [value] : Object.values(value);
      for (const target of targets) assert.ok(existsSync(new URL(`packages/${dir}/${target}`, root)), `${pkg.name}: ${target}`);
    }
    assert.deepEqual(pkg.files, ["*.css", "README.md"], pkg.name);
    assert.equal(pkg.publishConfig.access, "public", pkg.name);
  }
});

test("@kinui/tokens is plain CSS with no Tailwind syntax or Tailwind dependency", () => {
  for (const file of cssFiles("packages/tokens/")) {
    const css = read(`packages/tokens/${file}`);
    for (const directive of ["@apply", "@theme", "@custom-variant", "@tailwind", "@utility", "@plugin"]) {
      assert.ok(!css.includes(directive), `${file} uses ${directive}`);
    }
  }
  const pkg = packages.tokens;
  assert.ok(!("peerDependencies" in pkg));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ["@fontsource-variable/geist", "@fontsource-variable/jetbrains-mono"]);
});

test("@kinui/tailwind depends on the matching @kinui/tokens version and avoids @apply", () => {
  assert.equal(packages.tailwind.dependencies["@kinui/tokens"], packages.tokens.version);
  assert.equal(packages.tailwind.peerDependencies.tailwindcss, "^4.0.0");
  for (const file of cssFiles("packages/tailwind/")) assert.ok(!read(`packages/tailwind/${file}`).includes("@apply"), file);
});

test("light and dark palettes expose the same semantic tokens", () => {
  const { light, dark } = tokenBlocks(read("packages/tokens/tokens.css"));
  assert.deepEqual(Object.keys(light).sort(), Object.keys(dark).sort());
  for (const token of ["background", "foreground", "primary", "primary-foreground", "primary-text", "sidebar", "chart-1", "destructive"]) {
    assert.ok(token in light, token);
  }
});

test("font imports resolve, include the Turkish latin-ext subset and do not require next/font", () => {
  const require = createRequire(new URL("packages/tokens/package.json", root));
  const css = read("packages/tokens/fonts.css");
  const imports = [...css.matchAll(/@import "([^";]+)"/g)].map(match => match[1]);
  assert.equal(imports.length, 2);
  for (const specifier of imports) assert.ok(readFileSync(require.resolve(specifier), "utf8").includes("latin-ext"), specifier);
  assert.ok(css.includes('"Geist Variable"'));
  assert.ok(css.includes('"JetBrains Mono Variable"'));
});

test("Tailwind adapter maps every color token without cyclic font variables", () => {
  const css = read("packages/tailwind/theme.css");
  assert.ok(css.includes("@custom-variant dark"));
  const { light } = tokenBlocks(read("packages/tokens/tokens.css"));
  for (const token of Object.keys(light)) {
    assert.ok(css.includes(`--color-${token}: var(--${token})`), `missing Tailwind mapping for --${token}`);
  }
  assert.ok(css.includes("--font-heading: var(--font-jetbrains-mono)"));
  assert.ok(!/--font-(sans|mono|heading): var\(--font-(sans|mono|heading)\)/.test(css));
});

test("Tailwind entry imports the token layer and its own files in cascade order", () => {
  const imports = [...read("packages/tailwind/index.css").matchAll(/@import "([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(imports, [
    "@kinui/tokens/fonts.css",
    "@kinui/tokens/tokens.css",
    "./theme.css",
    "@kinui/tokens/base.css",
    "./shadcn.css",
  ]);
  for (const specifier of imports.filter(item => item.startsWith("@kinui/tokens/"))) {
    assert.ok("." + specifier.slice("@kinui/tokens".length) in packages.tokens.exports, specifier);
  }
});

test("every data-slot styled by shadcn.css still exists in the demo components", () => {
  const slots = [...read("packages/tailwind/shadcn.css").matchAll(/\[data-slot="([^"]+)"\]/g)].map(match => match[1]);
  assert.ok(slots.length > 0);
  const sources = readdirSync(new URL("apps/demo/components/ui/", root))
    .map(name => read(`apps/demo/components/ui/${name}`))
    .join("\n");
  // Plain elements write data-slot="x"; Base UI's useRender sets it through state: { slot: "x" }.
  for (const slot of slots) {
    const found = sources.includes(`data-slot="${slot}"`) || sources.includes(`slot: "${slot}"`);
    assert.ok(found, `data-slot="${slot}" no longer exists`);
  }
});
