# 07-1. Sarf paneli

## Nima qilindi

- `apps/desktop/src/renderer/state/usageTracker.ts`: `usage.updated`, `agent.*`, `task.updated` va `plan.updated` hodisalaridan har bir ishchi (faol hamda tugagan) va har bir vazifa (`claimed` / `running` / `review` holatida tegishli ishchidagi token o‘sishi) bo‘yicha `inputTokens` / `outputTokens` sarfini hisoblaydigan `UsageTracker` qo‘shildi.
- `apps/desktop/src/renderer/state/store.ts`: `AgentStore` ga `workerUsages()` va `taskUsages()` metodlari qo‘shildi; mavjud `usage()` va `limitLeftPct()` xatti-harakati o‘zgarishsiz qoldi.
- `apps/desktop/src/renderer/panels/usage.ts` (`createUsageView`, `formatTokens`), `context.ts`, `panels.ts`, `menu.ts`, `labels.ts`, `index.html`, `styles/polish.css`: `⋯` menyusiga **Sarf** (`#menu-usage`) bandi va jami tokenlar, 5 soatlik/haftalik limitlar, ishchilar kesimi va vazifalar kesimini ko‘rsatadigan panel qo‘shildi.
- `apps/desktop/src/renderer/i18n/locales/{uz,en,ru}.json`: `menu.usage` va `usage.*` kalitlari uch tilda (`uz`, `en`, `ru`) qo‘shildi.
- `apps/desktop/src/renderer/ipc/demoBridge.ts`: demo rejimda ishchilar va vazifalar kesimidagi sarf hodisalari berildi (skrinshot va ko‘rik uchun).
- Testlar: `apps/desktop/test/renderer-usage.test.ts` va `apps/desktop/test/renderer-panel-usage.test.ts` qo‘shildi; `renderer-menu.test.ts` va `renderer-labels.test.ts` yangilandi.

## Tekshirish

`npx pnpm@12.25.1 install --frozen-lockfile && npx pnpm@12.25.1 typecheck && npx pnpm@12.25.1 test && npx pnpm@12.25.1 build` — exit `0`:

- `packages/shared`: 9 fayl, 105 test o‘tdi
- `packages/tokens`: 1 fayl, 5 test o‘tdi
- `apps/cli`: 7 fayl, 78 test o‘tdi
- `packages/world`: 15 fayl, 116 test o‘tdi
- `apps/worker`: 26 fayl, 125 test o‘tdi
- `apps/desktop`: 82 fayl o‘tdi, 1 fayl o‘tkazib yuborildi (`test/real.test.ts`, `TEAMHOUSE_REAL=1`); 802 test o‘tdi, 2 o‘tkazib yuborildi
- `electron-vite build`: main, preload va renderer muvaffaqiyatli yig‘ildi.

## Skrinshotlar

- 1440×900: `docs/reports/07-1-sarf-paneli-shots/usage-1440.png`
- 375×800: `docs/reports/07-1-sarf-paneli-shots/usage-375.png`

## Nima qilinmadi

- Haqiqiy `claude` jarayoni bilan jonli o‘lchov o‘tkazilmadi (foydalanuvchi ruxsati talab qilinadi).
