# QR Generator

A personal, browser-only QR code generator: content types (URL, text, Wi-Fi, contact, email,
phone, SMS), styling (dot shapes, corner eyes, colors and gradients, logo or built-in icon),
PNG/SVG export up to 4096 px, and a **built-in scan check** that decodes the styled code
before you download it.

Everything runs in the browser. Nothing is sent to a server, and content is never stored. Only
your style and saved styles are kept, in this browser's local storage.

Design: [`docs/superpowers/specs/2026-12-18-qr-generator-design.md`](docs/superpowers/specs/2026-12-18-qr-generator-design.md)
Plan: [`docs/superpowers/plans/2026-12-18-qr-generator.md`](docs/superpowers/plans/2026-12-18-qr-generator.md)

## Develop

```sh
pnpm install
pnpm dev          # http://localhost:5173
pnpm test         # unit tests (Vitest)
pnpm e2e          # browser tests (Playwright; first run: pnpm exec playwright install chromium)
pnpm typecheck
pnpm build        # → dist/
```

Stack: React + TypeScript + Vite, [`qr-code-styling`](https://github.com/kozakdenys/qr-code-styling)
for rendering, [`zxing-wasm`](https://github.com/Sec-ant/zxing-wasm) for the scan check (its
`.wasm` is bundled and served from the site itself, not a CDN).

### How the scan check decides

- ✅ the code decodes to the exact content at full size **and** scaled down to 300 px, and no
  risk warning fires (low contrast, inverted colors, logo too large, very dense).
- ⚠️ only one size decodes, or a risk warning fires.
- ❌ neither size decodes, or it decodes to different content.

Downloads are never blocked. Passing makes scanning likely, not guaranteed.

## Deploy (Cloudflare)

The site is a static build served by Cloudflare Workers (static assets), configured in
`wrangler.jsonc`. Every push to `main` redeploys it.

One-time setup in the Cloudflare dashboard:

1. **Workers & Pages → Create → Import a repository** and pick this GitHub repo (authorize
   Cloudflare's GitHub app for it if asked).
2. Build settings:
   - Build command: `pnpm run build`
   - Deploy command: `npx wrangler deploy`
   - (Node 24 and pnpm come from `.node-version` and `packageManager`.)
3. After the first successful deploy, open the project → **Settings → Domains & Routes → Add →
   Custom domain** and enter the subdomain (for example `qr.example.com`). Cloudflare creates the
   DNS record and HTTPS certificate.
4. Open the subdomain, make a Wi-Fi code, and scan it with a phone.

## Credits

Generic icons: [Lucide](https://lucide.dev) (ISC). Brand icons: [Simple Icons](https://simpleicons.org)
(CC0). Brand icons are trademarks of their respective owners and are used for identification
only.
