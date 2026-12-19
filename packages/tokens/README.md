# @kinui/tokens

kinui color tokens, fonts and base styles as plain CSS variables. No Tailwind, no build step, no framework.

```bash
npm install @kinui/tokens
```

```css
@import "@kinui/tokens";          /* fonts + tokens + base */

/* or pick what you need */
@import "@kinui/tokens/tokens.css";
@import "@kinui/tokens/fonts.css";
@import "@kinui/tokens/base.css";
```

Light values are on `:root`, dark values on `.dark`. Add the `dark` class to `<html>` to switch.

Token names follow shadcn/ui: `--background`, `--foreground`, `--primary`, `--primary-foreground`, `--card`, `--muted`, `--accent`, `--destructive`, `--border`, `--ring`, `--sidebar-*`, `--chart-1` … `--chart-5`.

`--primary` is a fill color. For text and links use `--primary-text`, which meets WCAG AA (4.5:1) on every regular surface in both themes.

Colors are written in OKLCH. The accent family (`--primary`, `--primary-text`, `--ring`, `--sidebar-primary`, `--sidebar-ring`, `--chart-1`) takes its hue from one variable:

```css
:root {
  --brand-hue: 250; /* blue accent instead of pink (6.704) */
}
```

For Tailwind CSS v4 and shadcn/ui use [`@kinui/tailwind`](https://www.npmjs.com/package/@kinui/tailwind).

MIT
