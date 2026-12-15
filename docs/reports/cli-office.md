# `teamhouse office`

Sana: 2026-12-15. Branch: `feat/cli-office`.

## Nima qilindi

`teamhouse office`: qaysi ishchi hozir nima qilyapti va qaysi AI vositasi bilan (Claude, Codex, Gemini, Antigravity). Terminalda jonli (har soniya yangilanadi, `q` yoki `Ctrl+C` chiqadi), quvur yoki skriptda bitta tasvir; `--once` terminalda ham bitta tasvir, `--json` mashina o'qiydigan ko'rinish.

- Har satr: holat belgisi, ism, vosita (o'z rangida: Claude `#e0896a`, Codex `#f5f5f5`, Gemini `#7aa7ff`, Antigravity `#6fd3a6`), holat, hozirgi ish (asbob va fayl yoki buyruq; bo'lmasa papka).
- Foydalanuvchi javobini kutayotganlar amber rangda va sarlavhada sanaladi.
- Ishchining o'z matni (fayl nomi, buyruq) terminalga boshqaruv belgilarisiz chiqadi.
- Ilova API'sidagi ishchi tavsifiga `provider` va `activity` qo'shildi (`GET /v1/agents`).
- `brand.ts`: ranglar ilova tokenlariga teng; test shuni tekshiradi.

## Tekshiruv

| Nima                                | Natija                                                                           |
| ----------------------------------- | -------------------------------------------------------------------------------- |
| `pnpm typecheck`, `lint`, `knip`    | 0                                                                                |
| testlar                             | CLI 65, desktop 796 (+2 o'tkazib yuborildi), qolganlari o'tdi                    |
| Haqiqiy ilova + soxta `claude`, pty | jadval chiqdi, jonli rejim alt-ekranga kirdi va `q` da tiklandi, quvurda rangsiz |

## Sinalmagan va cheklovlar

- Haqiqiy `claude` bilan ("nima qilyapti" matni hook'lardan keladi).
- Claude'dan boshqa vositalar (`codex`, `gemini`, `agy`) holat/ish haqida ma'lumot bermaydi: ular ofisda `idle` ko'rinadi, ish matni o'rniga papka chiqadi.
- Hozircha faqat Claude ishchisini terminaldan boshlash mumkin (`teamhouse add` provayder tanlamaydi): keyingi ish.
- Ilova ishlamasa `teamhouse office` ni ishga tushirmaydi (`teamhouse open` yoki `teamhouse`).
