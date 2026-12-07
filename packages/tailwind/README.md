# @kinui/tailwind

kinui theme for Tailwind CSS v4 and shadcn/ui. Maps [`@kinui/tokens`](https://www.npmjs.com/package/@kinui/tokens) to Tailwind utilities (`bg-primary`, `text-primary-text`, `rounded-lg`, …) and adds the `dark` variant and fonts.

```bash
npm install @kinui/tailwind
```

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@kinui/tailwind";
```

Remove the default shadcn `:root` / `.dark` color blocks and `@theme inline` mappings from your CSS; this package provides them.

| Export | Contents |
|---|---|
| `@kinui/tailwind` | Tokens, fonts, Tailwind mappings, base styles, shadcn label fonts |
| `@kinui/tailwind/theme.css` | Only `@theme inline` mappings and the `dark` variant |
| `@kinui/tailwind/shadcn.css` | Mono font for shadcn badges, labels, table heads and sidebar labels |

MIT
