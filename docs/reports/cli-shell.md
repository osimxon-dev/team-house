# Interaktiv `teamhouse` terminali

Sana: 2026-12-14. Branch: `feat/cli-shell`.

## Nima qilindi

- `teamhouse` (argumentsiz, terminalda) interaktiv oyna ochadi: ishchilar, guruh chati, javoblar. Matn jamoaga, `@Ism matn` bitta ishchiga ketadi. `/workers`, `/add`, `/status`, `/app`, `/help`, `/quit`.
- Ilova yopiq bo'lsa, o'zi ochiladi. Terminal bo'lmasa (skript, pipe) avvalgidek yordam matni chiqadi.
- Ilova API'si: `GET /v1/chat` (oxirgi 100 xabar) va `POST /v1/chat` (jamoaga xabar, `[from CLI]` belgisi bilan). Himoya avvalgidek: token, Host, Origin, tezlik cheklovi.
- Ishchidan kelgan matndagi terminal buyruqlari (escape ketma-ketliklari) olib tashlanadi.
- Ruxsat so'rovlariga terminaldan javob berib bo'lmaydi: faqat xabar chiqadi.
- CLI versiyasi `0.2.0`.

## Tekshiruv

| Nima                                      | Natija                                                    |
| ----------------------------------------- | --------------------------------------------------------- |
| `pnpm typecheck`, `lint`, `knip`, `build` | 0                                                         |
| CLI testlari                              | 51 o'tdi (44 + 7)                                         |
| desktop testlari                          | 775 o'tdi (772 + 3), 2 o'tkazib yuborildi                 |
| Haqiqiy ilova + pty (vaqtinchalik profil) | tarix, `/help`, xabar, `/status`, `@yoq`, `/quit` ishladi |

## Sinalmagan

- Haqiqiy ishchi javobi (haqiqiy `claude` ishga tushirilmadi).
- Windows va macOS terminallari.

## Kuzatuv (Runtime agentiga)

`TEAMHOUSE_USER_DATA` bo'sh papkaga berilsa ham, ilova eski `@agentlounge` profilini u yerga nusxalaydi (`legacy.ts`). Sinov profillarida foydalanuvchining eski ma'lumotlari paydo bo'ladi.

## Chiqarish uchun

Yangi ilova versiyasi (eski ilovada `/v1/chat` yo'q) va `apps/cli` papkasida `npm publish`.
CLI matni ingliz tilida, avvalgidek; uch tilga o'tkazilmadi.
