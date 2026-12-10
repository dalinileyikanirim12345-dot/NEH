# LGSKoç — Akıllı LGS Koçu

React / Express / tRPC / Drizzle starter, adapted from the Sandbox web-db-user template.

- `pnpm dev`: development server; honors `PORT` (default 3000).
- `pnpm build` / `pnpm start`: build and serve `dist/index.js` and `dist/public/`.
- `pnpm db:migrate`: apply checked-in migrations. `pnpm db:push`: generate and apply new schema changes.
- `pnpm check` / `pnpm test`: types and application tests.

Start with the Webdev skill's default-template guide. Platform login, storage, payments and service contracts live in its shared references; read the relevant capability before extending its helper.

`server/_core/publicConfig.ts` exposes only named public runtime values. Private keys stay server-side. The platform serves managed `/manus-storage/` assets; the application does not register a second proxy.

## GitHub Pages and local AI

The web app is published at <https://dalinileyikanirim12345-dot.github.io/NEH/>. The `Deploy GitHub Pages` workflow builds the React app with the `/NEH/` base path and publishes it to `gh-pages` after changes reach `main`.

Chat and question generation run on the device with LiteRT-LM and the Qwen3 0.6B model. Opening the site does not download model weights. The first time a user starts an AI request, the app asks permission to download about 344 MB; after download, inference is local. WebGPU and enough device memory are required. The smaller model uses less data and memory than Gemma 4 E2B, with lower answer quality.

Firebase email/password sign-in is used for accounts. Enable the Email/Password provider in Firebase Authentication and add `dalinileyikanirim12345-dot.github.io` under Authentication → Settings → Authorized domains. The AI chat itself does not send prompts to Groq or another inference API.

For desktop or Android packaging, build the frontend with `VITE_BASE_PATH=./ pnpm build:static` before running `packaging/android/build-apk.sh` or copying `dist/public/` to `packaging/desktop/app-dist/` for Electron.

Platform configuration is readable and editable through `webdev.config`. Default settings are initial values, not enforced constraints. The agent may modify the files, commands and configuration or follow the flexible guide for another stack.
