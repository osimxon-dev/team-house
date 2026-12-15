# 0.4.0 uchun tayyorgarlik

Sana: 2026-12-15. Branch: `chore/release-0-4-0`.

## Nima qilindi

- `apps/cli` va `apps/desktop` versiyasi `0.4.0` ga ko'tarildi (desktop avval `0.1.0` da qolib ketgan edi; reliz CI'si versiyani tegdan oladi, lokal va PR build'lari esa shu faylni).
- `CHANGELOG.md`: eski "Unreleased / birinchi reliz 0.1.0" o'rniga `0.4.0`, `0.3.0`, `0.2.0`, `0.1.0` bo'limlari.
- `README.md`: yuklab olish sahifasi havolasi (tepada va "Qanday yuklanadi" da); "keyingi versiyada chiqadi" jumlasi olib tashlandi (0.4.0 chiqqach u to'g'ri emas).

## Tekshiruv

| Nima                                      | Natija                                                                                   |
| ----------------------------------------- | ---------------------------------------------------------------------------------------- |
| `pnpm typecheck`, `lint`, `knip`, `build` | 0                                                                                        |
| testlar                                   | desktop 797 (+2 o'tkazib yuborildi), CLI 78, worker 125, world 116, shared 105, tokens 5 |
| `node apps/cli/dist/bin.js --version`     | `0.4.0`                                                                                  |
| `prettier --check README.md CHANGELOG.md` | toza                                                                                     |

## Chiqarish tartibi (shu PR birlashgach)

1. `v0.4.0` tegi `main` ga (CI qoralama release yig'adi: AppImage, Windows o'rnatuvchisi, CLI fayllari).
2. `npm publish` (`apps/cli`, `0.4.0`).
3. Kompyuterni yangilash va sinash; keyin **Publish release**: shundan keyin sayt tugmalari ishlaydi.

## Nima qilinmadi

- `docs/STATUS.md` ning E1 qatori reliz e'lon qilingach yangilanadi.
