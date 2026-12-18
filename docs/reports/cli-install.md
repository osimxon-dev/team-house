# `teamhouse install`: ilovani ham bitta buyruq bilan

## Nima qilindi

- `teamhouse install` va `teamhouse update`: GitHub’dagi so‘nggi relizning `SHA256SUMS` faylidan AppImage nomi va hash’i olinadi, AppImage `~/Applications/` ga yuklanadi, tekshiriladi, bajariladigan qilinadi. Eski `TeamHouse-*-x86_64.AppImage` fayllari o‘chiriladi, boshqa fayllarga tegilmaydi.
- Ilova topilmasa, `teamhouse` (va `teamhouse open`) terminalda so‘raydi: “Download it now (about 130 MB)? [Y/n]”. Javob berib bo‘lmaydigan joyda (skript, pipe, `teamhouse chat`) so‘ramaydi, “teamhouse install” deb yozadi.
- `npm install` paytida hech narsa yuklanmaydi.
- Faqat Linux x64. Windows va macOS uchun buyruq Releases sahifasini ko‘rsatadi.

## Tekshirish

- `apps/cli/test/install.test.ts` (6 ta): to‘g‘ri yuklash va eski faylni o‘chirish, “up to date”, hash mos kelmasa hech narsa o‘rnatilmaydi, boshqa tizim, so‘rab o‘rnatish va ishga tushirish, “yo‘q” javobi.
- Haqiqiy reliz bilan, vaqtinchalik `HOME`: `teamhouse install` 0.6.0 AppImage’ni yukladi (131 MB, ~4 daqiqa), `sha256sum -c` — OK; `teamhouse update` — “up to date”.
- Haqiqiy terminalda (pty): savol chiqdi, “n” javobidan keyin “Install it with: teamhouse install”, chiqish kodi 1.
- `typecheck`, `test`, `build`, `lint`, `format:check`, `knip` — exit `0`.

## Foydalanuvchiga yetishi uchun

npm’dagi `teamhouse` 0.4.0. Bu buyruqlar CLI’ning keyingi versiyasi npm’ga chiqarilgach ishlaydi.
