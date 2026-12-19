# QR Generator: Implementation Plan

Spec: `docs/superpowers/specs/2026-12-18-qr-generator-design.md` (approved 2026-12-18).
Read it first. Section numbers below (§5.6 and so on) refer to it.

## Ground rules

- **Stack:** React + TypeScript (strict) + Vite, `pnpm`. Rendering with
  `qr-code-styling`. Scanning with `zxing-wasm`. Unit tests with Vitest. Browser tests
  with Playwright.
- **TDD for everything in `src/lib/`:** pure logic gets a failing test first. UI tasks are
  verified by Playwright specs and a manual check in the browser.
- **No runtime network calls.** Every asset (wasm, icons, fonts) is bundled. Task 7
  covers the one trap here: `zxing-wasm` fetches its `.wasm` from a CDN by default.
- **One commit per task** (or per sub-step where marked), message `<area>: <what>`,
  ending with the attribution trailer. Run `pnpm test` and `pnpm typecheck` before
  each commit.
- Install the latest versions of the libraries at install time. Don't copy version numbers
  from memory.

## Target structure

```
src/
  lib/
    encode/        url.ts text.ts wifi.ts vcard.ts email.ts phone.ts sms.ts index.ts (+ *.test.ts)
    capacity.ts    qr version / density / overflow
    style.ts       Style type, defaults, resolveEcLevel, toQrCodeStylingOptions
    checks.ts      contrast, inverted, logo size, density → Warning[]
    verdict.ts     decode results + warnings → ✅/⚠️/❌
    storage.ts     safe localStorage, last style, saved styles
    filename.ts
  qr/
    useQrPreview.ts   qr-code-styling instance bound to a DOM node
    exportQr.ts       PNG/SVG blob at export size, clipboard copy
    scan.ts           zxing-wasm setup (local wasm) + decodeAt(size)
    useScanTest.ts    debounced scan → verdict
  icons/           bundled SVG strings (lucide + simple-icons) + index.ts
  components/
    App.tsx  Layout.tsx
    content/  TypeChips.tsx  forms/*.tsx  CapacityMeter.tsx
    style/    Section.tsx  DotsSection.tsx  CornersSection.tsx  ColorsSection.tsx
              LogoSection.tsx  SizeSection.tsx  SavedStylesSection.tsx  Swatch.tsx
    preview/  PreviewPanel.tsx  ScanStatus.tsx  DownloadButtons.tsx
  state/     store.ts (content per type, style, export size)
e2e/         *.spec.ts
wrangler.jsonc
```

---

## Task 0: Scaffold

1. `pnpm create vite . --template react-ts`, keeping the existing `.git`.
2. Add dev dependencies: `vitest`, `@vitest/coverage-v8`, `jsdom`,
   `@testing-library/react`, `@playwright/test`, `prettier`. Add dependencies:
   `qr-code-styling`, `qrcode-generator`, `zxing-wasm`.
3. Scripts: `dev`, `build`, `preview`, `test` (vitest run), `test:watch`,
   `typecheck` (`tsc -b --noEmit`), `e2e` (playwright, using `vite preview` as webServer).
4. `.gitignore`: add `.superpowers/`, `test-results/`, `playwright-report/`.
5. `wrangler.jsonc`:
   ```jsonc
   {
     "name": "qr-generator",
     "compatibility_date": "2026-12-01",
     "assets": { "directory": "./dist", "not_found_handling": "single-page-application" }
   }
   ```
6. Replace the Vite demo with an empty `App` that renders "QR Generator".
7. A trivial Vitest test and Playwright test (the page loads and shows the title) to prove both runners work.

**Done when:** `pnpm build && pnpm test && pnpm e2e` all pass. Commit.

## Task 1: Content encoders (TDD) — §5.1

One file and one test file per type. Each exports `encodeX(fields): string` and
`isEmptyX(fields): boolean`. `index.ts` exports a `ContentType` union, a `Fields` map
and `encode(type, fields)`.

Required test cases (write them first):

- **url:** `example.com` → `https://example.com`; keeps `http://…`, `https://…` and
  other schemes (`ftp:`, `mailto:`) untouched; trims whitespace; empty → empty.
- **text:** passes through unchanged, including newlines and emoji.
- **wifi:**
  - `{ssid:'Home', password:'p@ss', security:'WPA', hidden:false}` →
    `WIFI:T:WPA;S:Home;P:p@ss;H:false;;`
  - Escapes `\ ; , : "` in the SSID and password: `My;Net` → `S:My\;Net`.
  - `security:'nopass'` → `T:nopass`, and the `P:` field is omitted.
  - WPA2 and WPA3 both encode as `T:WPA` (that's what scanners recognize). The UI label
    still shows WPA/WPA2/WPA3.
- **vcard:** 3.0 output with CRLF line endings: `BEGIN:VCARD`, `VERSION:3.0`,
  `N:Last;First;;;`, `FN:First Last`, then `TEL`, `EMAIL`, `ORG`, `TITLE`, `URL`,
  `ADR:;;<street>;;;;` only when filled in, then `END:VCARD`. Escapes `, ; \` and
  newlines per RFC 2426. If only the company is set, `FN` falls back to it.
- **email:** `mailto:a@b.co?subject=Hi%20there&body=Line1%0D%0ALine2`, with the query
  omitted when empty.
- **phone:** `tel:+573001234567`, stripping spaces, dashes and parentheses and keeping
  a leading `+`.
- **sms:** `SMSTO:+573001234567:Hello`, with the number cleaned the same way as phone.

**Done when:** all encoder tests pass. Commit.

## Task 2: Capacity (TDD) — §5.1

`capacity.ts` uses `qrcode-generator` (already a dependency of `qr-code-styling`):

```ts
type Capacity =
  | { ok: true; version: number; modules: number; bytes: number; fill: number;
      density: 'simple' | 'dense' | 'very dense' }
  | { ok: false; bytes: number; reason: 'too-long' };
function measure(data: string, ec: 'L'|'M'|'Q'|'H'): Capacity
```

- `bytes` = UTF-8 byte length.
- Version: `qrcode(0, ec)`, then `addData(data, 'Byte')`, `make()`, and
  `getModuleCount()`, where version = (modules − 17) / 4. Catch the overflow error and
  return `too-long`.
- `fill` = bytes ÷ the byte-mode capacity of version 40 at that EC level (2953 / 2331 /
  1663 / 1273). Use it for the meter bar. Warn above 0.8.
- `density`: version ≤ 6 → simple, ≤ 15 → dense, otherwise very dense. *(Tunable.)*

Tests: a short URL gives version 1–3 and "simple". 3000 bytes at L gives `too-long`.
The same data gives a higher version at H than at L. Multibyte characters count as
UTF-8 bytes.

## Task 3: Style model (TDD) — §5.2–5.5

`style.ts`:

```ts
type Style = {
  dots: { type: DotType; color: string;
          gradient: null | { type: 'linear'|'radial'; rotationDeg: number; from: string; to: string } };
  corners: { square: { type: 'square'|'dot'|'extra-rounded'; color: string | null };  // null = same as dots
             dot:    { type: 'square'|'dot'; color: string | null } };
  background: { color: string; transparent: boolean };
  logo: null | { src: string /* data URL */; kind: 'upload'|'icon'; iconId?: string;
                 size: number /* 0.1–0.5 coefficient */; margin: number; hideBackgroundDots: boolean };
  quietZoneModules: number;          // default 4
  ec: 'auto' | 'L'|'M'|'Q'|'H';
  schemaVersion: 1;
};
```

- `DEFAULT_STYLE`: black square dots on white, square eyes, no logo, 4-module quiet
  zone, `ec: 'auto'`.
- `resolveEcLevel(style)` returns `'H'` when there's a logo, `'M'` without one, and
  the manual value when one is set.
- `toQrCodeStylingOptions(style, data, sizePx, modules)` maps onto the library's
  options. The quiet zone in modules becomes the library's pixel `margin`:
  `margin = round(sizePx * q / (modules + 2q))`, and the drawing width is the rest. It
  maps the gradient angle from degrees to radians, and corner colors fall back to the
  dot color/gradient.

Tests: EC resolution for every combination. The margin math (21 modules, q=4, 1000 px
gives ≈ 276 px total margin, 138 per side). Null corner colors inherit. A gradient
maps to the library's `colorStops` shape.

## Task 4: Checks (TDD) — §5.6

`checks.ts` exports `runChecks(style, capacity): Warning[]`, where
`Warning = { code: 'low-contrast'|'inverted'|'logo-too-large'|'too-dense'|'transparent-bg'; message: string }`.

- Contrast is the WCAG relative-luminance ratio between the background and the dot
  color. With a gradient, use the **worst** stop. With eye colors set, check those too.
  A ratio below 4 gives `low-contrast`.
- If the dots' luminance is higher than the background's, the code is `inverted`.
- The safe logo size coefficient per EC level is L 0.15, M 0.2, Q 0.25, H 0.3
  *(tunable constants, exported)*. Over that gives `logo-too-large`.
- `capacity.density === 'very dense'` gives `too-dense`.
- A transparent background gives `transparent-bg`. It's a note rather than a risk:
  give it a severity field and leave it out of the verdict downgrade.

Tests cover each warning firing and not firing, plus the worst-gradient-stop case.

## Task 5: Verdict (TDD) — §5.6

`verdict.ts` contains the rule exactly as written in the spec:

```ts
type DecodeResult = { ok: boolean; text?: string };
function verdict(expected: string, full: DecodeResult, small: DecodeResult, warnings: Warning[]):
  { level: 'ok'|'warn'|'fail'; reasons: string[] }
```

- `fail` when both decodes fail, or any successful decode's text differs from `expected`.
- `warn` when exactly one decode fails, or any risk warning is present (`transparent-bg`
  doesn't count).
- `ok` otherwise.

Tests: a truth table over full/small success × mismatch × warnings present or absent.

## Task 6: Storage (TDD) — §5.7

`storage.ts`:
- `safeGet/safeSet(key)` wrap `localStorage` in try/catch and return `null`/`false` on
  failure.
- Keys: `qr.lastStyle`, `qr.lastType`, `qr.savedStyles`. Values are JSON with
  `schemaVersion`. Bad or unknown data falls back to defaults and never throws.
- Saved styles: `list()`, `save(name, style)` (replaces on the same name), `rename`,
  `remove`. Each item is `{ id, name, style, createdAt }`.
- Content is never written.

Tests: a round trip, corrupt JSON giving defaults, a storage that throws on `setItem`
(the save returns false and the app continues), and a check that content keys are never set.

`filename.ts`: `qr-<type>-<yyyymmdd-hhmm>.<ext>` using local time. Write a test.

## Task 7: QR rendering and scanning (browser modules)

**7a. `useQrPreview(containerRef, data, style)`**
- Creates one `QRCodeStyling` instance and calls `.update()` on changes (no
  re-creation). It renders as SVG in the preview at a fixed screen size (around 320 px,
  fitting the column).
- Gets the module count from `measure()` (Task 2) for the margin math.
- Updates the preview on every change, with at most one `requestAnimationFrame`
  throttle. Typing must never lag.

**7b. `exportQr.ts`**
- `exportBlob(data, style, sizePx, 'png'|'svg')` builds a separate offscreen instance
  at the export size and calls `getRawData(ext)`.
- `download(blob, filename)` uses an object URL and an `<a download>` link.
- `copyPng(blob)` uses `navigator.clipboard.write([new ClipboardItem({'image/png': blob})])`.
  `canCopyImage()` checks for `ClipboardItem` support, and the button is hidden when it's missing.
- An SVG with a logo embeds the image as a data URL (the library option
  `imageOptions.saveAsBlob: true`).

**7c. `scan.ts`** (watch out here)
- Import the reader wasm as a local asset and point `zxing-wasm` at it **before the
  first decode**, so it never fetches from jsDelivr:
  ```ts
  import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';
  import wasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url';
  prepareZXingModule({ overrides: { locateFile: (p, prefix) => p.endsWith('.wasm') ? wasmUrl : prefix + p } });
  ```
  (Check the exact export paths against the installed version's README.)
- `decodeAt(data, style, sizePx)` renders a PNG at `sizePx` (with the export path from
  7b), draws it on an `OffscreenCanvas` over an **opaque white** background (so
  transparent-background codes are tested the way they'd be printed on paper), gets
  the `ImageData`, and calls `readBarcodes(imageData, { formats: ['QRCode'], tryHarder: true, tryInvert: false })`.
- The wasm loads lazily on first use. The status shows "checking…" while it loads.

**7d. `useScanTest(data, style)`**
- Debounced at about 300 ms after the last change. It cancels stale runs with a run-id
  counter, so only the latest result is applied.
- Runs `decodeAt(…, 1024)` and `decodeAt(…, 300)`, then computes
  `verdict(data, full, small, runChecks(style, capacity))`.
- Returns `{ status: 'idle'|'checking'|'done', verdict }`.

**Done when:** a temporary debug page shows a styled code and ✅. Verify in DevTools →
Network that no request leaves `localhost`. Commit 7a–7d separately.

## Task 8: App state and layout — §6

- `state/store.ts` keeps app state in a React context with a reducer (no extra library
  needed): `type`, `fieldsByType` (session-only memory per type), `style`, `exportSize`.
  It loads `lastStyle` and `lastType` from storage on init, and saves them, debounced,
  whenever they change.
- `Layout.tsx` is a two-column CSS grid (`minmax(420px, 1fr) minmax(340px, 420px)`).
  The right column is `position: sticky; top: 16px`. Below 800 px it becomes a single
  column, with a compact preview and the scan status pinned at the top.
- Styling: plain CSS modules with CSS variables. Light theme. The look should be
  clean and modern, with no UI kit needed.

**Playwright:** at 1440×900 the preview stays visible after scrolling the left column
to the bottom. At 390×844 the preview is at the top and nothing scrolls horizontally.

## Task 9: Content panel — §5.1

- `TypeChips`: URL, Text, Wi-Fi, Contact, Email, Phone, SMS.
- One form component per type with labeled inputs. The Wi-Fi password has a
  show/hide toggle and is hidden when security is None.
- `CapacityMeter` shows a bar (`fill`), a density word, and the warning or error text.
  When the content is too long, the preview shows an error state and downloads are
  disabled.
- Empty content shows a placeholder preview, with downloads disabled and the scan
  status idle.

**Playwright:** typing a URL updates the preview. Switching URL → Wi-Fi → URL keeps the
typed URL. 3000 characters of text show the "too long" error.

## Task 10: Style sections — §5.2–5.4

- `Section`: a collapsible header, several open at once. Dots starts open.
- `Swatch`: a small live-rendered preview tile, using `qr-code-styling` on a fixed
  short string with only the relevant option varied. It's selectable, with
  `aria-pressed`.
- **Dots:** six swatches.
- **Corners:** outer-frame swatches (3) and inner-dot swatches (2).
- **Colors:**
  - dots color (native `<input type=color>` plus a hex field validated with `^#[0-9a-f]{6}$`)
  - gradient toggle → type, two stops, and an angle slider when linear
  - background color plus a transparent toggle
  - eye colors: "Same as dots" toggle, otherwise two pickers
  - **Swap colors** and **Reset style** buttons
- **Logo:**
  - Upload (PNG/JPG/SVG). Raster images are downscaled to max 512 px through a canvas
    and stored as a data URL. SVGs are stored as is.
  - An icon grid from `src/icons` (Task 11).
  - A size slider from 0.1 up to 0.5, showing the "safe up to X" mark for the
    current EC level.
  - A margin slider, the "hide dots behind logo" toggle, and a Remove button.
- **Size & quality:**
  - export size presets 256/512/1024/2048/4096 plus a custom number input (128–4096,
    clamped)
  - quiet zone slider (0–10 modules)
  - EC selector: Auto / L / M / Q / H, each with a one-line hint, and Auto showing what
    it resolves to

**Playwright:** picking "dots" changes the preview SVG. Adding an icon logo switches
Auto EC to show "H". Swap colors swaps the two hex values.

## Task 11: Icon library — §5.4

- Generic icons from `lucide-static`: wifi, mail, phone, message-square, link, map-pin,
  contact. Brand icons from `simple-icons`: whatsapp, instagram, facebook, linkedin, x,
  youtube, tiktok, telegram.
- A small build-time import (a named import of SVG strings) so the bundle only includes
  those 15. Each icon is rendered into a padded, colored square data URL, using the brand
  color for brands and the current dot color for generic icons, so it reads well in the
  middle of the code.
- Note in the README that brand icons are trademarks of their owners, used here for
  identification only.

## Task 12: Preview panel — §5.6, §5.7

- `PreviewPanel` holds the preview node (7a), with a checkerboard behind it when the
  background is transparent.
- `ScanStatus` shows ✅ / ⚠️ / ❌ / "checking…" plus the reasons as short bullets, and a
  footnote: "Passing makes scanning likely, not guaranteed."
- `DownloadButtons`: **Download PNG** (primary), **SVG**, and **Copy** (hidden when
  unsupported, with a toast saying "Copied"). The export size select sits here too,
  mirroring §5.5. Buttons are disabled only for empty or too-long content, **never**
  for a scan warning.

**Playwright:**
- Round trip for each content type: fill in sample data, wait for ✅, click Download
  PNG, then decode the downloaded file with `zxing-wasm` in the test (Node) and assert
  the text equals the encoder's output.
- Low-contrast colors (#999 on #fff) give ⚠️ with the "low contrast" reason, and
  downloads stay enabled.
- Inverted colors give ⚠️.
- A logo at 0.5 with EC forced to L gives ⚠️ or ❌.

## Task 13: Saved styles and persistence — §5.7

- `SavedStylesSection`: a name field with Save (Enter also saves), and a list of saved
  styles, each with Apply, Rename (inline) and Delete (with an inline confirmation, no
  `confirm()` dialog).
- When storage fails, show a one-line notice: "Couldn't save. Browser storage is
  unavailable."

**Playwright:**
- Style a code, reload, and the style is restored while the content is empty.
- Save "Brand", reset, then Apply "Brand", and the style comes back.
- `localStorage` never contains the typed URL.

## Task 14: Polish pass

- Keyboard: every control is reachable by keyboard, swatches work with Enter and
  Space, and focus rings are visible.
- Labels on every input. Scan status changes are announced (`aria-live="polite"`).
- Performance: typing in Text at 1000 characters shows no visible lag, and the scan test
  runs only after the debounce.
- `index.html`: title "QR Generator", an inline SVG favicon, and a meta description.
- Production build: check the bundle size and confirm the wasm is emitted to `dist/assets`.

## Task 15: Deploy handoff

1. README: what it is, `pnpm dev / test / e2e / build`, and the deploy section below.
2. Confirm a local `pnpm build && npx wrangler dev` serves the app. (Optional: if
   wrangler isn't logged in, `pnpm preview` is enough.)
3. **Blocked on the owner:** which GitHub account the repo goes under, and the
   subdomain. Once they answer, create the private repo (or add the remote they give)
   and push `main`.
4. Owner checklist, written into the README:
   1. Cloudflare dashboard → Workers & Pages → Create → Import a repository → pick the repo.
   2. Build command `pnpm run build`, deploy command `npx wrangler deploy` (both
      defaults read from `wrangler.jsonc`).
   3. After the first deploy: the project → Settings → Domains & Routes → Add →
      Custom domain → `qr.<their-domain>`.
   4. Open the subdomain, make a Wi-Fi code, and scan it with a phone.

**Done when:** the site is live at the owner's subdomain and a code downloaded from it
scans on a real phone.
