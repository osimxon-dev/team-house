# `teamhouse` oynasiz ishlaydi

Sana: 2026-12-14. Branch: `feat/cli-background`.

## Nima qilindi

Foydalanuvchi talabi: `teamhouse` faqat terminal, `teamhouse open` esa ilova oynasi.

- Ilova `--background` bilan ishga tushsa, oynasi yashirin. `teamhouse open`, `/app` yoki ilovani qayta ochish oynani chiqaradi.
- `teamhouse` ilovani shu rejimda ishga tushiradi. `/quit` da, oyna hech ochilmagan bo'lsa, ilovani to'xtatadi (`POST /v1/quit`).
- Ilova allaqachon ochiq bo'lsa, terminal unga ulanadi va uni yopmaydi.
- CLI versiyasi `0.2.1`.

## Tekshiruv

| Nima                                                                      | Natija                                                                                         |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `pnpm typecheck`, `lint`, `knip`                                          | 0                                                                                              |
| testlar                                                                   | CLI 52, desktop 785 (+2 o'tkazib yuborildi), qolganlari o'tdi                                  |
| Lokal AppImage 0.2.1 + CLI, bo'sh profil: `teamhouse`, `/status`, `/quit` | ishladi, ilova to'xtadi                                                                        |
| X serverda oyna holati                                                    | fon rejimida ko'rinadigan oyna yo'q; `teamhouse open` dan keyin va oddiy ishga tushirishda bor |

## Sinalmagan va cheklovlar

- Haqiqiy ishchi bilan (`claude` ishga tushirilmadi).
- Yangi papkada Claude "ishonasizmi" deb so'raydi: uni faqat ilova oynasidagi ishchi terminalida javoblash mumkin.
- Ruxsat so'rovlariga terminaldan javob berib bo'lmaydi (xavfsizlik qarori o'zgarmadi).
- Windows va macOS sinalmadi.
