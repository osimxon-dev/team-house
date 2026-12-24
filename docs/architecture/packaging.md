# Qadoqlash va tarqatish (Packaging)

TeamHouse uch platforma uchun yig'iladi (`apps/desktop/package.json`): **Linux x86_64 AppImage**, **Windows x64 o'rnatuvchi (NSIS)** va **macOS arm64 DMG**. Windows va macOS fayllari imzolanmagan va haqiqiy kompyuterda sinalmagan.

## 1. Yig'ish zanjiri (`electron-vite` + `electron-builder`)

1. `pnpm --filter @teamhouse/desktop run build` (`electron-vite build`) main, preload va renderer manbalarini `apps/desktop/out/` papkasiga yig'adi:
   - `out/main/index.js` (CommonJS, `@teamhouse/worker` dan `allocate` va `plan` ichiga bundle qilinadi);
   - `out/preload/index.js` (CommonJS, sandboxed preload);
   - `out/renderer/` (Vite bilan yig'ilgan statik HTML/JS/CSS).
2. `electron-builder --publish never` faylni `apps/desktop/dist/` da yaratadi: `dist:linux` (AppImage), `dist:win` (NSIS), `dist:mac` (DMG).
   - `appId`: `dev.teamhouse.desktop`
   - `productName`: `TeamHouse`
   - `executableName`: `teamhouse`
   - `artifactName`: `${productName}-${version}-${arch}.${ext}`

## 2. `asarUnpack` tarkibi

`apps/desktop/package.json` da `asar: true` yoqilgan, lekin uch narsa tashqi jarayon yoki native modul bo'lgani uchun `app.asar.unpacked` ga ochiladi:

- `resources/team-mcp.cjs` — `claude` CLI uni tashqi jarayon (`ELECTRON_RUN_AS_NODE=1`) sifatida ishga tushiradi;
- `**/node_modules/node-pty/**` — native `.node` ikkilik fayllar (`pty.node`) `asar` arxividan to'g'ridan-to'g'ri `dlopen` qilinmaydi;
- `resources/vosk/**` — ovozli kiritish kutubxonasi (faqat Linux, CI yuklab qo'yadi).

## 3. `node-pty` ni Electron ABI uchun yig'ish

`apps/desktop/package.json` da `npmRebuild: false` va `nodeGypRebuild: false` qo'yilgan, `pnpm-workspace.yaml` da esa `node-pty: false` (`allowBuilds`). Sababi:

- pnpm `@electron/rebuild` ni (git sub-dependency tufayli) bloklaydi va `node-pty` ni oddiy Node ABI uchun yig'ib qo'ymasligi kerak;
- buning o'rniga `apps/desktop/scripts/rebuild-pty.mjs` to'g'ridan-to'g'ri `node-gyp rebuild` ni Electron versiyasi va `--dist-url=https://electronjs.org/headers` ("www" siz) bilan chaqiradi.
- `postinstall` uni `--soft` bilan ishlatadi (C++ toolchain/tarmoq yo'q muhitda o'rnatish yiqilmasligi uchun); CI esa qat'iy (`rebuild:pty` va `pty.node` mavjudligini tekshirish) ishga tushiradi.

## 4. CI va qoralama relizlar (`.github/workflows/release.yml`)

- **Triggerlar:** `apps/**`, `packages/**`, lockfile/workspace o'zgarishlaridagi PR'lar, `workflow_dispatch`, hamda `v*` teglariga push. macOS faqat tegda va qo'lda ishga tushirilganda yig'iladi.
- **Versiya:** tegdan olinadi (`v1.2.0` → `1.2.0`); PR'da `apps/desktop/package.json` dagi `version` maydonidan.
- **Bosqichlar:** `pnpm install --frozen-lockfile` → `typecheck` → `test` → `rebuild:pty` → `electron-vite build` → `electron-builder --publish never` → nazorat yig'indisi. Windows'da o'rnatuvchi o'rnatilib, ilova ochib ko'riladi.
- **Qoralama reliz:** faqat `v*` tegida, `gh release create --draft` bilan. `teamhouse` buyrug'ining fayllarini `cli-binaries.yml` qo'shadi. Egasi e'lon qilmaguncha hech kimga ko'rinmaydi. To'liq tartib: [release.md](../development/release.md).

## 5. Ma'lum cheklovlar

- Paketlar imzolanmagan (Windows SmartScreen va macOS Gatekeeper ogohlantiradi); foydalanuvchilar `SHA256SUMS` ni tekshirishi kerak.
- Zamonaviy Ubuntu'larda `libfuse2` yo'q bo'lsa AppImage `--appimage-extract-and-run` bilan ochiladi.
- Ovozli kiritish kutubxonasi (`libvosk`) faqat Linux uchun.
