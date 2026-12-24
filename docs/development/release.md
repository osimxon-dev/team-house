# Reliz jarayoni

Relizni GitHub Actions yig'adi va **qoralama (draft)** qilib qo'yadi. E'lon qilish va npm egasining ishi.

## Oldin

1. `CHANGELOG.md`: "Unreleased" ostidagi qatorlar yangi versiya sarlavhasiga o'tadi.
2. Versiya ikki joyda bir xil o'zgaradi: `apps/desktop/package.json` va `apps/cli/package.json`.
3. Bu PR birlashgach, `main` CI'da yashil bo'lishi kerak.

## Teg

```bash
git switch main && git pull --ff-only
git tag v1.2.0 && git push origin v1.2.0
```

Teg ikki ish oqimini boshlaydi:

- **`release.yml`**: testlar, so'ng Linux AppImage, Windows o'rnatuvchi va macOS DMG, har biri nazorat yig'indisi bilan. Oxirida qoralama reliz ochiladi.
- **`cli-binaries.yml`**: `teamhouse` buyrug'ining Node talab qilmaydigan fayllari (Linux, Windows, macOS). Bitta platforma yiqilsa, qolganlari baribir relizga qo'shiladi.

PR'da ham shu fayllar yig'iladi (macOS'dan tashqari), lekin faqat 14 kunlik artefakt bo'lib turadi.

## E'lon qilish

1. AppImage'ni yuklab, tekshirib, bir marta oching:

   ```bash
   gh release download v1.2.0 --pattern '*.AppImage' --pattern SHA256SUMS
   sha256sum -c SHA256SUMS
   ```

2. Relizni e'lon qiling:

   ```bash
   gh release edit v1.2.0 --draft=false --latest
   ```

3. CLI'ni npm'ga **tegning o'zidan** chiqaring: `main` teg qo'yilgandan keyin o'zgargan bo'lishi mumkin.

   ```bash
   git switch --detach v1.2.0
   npm login
   cd apps/cli && npx pnpm@12.25.1 build && npm publish
   git switch main
   ```

npm ikki bosqichli tasdiq so'raydi (brauzer yoki xavfsizlik kaliti). `E401` yoki `E404` chiqsa, `npm login` eskirgan.

## Bilib qo'yish kerak

- `electron-builder` doim `--publish never` bilan ishlaydi: o'zi hech qayerga yuklamaydi.
- Windows va macOS fayllari imzolanmagan.
- **Ikonka (logotip).** Kepkali Kai. `apps/desktop/resources/icons/<N>x<N>.png` (16–512) ni `scripts/make-icons.mjs` chizadi (`pnpm --filter @teamhouse/desktop icons`), `test/release-icons.test.ts` mosligini tekshiradi. Saytdagi `site/img/icon.png` shu `64x64.png` ning nusxasi.
