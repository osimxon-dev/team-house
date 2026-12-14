# Windows o'rnatuvchisi (E3, 1-qadam)

Sana: 2026-12-14. Branch: `feat/windows-build`.

## Nima qilindi

- `electron-builder`: Windows NSIS (x64) target va `dist:win` skripti. Paket imzolanmagan.
- `release.yml`: `build-windows` job'i. O'rnatuvchini yig'adi, jimgina o'rnatadi, node-pty terminalini sinaydi, ilovani `teamhouse open` bilan ochib `teamhouse status` javobini kutadi. Tag bo'lsa `.exe` ham qoralama release'ga qo'shiladi.
- Kod (Linux xatti-harakati o'zgarmaydi):
  - `agents/command.ts`: Windows'da `claude.exe` ni PATH va `%USERPROFILE%\.local\bin` dan topadi; npm `.cmd` shim'ining haqiqiy dasturini ishga tushiradi. Foydalanuvchi matni hech qachon `cmd.exe` orqali o'tmaydi.
  - `agents/hooks.ts`: Windows'da hook'lar shell'siz (`curl.exe` + `args`), status line esa Git Bash va PowerShell ikkalasida o'qiladigan shaklda.
  - `agents/env.ts`: `CLAUDE_CODE_GIT_BASH_PATH` endi saqlanadi.
  - `doctor.ts`: Windows'da Claude Code 2.1.139 dan eski bo'lsa qizil ko'rsatadi (shell'siz hook'lar shu versiyadan).
- `manager.ts` (terminal tekshiruvi), `index.ts` (bildirishnoma ID'si), `rebuild-pty.mjs` (Windows'da tayyor binar ishlatiladi).

## Tekshiruv (Linux'da)

| Buyruq                                  | Natija                                          |
| --------------------------------------- | ----------------------------------------------- |
| `pnpm typecheck`                        | 0 xato                                          |
| `pnpm --filter @teamhouse/desktop test` | 781 o'tdi (772 + 9 yangi), 2 o'tkazib yuborildi |
| `pnpm lint`, `pnpm knip`                | 0                                               |

CI'dagi birinchi Windows ishi (`d4cfafd`): o'rnatuvchi yig'ildi, lekin ilova `Programs\@teamhousedesktop` ga o'rnatildi,
`teamhouse open` esa `Programs\TeamHouse` dan qidiradi. Tuzatildi: o'rnatuvchi `oneClick: false` (papka nomi mahsulot
nomidan olinadi) va faqat joriy foydalanuvchiga o'rnatadi (`build/installer.nsh`).

## Sinalmagan

- Haqiqiy Windows kompyuteri va haqiqiy `claude`.
- ConPTY terminal chiqishini o'zgartiradi: ishchining tayyorligini va "trust" so'rovini aniqlash boshqacha ishlashi mumkin. Bu eng katta xavf.
- Git Bash yo'q kompyuterda status line (limit ko'rsatkichi).
- `codex`, `gemini`, `agy` Windows'da.
- Linux'dagi to'liq test to'plami Windows'da ishga tushirilmaydi (faqat 3 ta fayl).

## Cheklovlar

- Ovoz bilan yozish yo'q (libvosk faqat Linux uchun).
- `0600` fayl ruxsatlari Windows'da ta'sir qilmaydi; fayllar foydalanuvchi profili ruxsatlari bilan himoyalanadi.

UI o'zgarmadi, shuning uchun skrinshot yo'q.
