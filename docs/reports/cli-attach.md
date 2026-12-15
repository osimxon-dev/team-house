# `teamhouse` papkada: `claude` kabi ishchi terminali

Sana: 2026-12-15. Branch: `feat/cli-attach`.

## Foydalanuvchi talabi

`teamhouse` desa terminalda `claude`, `gemini` kabi ishlasin; `teamhouse open` desa ilova oynasi ochilsin.

## Nima qilindi

- `teamhouse` (loyiha papkasida): shu papkaning ishlab turgan ishchisiga ulanadi, yo'q bo'lsa yangisini boshlaydi. Ishchining terminali (Claude'ning o'z ekrani) terminalda chiqadi, tugmalar ishchiga boradi. Oyna ochilmaydi.
- `Ctrl+]` chiqadi (terminal avvalgi holatiga qaytadi). `Ctrl+C` Claude'ga boradi.
- `teamhouse attach [ishchi]`: boshqa ishchining terminali. `teamhouse chat`: avvalgi guruh chati.
- Ilovani terminalning o'zi ishga tushirgan bo'lsa (oyna hech ochilmagan bo'lsa), chiqqanda to'xtatadi; ishchi keyingi safar davom etadi.
- Ilova API'si: `GET /v1/agents/:id/stream` (terminal oqimi: avval hozirgacha chiqqani, keyin yangisi), `POST .../input`, `POST .../resize`. Token, Host, Origin himoyasi avvalgidek. Tugma bosishlari 30 ta/daqiqa chegarasiga kirmaydi (alohida, 3000/daqiqa).

## Xavfsizlik qarori (e'tibor bering)

Avval: ruxsat so'rovlariga terminaldan javob berib bo'lmasdi, faqat ilova oynasida. Endi: terminal ulangan ishchida ilova so'rovni **ushlab turmaydi**, Claude o'zining savolini ulangan terminalda ko'rsatadi, javobni foydalanuvchi o'sha terminalda beradi. Bu `claude` ni qo'lda ishga tushirish bilan bir xil imkoniyat. Token foydalanuvchining `0600` faylida turadi, faqat 127.0.0.1. Ulanmagan ishchilarda hech narsa o'zgarmadi: so'rov ilovada tasdiqlanadi. `control.ts` sarlavhasi va testlar shu yangi qoidani aytadi (`manager.test.ts`, `control.test.ts`).

## Tekshiruv

| Nima                                                           | Natija                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm typecheck`, `lint`, `knip`                               | 0                                                                                                                                                                                                                                                                          |
| testlar                                                        | CLI 58, desktop 792 (+2 o'tkazib yuborildi), qolganlari o'tdi                                                                                                                                                                                                              |
| Haqiqiy `teamhouse` + soxta `claude` + lokal ilova, pty orqali | papkada ishchi boshlandi; yozgan matn qaytdi; `Ctrl+C` ishchiga bordi; "ruxsat" savoliga terminalda javob berildi; `Ctrl+]` terminalni tikladi; terminal boshlagan ilova to'xtadi; ikkinchi `teamhouse` o'sha ishchiga qaytdi (ishchi 1 ta), ishlab turgan ilova yopilmadi |

## Sinalmagan

- **Haqiqiy `claude` bilan** (limit sarflaydi, foydalanuvchi ruxsatisiz ishga tushirilmadi): hook'lar, "ishonasizmi" savoli, haqiqiy ekran qayta chizilishi.
- Windows va macOS terminallari.
- Terminal ulangan paytda ilova oynasi ochiq bo'lsa, ikkala tomon bir terminal o'lchamini o'zgartiradi: oxirgisi yutadi.

## Chiqarish uchun

Yangi ilova versiyasi va CLI `0.3.0` (asosiy buyruq o'zgargani uchun). Teg qo'yish va `npm publish` foydalanuvchi ruxsati bilan.
