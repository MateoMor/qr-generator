# QR Generator: Design

Date: 2026-12-18
Status: draft, awaiting owner approval

## 1. Intent

A web QR code generator that the owner uses for their own work. It's public only
for convenience (reachable from any device). If strangers use it, that's fine,
but the design doesn't optimize for them. The owner makes codes **mostly from a
laptop**.

The bar: pleasant and capable enough that the owner reaches for it instead of an
ad-filled generator site. It should match what the paid generators offer for
styling, with one thing most of them lack: a built-in check that the styled code
actually scans.

## 2. Goals, non-goals, anti-goals

**Goals**
- Encode the common content types (section 5.1) with proper formatting, so phones
  act on them (join Wi-Fi, save a contact, and so on).
- Rich styling: dot shapes, corner-eye styles, colors and gradients, a center logo
  or icon (sections 5.2–5.4).
- Export at any size, from screen to print, as PNG or SVG, or copy to the clipboard (section 5.5).
- Tell the user before they download when a design probably won't scan (section 5.6).
- Remember the user's style between visits and let them save named styles (section 5.7).

**Non-goals (explicitly out for this version)**
- Dynamic or editable codes, short links, scan analytics, accounts, cloud sync:
  anything that needs a server. The owner may want dynamic codes later. Nothing
  here should block adding them, but nothing should be built for them now.
- Search-engine optimization, ads, translations (UI is English only), marketing pages.
- These features were considered and deferred: WhatsApp, location, calendar event and
  MeCard content; fancy dot shapes (hearts, stars, fluid); dot-size slider;
  background images; frames with "Scan me" labels; emoji logos; JPG, WEBP and PDF
  export; print-size calculator; mobile share sheet; code history; shareable design
  links; style import and export; batch/CSV mode; reading an existing QR; install as
  an app / offline; dark mode.

**Anti-goals (would make it a failure even if it technically works)**
- Codes that look great but don't scan, with no warning.
- Feeling clunky or slow: lag between changing a setting and seeing the preview.
- Needing a backend, or sending the user's content anywhere. Everything stays in the browser.

## 3. Constraints

- Static site, entirely client-side. No server, no database, no third-party API calls
  at runtime.
- Free hosting on **Cloudflare** (owner's domain is already on Cloudflare DNS), as a
  static site on Cloudflare Workers (static assets), served at a subdomain of the
  owner's domain. Deploys automatically from a **private** GitHub repo via Cloudflare's
  Git integration on every push to `main`. The repo needs a `wrangler.jsonc` pointing
  assets at the Vite build output (`dist`).
- The repo currently has **no GitHub remote**. The owner creates or chooses it (account
  TBD), and the owner connects it in the Cloudflare dashboard and attaches the domain.
  The builder's job ends at a pushed repo that builds cleanly on Cloudflare, plus a
  short checklist for those dashboard steps.
- Desktop-first (laptop widths ~1280–1600 px), but must stay usable on a phone.

## 4. Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | React + TypeScript + Vite, drawing with the `qr-code-styling` library | The library covers every in-scope visual (6 dot shapes, eye styles, gradients, logo with cleared dots, PNG/SVG export), so effort goes into the editor. React handles the many forms and the shared state well. Downside: shapes beyond the library's set (hearts, fluid) would later mean extending it or writing our own renderer. |
| B | Same library, plain TypeScript with no UI framework | Lighter, but keeping ~8 content forms, style panels, saved styles and the preview in sync by hand gets messy, and the saving is small for a personal tool. |
| C | Our own SVG renderer on top of a bare QR-matrix library | Unlimited shapes and the cleanest SVG, but much more up-front work just to match what A gives on day one. |

The owner chose **A**.

## 5. What gets built

### Decided by the owner
- Stack: React + TypeScript + Vite; rendering with `qr-code-styling`.
- Scope: the "first version" feature set below, plus the built-in scan test.
- Layout: **two columns**. Controls on the left, a sticky preview on the right (section 6).
- No dynamic codes for now.

### Calls made in the design (owner can override)
- Scan test uses `zxing-wasm` (handles styled codes better than `jsQR`).
- Hosting: Cloudflare (owner's choice), see section 3.

### 5.1 Content types

The user picks a type with a row of chips at the top of the left column. Each type
has its own small form, and the app builds the encoded string.

| Type | Fields | Encoded as |
|---|---|---|
| URL | url | the URL as typed. *Call:* if it has no scheme, prepend `https://` |
| Text | text (multiline) | raw text |
| Wi-Fi | network name, password, security (WPA/WPA2/WPA3, WEP, None), hidden yes/no | `WIFI:T:<sec>;S:<ssid>;P:<pass>;H:<true\|false>;;` with `\ ; , : "` escaped by backslash. Password hidden when security is None |
| Contact | first name, last name, phone, email, company, job title, website, address | vCard 3.0 (best cross-phone support), empty fields omitted |
| Email | to, subject, body | `mailto:` URI with subject and body percent-encoded |
| Phone | number | `tel:` URI |
| SMS | number, message | `SMSTO:<number>:<message>` (*call:* the most widely recognized form) |

- Switching type keeps each type's form values in memory for the session, so switching
  back doesn't wipe them.
- **Capacity meter** under the form: bytes used and how full the code is at the current
  error-correction level, with a warning past ~80% and a hard error past the QR maximum.
  *Call:* show the resulting QR version or density as "simple / dense / very dense" rather than raw numbers.
- Empty content shows a placeholder preview, and downloads are disabled.

### 5.2 Shape

- **Dot shape:** square, dots, rounded, extra-rounded, classy, classy-rounded (the
  `qr-code-styling` set). Picked from visual swatches, not a dropdown of words.
- **Corner eyes, styled separately:** outer frame (square, dot, extra-rounded) and inner
  dot (square, dot). Also visual swatches.

### 5.3 Color

- Foreground (dots) and background colors: color picker plus hex input.
- Transparent background toggle.
- Gradient toggle for the dots: linear or radial, two color stops, angle for linear.
- Eye colors: "same as dots" by default, or a separate color for the outer frame and
  inner dot.
- A **"swap colors"** button and a **"reset style"** button. *Call:* small conveniences.

### 5.4 Logo / icon

- Upload an image (PNG, JPG, SVG). It stays in the browser. *Call:* downscale raster
  uploads to max 512 px to keep saved styles small.
- **Built-in icon library** to pick from instead: generic icons (Wi-Fi, email, phone,
  SMS, link, map pin, contact) and brand icons (WhatsApp, Instagram, Facebook, LinkedIn,
  X, YouTube, TikTok, Telegram). *Call:* brand icons from Simple Icons (CC0), generic ones
  from Lucide (ISC), both bundled locally.
- Controls: logo size (slider, capped at a safe maximum), margin around the logo,
  "hide dots behind logo" (on by default), remove logo.
- When a logo is set, error correction switches to **H** automatically. The user can
  still override it (section 5.5).

### 5.5 Size and technical settings

- **Export size** in px: presets 256, 512, 1024, 2048, 4096, plus a custom value
  (128–4096). The preview renders at screen size, independent of the export size.
- **Quiet zone** (margin): slider, default 4 modules' worth.
- **Error correction:** Auto (M without a logo, H with one) or manual L/M/Q/H, with a
  one-line hint on what each level means.

### 5.6 Scan test and warnings

- After every change (debounced), the app renders the code to an offscreen bitmap and
  tries to decode it with `zxing-wasm`. *Call:* test at a reduced size (~300 px) too,
  to approximate a phone camera at a distance. Pass only if both decode.
- The result shows directly under the preview:
  - ✅ **Scans OK**: decoded, and the text matches the content exactly.
  - ⚠️ **Might not scan**, plus the likely cause: low contrast, logo too large,
    inverted colors (light dots on dark), too dense.
  - ❌ **Doesn't scan / wrong content**.
- **How the verdict is decided** (*call*, chosen so a lenient decoder can't hide a
  risky design):
  - ❌ if neither decode succeeds, or a decode returns text different from the content.
  - ⚠️ if only one of the two decodes succeeds, **or** both succeed but any instant
    check below fires (low contrast, inverted, logo over the safe size, very dense).
  - ✅ only if both decodes succeed with matching text **and** no instant check fires.
  - Decode with zxing's inverted-image retry (`tryInvert`) **off**, so inverted codes
    aren't passed by the decoder when many phone scanners would fail them.
- Downloads are **never blocked**, only warned about. *Call:* the user may know better (for example, printing on a known scanner).
- Separate, instant (non-decoding) checks feed the cause hints:
  - contrast ratio between dots and background (or the worst gradient stop) below
    ~4:1 → low-contrast warning;
  - dots lighter than background → inverted warning;
  - transparent background → note "make sure it's placed on a light surface".
- The UI says plainly that passing the test makes scanning likely, not guaranteed.

### 5.7 Downloads and convenience

- Buttons in the preview column: **Download PNG** (primary), **SVG**, **Copy image**
  (PNG to the clipboard via the Clipboard API; hidden if unsupported).
- File name: *call:* `qr-<type>-<yyyymmdd-hhmm>.<ext>`.
- **Remembers the last style** (all of sections 5.2–5.5 and the logo) in `localStorage`, and
  restores it on load. *Call:* content is **not** persisted between visits (it's
  usually a one-off, and Wi-Fi passwords shouldn't sit in storage). The selected
  content type is remembered.
- **Saved styles:** save the current style under a name, apply it with one click,
  rename, delete. Stored in `localStorage`. A style covers sections 5.2–5.5 and the logo, never content.
- All storage access is wrapped so the app works, minus memory, if storage is
  unavailable or full (show a one-line notice when saving fails).

## 6. Layout

```
┌──────────────────────────────────────────┬─────────────────────────┐
│ [URL] [Text] [Wi-Fi] [Contact] [Email]   │                         │
│ [Phone] [SMS]                            │      ┌───────────┐      │
│ ┌──────────────────────────────────────┐ │      │  preview  │      │
│ │ form for the selected type           │ │      │           │      │
│ └──────────────────────────────────────┘ │      └───────────┘      │
│ capacity meter                           │      ✅ Scans OK         │
│ ▾ Dots                                   │  [ Download PNG ]       │
│ ▸ Corners                                │  [ SVG ] [ Copy ]       │
│ ▸ Colors                                 │  export size: 1024 ▾    │
│ ▸ Logo                                   │                         │
│ ▸ Size & quality                         │   (sticky on scroll)    │
│ ▸ Saved styles                           │                         │
└──────────────────────────────────────────┴─────────────────────────┘
```

- Left column scrolls, right column is sticky. Style sections are collapsible, and
  several can be open at once.
- Below ~800 px wide: single column, with a compact preview and scan status pinned at
  the top and the controls below.
- Light theme only for this version.

## 7. Left to the builder

- Component structure, state management approach, form handling, CSS approach.
- Debounce timings (preview should feel instant, scan test can trail by a few
  hundred ms), as long as typing never lags.
- Exact icon artwork, visual polish, spacing.
- Test strategy. Minimum expectation: unit tests for every content-type encoder
  (including Wi-Fi escaping and vCard output), and a round-trip test that renders a
  code and decodes it with `zxing-wasm` for each content type.
- Cloudflare build settings (`wrangler.jsonc`, build command) and the dashboard checklist.
- Add `.superpowers/` to `.gitignore` (brainstorming mockups live there).
