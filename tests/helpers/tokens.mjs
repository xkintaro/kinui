import { contrast as colorContrast, toSrgb8, toSrgbFloat, parseColor, inSrgbGamut } from "./color.mjs";

// Variables in tokens.css that are not colors (inputs to the color tokens).
export const PARAMETERS = ["brand-hue"];

// Parses the :root (light) and .dark blocks of packages/tokens/tokens.css.
// Returns color tokens per theme plus the shared parameters (declared on :root).
export function tokenBlocks(css) {
  const block = selector => {
    const match = css.match(new RegExp(`(?:^|\\n)${selector.replace(".", "\\.")}\\s*\\{([^}]+)\\}`));
    if (!match) throw new Error(`no ${selector} block in tokens.css`);
    return Object.fromEntries([...match[1].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]));
  };
  const split = all => Object.fromEntries(Object.entries(all).filter(([name]) => !PARAMETERS.includes(name)));
  const root = block(":root");
  const dark = block(".dark");
  const vars = Object.fromEntries(PARAMETERS.filter(name => name in root).map(name => [`--${name}`, root[name]]));
  return { light: split(root), dark: split(dark), vars };
}

export const contrast = (a, b, vars) => colorContrast(a, b, vars);

export const hex = (value, vars) => "#" + toSrgb8(value, vars).map(c => c.toString(16).padStart(2, "0")).join("");

export { parseColor, inSrgbGamut, toSrgbFloat };
