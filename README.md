# QR Code Generator

Static single-page QR generator (no build step). Uses `qrcode-generator` (MIT), UTF-8 build for Thai text.

## Deploy on Cloudflare (Workers Builds)
- Leave build command empty; deploy command `npx wrangler deploy` (reads `wrangler.jsonc`, serves `./public`)
