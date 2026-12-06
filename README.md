# QR Code Generator

Astro + Tailwind + React, using `qr-code-styling`. Features: dot/corner shapes, colors and gradients, logo upload, presets, PNG/SVG/JPEG/WebP export.

## Develop
```
npm install
npm run dev
```

## Deploy on Cloudflare (Workers Builds)
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy` (reads `wrangler.jsonc`, serves `./dist`)

_Redeploy trigger._
