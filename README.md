# kinui

#FF7899 pembe vurgulu açık/koyu tema: renk tokenları, Geist + JetBrains Mono fontları ve temel tipografi. Tokenlar framework'ten bağımsız düz CSS değişkenleridir; Tailwind CSS v4 ve shadcn/ui için ayrı bir adaptör paketi vardır.

| Paket | İçerik | Ne zaman |
|---|---|---|
| [`@kinui/tokens`](packages/tokens) | Renk tokenları, fontlar, temel stiller. Bağımlılık olarak yalnızca fontlar. | React, Vue, Svelte, Astro, düz HTML: Tailwind olmayan her proje |
| [`@kinui/tailwind`](packages/tailwind) | `@theme inline` eşlemeleri, `dark` varyantı, shadcn etiket fontları. `@kinui/tokens`'u kendisi kurar. | Tailwind v4 + shadcn/ui projeleri |

Renk değerleri yalnızca `packages/tokens/tokens.css` içinde tanımlıdır. Tailwind adaptörü renk değeri içermez, sadece `--color-primary: var(--primary)` gibi eşlemeler yapar.

[![@kinui/tokens](https://img.shields.io/npm/v/@kinui/tokens?label=%40kinui%2Ftokens)](https://www.npmjs.com/package/@kinui/tokens) [![@kinui/tailwind](https://img.shields.io/npm/v/@kinui/tailwind?label=%40kinui%2Ftailwind)](https://www.npmjs.com/package/@kinui/tailwind)

> kinui, `@xkintaro/aether-theme` paketinin devamıdır. Eski tek paketli sürüm `v0.1.0` git etiketinde durur ve `npm install git+https://github.com/xkintaro/kinui.git#v0.1.0` ile kurulmaya devam eder. Yeni projelerde `@kinui/tailwind` ya da `@kinui/tokens` kullan.

## Kullanım

### Tailwind v4 + shadcn/ui

```bash
npm install @kinui/tailwind
```

`globals.css`:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@kinui/tailwind";
```

Projedeki eski `:root` / `.dark` renk tanımlarını, `@theme inline` eşlemelerini ve `next/font` font değişkenlerini kaldır. `components.json` ve bileşen dosyaları olduğu gibi kalır.

```tsx
<Button>Kaydet</Button>
<a className="text-primary-text underline">Ayrıntılar</a>
```

### Tailwind olmadan

```bash
npm install @kinui/tokens
```

```css
@import "@kinui/tokens";

.button {
  background: var(--primary);
  color: var(--primary-foreground);
  border-radius: 0.75rem;
}
.link {
  color: var(--primary-text);
}
```

Tek tek de alınabilir: `@kinui/tokens/tokens.css` (yalnızca renkler), `@kinui/tokens/fonts.css`, `@kinui/tokens/base.css`. Temel stiller yerel `@layer base` içindedir; uygulamanın kendi CSS'i her zaman önceliklidir.

### Koyu tema

`<html>` üzerindeki `.dark` sınıfı koyu temayı seçer. Tema seçimini saklamak ve değiştirmek uygulamanın işidir (Next.js'te `next-themes`, diğerlerinde birkaç satır JavaScript).

### Renk tokenları

shadcn adlandırmasını izler: `background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive` (her biri `-foreground` eşiyle), `border`, `input`, `ring`, `sidebar-*`, `chart-1` … `chart-5`.

`--primary` bir dolgu rengidir: açık zeminde kontrastı 1.93:1 olduğu için metinde kullanılmaz. Metin ve linkler için `--primary-text` kullan (Tailwind'de `text-primary-text`). Açıkta `#a82a52`, koyuda `#ff7899`; tüm normal yüzeylerde en az 4.5:1.

Değerler OKLCH ile yazılır: `oklch(açıklık doygunluk ton)`. Vurgu ailesi (`primary`, `primary-text`, `ring`, `sidebar-primary`, `sidebar-ring`, `chart-1`) tonunu tek bir değişkenden alır:

```css
:root {
  --brand-hue: 250; /* pembe (6.704) yerine mavi vurgu */
}
```

`tests/fixtures/token-colors.json` her tokenın ekrana basılan sRGB değerini sabitler. Bir renk değişikliği bu dosya da güncellenmeden testlerden geçmez; böylece kazara renk kayması olmaz.

## Geliştirme

Node.js 22. Repo kökünde:

```bash
npm ci
npm run dev
```

http://127.0.0.1:3000 adresinde demo açılır. Demo paketlere workspace üzerinden bağlıdır; `packages/` altındaki CSS değişiklikleri anında görünür.

```text
packages/tokens/     @kinui/tokens: tokens.css, fonts.css, base.css
packages/tailwind/   @kinui/tailwind: theme.css, shadcn.css
apps/demo/           Next.js 16 + Base UI shadcn önizlemesi (66 bileşen)
tests/               Paket, kontrast ve katalog testleri
```

| Komut | Ne yapar |
|---|---|
| `npm test` | Paket yapısı, açık/koyu token eşitliği, Tailwind eşlemeleri, WCAG kontrast oranları, demo kataloğu |
| `npm run typecheck` | Demo TypeScript kontrolü |
| `npm run build` | Demo derlemesi |
| `npm run pack:check` | Yayımlanacak paket içeriklerini listeler |

Kontrast testi açık ve koyu temada metin çiftleri için 4.5:1, odak halkaları için 3:1 arar. Bir rengi değiştirdiğinde bu test kırılırsa değer erişilebilirlik sınırının altına düşmüştür.

### Demo

Ana sayfa aranabilir bir katalogdur; shadcn dokümantasyonundaki 66 bileşenin her biri `/components/<bilesen>` adresinde açılır. Liste `apps/demo/lib/component-catalog.json` içindedir ve testlerde `tests/fixtures/docs-component-snapshot.json` (19 Ekim 2026'da dokümandan çıkarılan liste) ile karşılaştırılır. Kaynak ve lisans bilgisi `apps/demo/THIRD_PARTY_NOTICES.md` içindedir.

Windows'ta Turbopack alt süreç hatası görüldüğü için demo Webpack ile çalışır.

### Sürüm ve yayın

İki paket aynı sürüm numarasıyla yükseltilir; `@kinui/tailwind` tam olarak eşleşen `@kinui/tokens` sürümüne bağlıdır (testler bunu kontrol eder). Paketler npm'deki `kinui` org'u altında yayımlanır; hesapta 2FA açıktır ve her yayın tarayıcıdan onay ister.

Yeni sürüm için iki `package.json`'daki `version` alanını ve `@kinui/tailwind` içindeki `@kinui/tokens` bağımlılığını birlikte yükselt, `npm install` ile kilit dosyasını güncelle, testleri çalıştır ve önce tokens'ı yayımla:

```bash
npm publish --workspace=@kinui/tokens
npm publish --workspace=@kinui/tailwind
```

Yeni paketler registry'de birkaç dakika içinde görünür. Her yayın paket başına bir git etiketiyle işaretlenir: `@kinui/tokens@0.1.0`, `@kinui/tailwind@0.1.0`. (`v0.1.0` etiketi eski `@xkintaro/aether-theme` sürümüne aittir.)

## Lisans

MIT, bkz. [LICENSE](LICENSE). Font lisansları kendi `@fontsource-variable` paketlerindedir.
