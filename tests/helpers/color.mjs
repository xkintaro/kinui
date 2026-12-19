// Color math for the token tests: sRGB <-> OKLab/OKLCH (Björn Ottosson's matrices)
// and WCAG 2.x contrast. Token values are CSS strings: #rrggbb, rgba(r, g, b, a)
// or oklch(L% C H [/ a]), where H may be var(--name) resolved through `vars`.

const toLinear = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function srgbToOklch([r, g, b]) {
  const [lr, lg, lb] = [r, g, b].map(v => toLinear(v / 255));
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  let H = (Math.atan2(bb, a) * 180) / Math.PI;
  if (H < 0) H += 360;
  return { L, C: Math.hypot(a, bb), H };
}

// Returns linear-light sRGB channels (may fall outside 0..1 when out of gamut).
export function oklchToLinearSrgb({ L, C, H }) {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export const inSrgbGamut = color => oklchToLinearSrgb(color).every(v => v >= -1e-4 && v <= 1 + 1e-4);

// 8-bit sRGB, as the browser paints it.
export function oklchToSrgb8(color) {
  return oklchToLinearSrgb(color).map(v => Math.round(Math.min(1, Math.max(0, toGamma(Math.min(1, Math.max(0, v))))) * 255));
}

// A number, a percentage, var(--x) or calc(var(--x) +/- n).
const number = (text, vars) => {
  const ref = text.match(/^var\((--[\w-]+)\)$/);
  if (ref) {
    if (!(ref[1] in vars)) throw new Error(`unknown variable ${ref[1]}`);
    return number(vars[ref[1]], vars);
  }
  const sum = text.match(/^calc\(\s*(var\(--[\w-]+\))\s*([+-])\s*([\d.]+)\s*\)$/);
  if (sum) return number(sum[1], vars) + (sum[2] === "+" ? 1 : -1) * Number(sum[3]);
  if (!/^[\d.]+%?$/.test(text)) throw new Error(`unsupported number: ${text}`);
  return Number(text.replace("%", ""));
};

// Parses a token value into { L, C, H, alpha } in OKLCH (L as 0..1).
export function parseColor(value, vars = {}) {
  const v = value.trim();
  let m;
  if ((m = v.match(/^#([0-9a-f]{6})$/i))) {
    const rgb = [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16));
    return { ...srgbToOklch(rgb), alpha: 1 };
  }
  if ((m = v.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/))) {
    return { ...srgbToOklch([m[1], m[2], m[3]].map(Number)), alpha: m[4] === undefined ? 1 : Number(m[4]) };
  }
  if ((m = v.match(/^oklch\(\s*([\d.]+%)\s+([\d.]+)\s+(calc\([^()]*\([^()]*\)[^()]*\)|var\(--[\w-]+\)|[\d.]+)\s*(?:\/\s*([\d.]+)\s*)?\)$/))) {
    return { L: number(m[1], vars) / 100, C: number(m[2], vars), H: number(m[3], vars), alpha: m[4] === undefined ? 1 : Number(m[4]) };
  }
  throw new Error(`unsupported color: ${value}`);
}

export const toSrgb8 = (value, vars) => oklchToSrgb8(parseColor(value, vars));

// Unrounded sRGB in 0..255 units, to check how close a token is to a pinned 8-bit color.
export const toSrgbFloat = (value, vars) =>
  oklchToLinearSrgb(parseColor(value, vars)).map(v => toGamma(Math.min(1, Math.max(0, v))) * 255);

export function luminance(value, vars) {
  const [r, g, b] = toSrgb8(value, vars).map(c => toLinear(c / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b, vars) {
  const [hi, lo] = [luminance(a, vars), luminance(b, vars)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
