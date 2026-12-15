# `teamhouse claude|agy|codex|gemini`

Sana: 2026-12-15. Branch: `feat/cli-providers` (`feat/cli-office` ustiga qo'yilgan: ikkalasi `cli.ts` ga tegadi).

## Nima qilindi

- `teamhouse claude|agy|codex|gemini [papka]`: shu papkada (yoki ko'rsatilgan papkada) o'sha AI vositasining ishchisini ochadi yoki mavjudiga ulanadi, terminali shu oynada chiqadi. `teamhouse` (argumentsiz) avvalgidek Claude.
- Bitta papkada bir nechta vosita alohida ishchi: Claude `proj`, boshqalari `proj-gemini`, `proj-agy`. Xuddi shu vositani qayta ishga tushirsangiz, o'sha ishchiga qaytadi.
- Ulanish satrida vosita o'z rangida ko'rsatiladi (Claude `#e0896a`, Codex `#f5f5f5`, Gemini `#7aa7ff`, Antigravity `#6fd3a6`; ilova tokenlari).
- `teamhouse add <papka> --provider <vosita>`: ishchini fonda boshlash. Noma'lum vosita (`bash`) rad etiladi (CLI va ilova ikkalasi).
- Ilova API'si `POST /v1/agents` `provider` qabul qiladi.

## Tekshiruv

| Nima                                                   | Natija                                                                                                                                                                                       |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm typecheck`, `lint`, `knip`, `build`              | 0                                                                                                                                                                                            |
| testlar                                                | CLI 69, desktop 797 (+2 o'tkazib yuborildi), qolganlari o'tdi                                                                                                                                |
| Haqiqiy ilova + soxta `claude` va `gemini`, pty orqali | `teamhouse gemini` va `teamhouse claude` bitta papkada ikki ishchi; ikkinchi `teamhouse gemini` o'shanga qaytdi (3-ishchi ochilmadi); `teamhouse office` ikkalasini vositasi bilan ko'rsatdi |

## Sinalmagan va cheklovlar

- Haqiqiy `gemini`, `agy`, `codex` bilan (limit/hisobni ishlatadi; `codex` bu kompyuterda o'rnatilmagan). Ularning terminali o'z ichki oynasi, TeamHouse faqat ulaydi.
- Claude'dan boshqa vositalarda ruxsat so'rovlari ilovaga bormaydi, ular o'z savolini terminalda beradi (avvalgidek).
- Vosita PATH'da bo'lmasa, ilova xato qaytaradi ("could not start ...").
