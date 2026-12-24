# Testlash (Testing)

Loyihada barcha paketlar bo'yicha Vitest unit testlari, dizayn tokenlari tekshiruvlari va alohida haqiqiy `claude` smoke/real testlari mavjud.

## Testlar joylashuvi

| Paket             | Papka                            | Nimani tekshiradi                                                                                      |
| ----------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `apps/desktop`    | `apps/desktop/test/*.test.ts`    | Ishchilar boshqaruvi, hook'lar, IPC, SQLite, chat, jamoa, limit, o'zgarishlar, CSP va renderer         |
| `apps/cli`        | `apps/cli/test/*.test.ts`        | `teamhouse` buyrug'i: buyruqlar, terminalga ulanish, yuklab olish                                      |
| `apps/worker`     | `apps/worker/test/*.test.ts`     | Reja tekshiruvi (`planProblem`) va taqsimlash (`allocate`)                                             |
| `packages/shared` | `packages/shared/test/*.test.ts` | `zod` sxemalari, `statusForHook`, IPC shartnomasi. Har hodisa turining namunasi `fixtures/` da bo'ladi |
| `packages/world`  | `packages/world/test/*.test.ts`  | Ofis joylashuvi, xatti-harakat, yo'l va sahna                                                          |
| `packages/tokens` | `packages/tokens/scripts/`       | Rang tokenlari va WCAG AA kontrasti                                                                    |
| `e2e`             | `e2e/tests/*.spec.ts`            | Yig'ilgan ilova, haqiqiy foydalanuvchi oqimlari                                                        |

## Oddiy unit testlarni ishga tushirish

```bash
pnpm typecheck
pnpm test
```

`pnpm test` paketlarni birma-bir tekshiradi: vitest butun repo uchun bitta kesh ishlatadi, parallel yurgan paketlar bir-birinikini buzadi. U oddiy ishda haqiqiy `claude` chaqirmaydi: `node-pty` va hook chiqishlari soxta (`test/fakes.ts`, `test/harness.ts`) bilan almashtiriladi, lekin `team-mcp.cjs` va `node:sqlite` haqiqiy ishlaydi.

## End-to-end testlar (`e2e/`, Playwright + Electron)

`e2e/` paketi (`@teamhouse/e2e`) Playwright'ning `_electron` API'si bilan **yig'ilgan** ilovani (`apps/desktop/out`) ochadi va haqiqiy foydalanuvchi oqimlarini tekshiradi: birinchi ochilish, ishchi qo'shish va to'xtatish, chat va `@ism`, reja, terminal, ofisni o'zgartirish, tarix, sozlamalar, bildirishnoma, oyna o'lchami, CSP va eski profilni ko'chirish.

```bash
pnpm build   # e2e apps/desktop/out ni ishlatadi; build bo'lmasa testlar aniq xato bilan to'xtaydi
pnpm e2e     # barcha testlar (1 worker, retry yo'q)
pnpm e2e --repeat-each=3        # beqarorlikni tekshirish
pnpm e2e -g "welcome"           # nomi bo'yicha bitta test
xvfb-run -a pnpm e2e            # ekransiz Linux (CI shunday ishlatadi)
```

- `pnpm test` e2e'ni ishga tushirmaydi (`e2e` paketida `test` skripti yo'q); `pnpm typecheck` esa uni ham tekshiradi.
- **Izolyatsiya:** har test o'z vaqtinchalik papkasini oladi (`TEAMHOUSE_USER_DATA`, `HOME`, `XDG_*`), test oxirida o'chiriladi. Shuning uchun haqiqiy profil, `~/.claude/settings.json` va eski `~/.config/@agentlounge` va `~/.config/Olam` o'qilmaydi.
- **Soxta `claude`, `codex`, `gemini`:** `e2e/fixtures/bin` PATH boshiga qo'yiladi. `e2e/fixtures/bin/claude` faqat `--version` va `auth status` ga javob beradi, boshqa har qanday chaqiruvni rad etadi (exit 64). Haqiqiy `claude` hech qachon ishga tushmaydi, Claude limiti sarflanmaydi, tarmoqqa chiqilmaydi.
- **Yiqilganda:** har ochilgan oyna uchun skrinshot va Playwright trace `e2e/test-results/<test>/` ga yoziladi (`npx playwright show-trace <fayl>.zip`). CI'dagi `e2e` job ularni `e2e-results` artifact sifatida yuklaydi.

## Haqiqiy `claude` testlari (`real.test.ts` va `OLAM_REAL` / `TEAMHOUSE_REAL`)

`apps/desktop/test/real.test.ts` ruxsatlar markazi (`allow`, `deny`, `timeout`), fayl o'zgarishini qaytarish (`change.list`/`change.revert`) va `StatusLine` feed'ini **haqiqiy `claude`** bilan tekshiradi. Oddiy `pnpm test` paytida u avtomatik o'tkazib yuboriladi (`describe.skipIf(!real)`).

Ishga tushirish uchun ikki muhit o'zgaruvchisi kerak:

- `TEAMHOUSE_REAL=1` (eski `OLAM_REAL=1` ham `applyLegacyEnv` orqali bir versiya davomida ishlaydi);
- `TEAMHOUSE_NODE_PTY=/path/to/plain-node/node-pty` — oddiy Node ABI uchun yig'ilgan `node-pty` nusxasi (chunki `apps/desktop/node_modules/node-pty` Electron ABI'da yig'ilgan).

```bash
TEAMHOUSE_REAL=1 TEAMHOUSE_NODE_PTY=/path/to/node-pty pnpm --filter @teamhouse/desktop exec vitest run test/real.test.ts
```

> **Diqqat:** `real.test.ts` va smoke skriptlari haqiqiy Claude limitini sarflaydi. [AGENTS.md](../../AGENTS.md) qoidasiga ko'ra, ularni foydalanuvchi ruxsatisiz ishga tushirmang.

## Smoke skriptlari (`apps/desktop/package.json`)

Haqiqiy Electron + `node-pty` + `claude` integratsiyasi uchun `apps/desktop/scripts/` ichida alohida skriptlar bor:

- `smoke:agent` (`TEAMHOUSE_AGENT_SMOKE`) — bitta ishchi spawn → terminal chiqishi → resize → kill;
- `smoke:reopen` (`TEAMHOUSE_REOPEN_SMOKE`) — 2 ishchini yopib qayta ochish va `--resume`;
- `smoke:chat` (`TEAMHOUSE_CHAT_SMOKE`) — `team_read` / `team_post` aylanishi;
- `smoke:team` (`TEAMHOUSE_TEAM_SMOKE`) — koordinator reja tuzishi, tasdiq, vazifa bajarilishi va yakuniy xulosa.

Izolyatsiyalangan profil bilan ishlatish uchun `TEAMHOUSE_USER_DATA=/tmp/...` (yoki eski `OLAM_USER_DATA`) bering.
