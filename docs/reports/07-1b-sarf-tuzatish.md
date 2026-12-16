# 07-1b. Sarf paneli tuzatishi

## Nima qilindi

- `packages/shared/src/agents.ts`: `usage` sxemasiga `rawInputTokens`, `cacheCreationTokens`, `cacheReadTokens` va `usageUnknown` ixtiyoriy maydonlari qo‘shildi (`inputTokens`, `outputTokens`, `limitLeftPct` va `limits` saqlandi).
- `apps/desktop/src/main/agents/transcriptUsage.ts`: Claude Code JSONL transcript fayllaridan (`transcript_path` va `agent_transcript_path`) inkremental (faqat yangi baytlarni `offset` bo‘yicha o‘qiydigan) va `message.id` bo‘yicha dublikatlarni bir marta sanaydigan `TranscriptUsageTracker` qo‘shildi. `input_tokens`, `cache_creation_input_tokens`, `cache_read_input_tokens` va `output_tokens` alohida saqlanadi; `inputTokens` ularning kirish tomoni yig‘indisi sifatida beriladi.
- `apps/desktop/src/main/agents/manager.ts`: `onStatusLine` va `transcript_path` / `agent_transcript_path` keladigan hooklarda sarf endi `context_window.total_input_tokens` / `total_output_tokens` dan emas, `TranscriptUsageTracker` orqali yig‘iladi. `contextLeftPct` (`used_percentage`) va `rate_limits` hisobi o‘zgarmadi. `/clear` paytida yangi `transcript_path` ham alohida fayl sifatida qo‘shilib jami saqlanadi; `/compact` va `resume` da fayl qayta sanalmaydi; transcript o‘qib bo‘lmasa `usageUnknown: true` yuboriladi.
- `apps/desktop/src/renderer/state/usageTracker.ts`, `apps/desktop/src/renderer/panels/usage.ts`, `apps/desktop/src/renderer/i18n/locales/{uz,en,ru}.json`: `WorkerUsage` va `TaskUsage` da kirish, keshga yozilgan, keshdan o‘qilgan va chiqish tokenlari alohida saqlanadi; vazifalar bo‘yicha sarf shu jamlanma o‘sishidan hisoblanadi; panelda keshdan o‘qilgan tokenlar alohida ko‘rsatiladi (`uz`, `en`, `ru`) va transcript o‘qib bo‘lmaganda raqam o‘rniga `nomaʼlum` / `unknown` / `неизвестно` chiqadi.
- Testlar: `apps/desktop/test/transcript-usage.test.ts` qo‘shildi (`[2, 40277, 0, 4]` va `[2, 19435, 20888, 4]` -> kirish `80604`, chiqish `8`, keshga yozilgan `59712`, keshdan o‘qilgan `20888`, `message.id` dublikati, `/clear`, `agent_transcript_path`, o‘qib bo‘lmaydigan fayl); `runtime-next.test.ts`, `renderer-usage.test.ts` va `renderer-panel-usage.test.ts` yangilandi.

## Ko‘rikdan keyingi tuzatishlar

- Oyna qayta yuklanganda sarf rejadan oldin yuboriladi, shuning uchun faol vazifaga butun sessiya sarfi yozilmaydi (vazifaning qayta yuklashdan oldingi sarfi 0 dan boshlanadi).
- `message.id` endi sessiyaning barcha transcript fayllari bo‘yicha bir marta sanaladi.
- Barcha tekshiruvlar exit `0`, `apps/desktop`: 809 test o‘tdi, 2 o‘tkazib yuborildi. Ilova oynasida qayta yuklash qo‘lda sinalmadi.

## Subagent sarfi

- `SubagentStop` hook payloadida `agent_transcript_path` kelganida subagentning alohida transcript fayli ham ota ishchi sessiyasi hisobiga qo‘shiladi (`TranscriptUsageTracker`).
- Subagent ishlayotgan paytda (hali `SubagentStop` kelmasidan oldin) `SubagentStart` payloadida `agent_transcript_path` berilmagani uchun faol subagent sarfi tugaguncha ko‘rinmaydi, `SubagentStop` kelishi bilan to‘liq qo‘shiladi.

## Tekshirish

`pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm lint && pnpm format:check && pnpm knip` — exit `0`:

- `packages/shared`: 9 fayl, 105 test o‘tdi
- `packages/tokens`: 1 fayl, 5 test o‘tdi
- `apps/cli`: 7 fayl, 78 test o‘tdi
- `packages/world`: 15 fayl, 116 test o‘tdi
- `apps/worker`: 26 fayl, 125 test o‘tdi
- `apps/desktop`: 83 fayl o‘tdi, 1 fayl o‘tkazib yuborildi (`test/real.test.ts`, `TEAMHOUSE_REAL=1`); 807 test o‘tdi, 2 o‘tkazib yuborildi
- `build`, `lint`, `format:check`, `knip`: xatosiz o‘tdi.

## Nima qilinmadi

- Haqiqiy `claude` jarayoni bilan jonli sinov ishga tushirilmadi (foydalanuvchi ruxsati talab qilinadi).
