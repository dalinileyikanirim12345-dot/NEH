# LGSKoç — Akıllı LGS Koçu

React / Express / tRPC / Drizzle starter, adapted from the Sandbox web-db-user template.

- `pnpm dev`: development server; honors `PORT` (default 3000).
- `pnpm build` / `pnpm start`: build and serve `dist/index.js` and `dist/public/`.
- `pnpm db:migrate`: apply checked-in migrations. `pnpm db:push`: generate and apply new schema changes.
- `pnpm check` / `pnpm test`: types and application tests.

Start with the Webdev skill's default-template guide. Platform login, storage, payments and service contracts live in its shared references; read the relevant capability before extending its helper.

`server/_core/publicConfig.ts` exposes only named public runtime values. Private keys stay server-side. The platform serves managed `/manus-storage/` assets; the application does not register a second proxy.

## GitHub Pages and local AI

The web app is published at <https://dalinileyikanirim12345-dot.github.io/>. The `Deploy GitHub Pages` workflow builds the React app with the `/` base path and publishes it to `gh-pages` after changes reach `main`.

Chat and question generation run on the device with LiteRT-LM and the Qwen3 0.6B INT4 model. Opening the site does not download model weights. The first time a user starts an AI request, the app asks permission to download about 343 MB (328 MiB); after download, inference is local and the model is cached in the browser. WebGPU and enough device memory are required. The smaller model uses less data and memory than larger models, with lower answer quality. Packaged Android and Windows builds continue to use their separately bundled Qwen3 1.7B model.

Firebase email/password, Google, and phone/SMS sign-in are used for accounts. Enable each provider in Firebase Authentication and add `dalinileyikanirim12345-dot.github.io` under Authentication → Settings → Authorized domains. The AI chat itself does not send prompts to Groq or another inference API.

For desktop or Android packaging, build the frontend with `VITE_BASE_PATH=./ pnpm build:static` before running `packaging/android/build-apk.sh` or copying `dist/public/` to `packaging/desktop/app-dist/` for Electron.

Platform configuration is readable and editable through `webdev.config`. Default settings are initial values, not enforced constraints. The agent may modify the files, commands and configuration or follow the flexible guide for another stack.

## Firebase lider tablosu

Web sürümündeki lider tablosu `leaderboard/{uid}` Firestore koleksiyonunu kullanır. Kullanıcı giriş yaptığında profili oluşturulur; doğru cevap puanları hesap hesabına yazılır ve tüm giriş yapmış kullanıcıların puanları sıralanır.

Firestore kurallarını Firebase projesine uygulamak için şu adımları izle:

1. Firebase Console'da `hersey-dahil-ba45c` projesini aç.
2. **Build → Firestore Database → Create database** ile Firestore'u oluştur. Veritabanı zaten varsa bu adımı geç.
3. Proje kökünde Firebase CLI ile oturum aç: `firebase login`.
4. Aşağıdaki komutu çalıştır. `.firebaserc` dosyası doğru Firebase projesini seçer:

```sh
firebase deploy --only firestore:rules
```

5. Firebase Console → **Authentication → Sign-in method** bölümünde kullanılan giriş yöntemlerini aç: Email/Password, Google ve Phone.
6. Authentication → **Settings → Authorized domains** bölümüne `dalinileyikanirim12345-dot.github.io` ekle. Buraya `/NEH` veya başka bir yol yazma.

Kuralların doğru yüklendiğini Firebase Console → **Firestore Database → Rules** sekmesinde yayımlanmış olarak kontrol et. `leaderboard/{uid}` belgelerini yalnızca giriş yapmış kullanıcılar okuyabilir. Kullanıcı yalnızca kendi belgesini oluşturabilir ve puanını izin verilen `+3`, `+5`, `+10` veya `+15` adımlarından biriyle artırabilir.

Soru puanları zorluğa göre sabittir: kolay `+3`, orta `+5`, zor `+10`. WhatsApp paylaşımı ve bağlantı kopyalama mevcut tanıtım puanlarını korur; bunlar sırasıyla `+15` ve `+10` olarak Firebase toplamına eklenir.
