# agy, codex va gemini oynalarida TeamHouse brendi

## Nima qilindi

`teamhouse agy|codex|gemini` terminalida vositaning kirish oynasi (faqat ko‘rinish, ishchi haqiqiy vosita):

| Vosita        | Nom va versiya                                                               | Logotip                                    |
| ------------- | ---------------------------------------------------------------------------- | ------------------------------------------ |
| agy 1.5.32    | “Welcome to the Antigravity CLI” → “TeamHouse Code” (versiya ko‘rsatilmaydi) | uycha, `#6fd3a6`                           |
| codex 0.178.0 | “OpenAI Codex (v0.178.0)” → “TeamHouse Code (v0.6.0)”                        | tegilmadi: logo animatsiya                 |
| gemini 0.73.0 | “Gemini CLI v0.73.0” → “TeamHouse Code v0.6.0”                               | “GEMINI” harflari o‘rniga uycha, `#7aa7ff` |

- Vositaning o‘z xabarlari (masalan agy va gemini’ning “papkaga ishonasizmi” savoli) o‘zgarmaydi.
- Logotip faqat aynan yozib olingan shaklda bo‘lsa almashadi. Boshqa shakl yoki boshqa versiyada oyna o‘zgarishsiz chiqadi. `TEAMHOUSE_NO_BRAND=1` hammasini o‘chiradi.
- TeamHouse amber rangi bu oynalarga kirmaydi.

## Yozib olish

Uchala vosita bo‘sh vaqtinchalik papkada, 100x30 pty’da 12 soniya ishga tushirildi, hech narsa yozilmadi (limit sarflanmadi). Yozuvlar papka yo‘li almashtirilib `apps/cli/test/fixtures/` ga qo‘yildi. agy kirilmagan holda yozildi (“You are currently not signed in”), gemini ham kirilmagan: kirilgan holdagi oyna boshqacha bo‘lishi mumkin.

## Tekshirish

`apps/cli/test/rewrite-tools.test.ts`: uchala yozuvda nom, versiya, rang; vositaning o‘z xabarlari qoladi; oqim istalgan joyda bo‘linsa ham natija bir xil; o‘zgargan logotipga tegilmaydi.

## Sinalmadi

- Kirilgan holdagi agy va gemini oynasi.
- Haqiqiy terminalda ko‘z bilan ko‘rish (natija faqat matn ko‘rinishida tekshirildi).
