# Ovoz: relizdagi AppImage’da nutq dvigateli yo‘q edi

## Sabab

`libvosk.so` git’da saqlanmaydi, uni `fetch:libvosk` skripti yuklaydi. `release.yml` dagi Linux yig‘ilishi bu skriptni ishga tushirmasdi, shuning uchun e’lon qilingan AppImage’da kutubxona yo‘q edi va mikrofon tugmasi “nutq dvigateli bu yig‘ilishda yo‘q” derdi.

## Tuzatish

`release.yml`: AppImage yig‘ilishidan oldin `fetch:libvosk` (sha256 tekshiruvi bilan). Yig‘ilgandan keyin esa paket ichida `libvosk.so` borligi tekshiriladi, yo‘q bo‘lsa reliz to‘xtaydi.

## Tekshirish

Ilovaning o‘zidan `voice.status` so‘raldi:

| Yig‘ilish                                                | `engine` |
| -------------------------------------------------------- | -------- |
| e’lon qilingan `TeamHouse-0.5.1-x86_64.AppImage`         | `false`  |
| `fetch:libvosk` + `electron-builder --linux dir` (lokal) | `true`   |

## Sinalmadi

- Model yuklab, haqiqiy mikrofon bilan matn chiqishi sinalmadi (oldingi o‘lchovlar: `voice-input.md`).
- Windows va macOS’da ovoz hali yo‘q, bu o‘zgarmadi.
- Tuzatish keyingi relizda (0.6.0) foydalanuvchiga yetadi.
