# Ishlatilmagan matnlar

`en.json` da hech qayerda chiqmaydigan 5 ta matn bor edi: `bar.language`, `tab.list`, `add.projectsUnavailable`, `perm.from`, `perm.tool`. Olib tashlandi.

Yangi test (`renderer-i18n-locales.test.ts`, "has no text that nothing shows") har matnning kaliti kodda yoki `index.html` da borligini tekshiradi. Kod ichida yig'iladigan kalitlar (masalan `status.${s}`) boshlanishi bo'yicha hisobga olinadi, shuning uchun ular ichidagi ortiqcha bitta matnni test ko'rmaydi.

Tekshirildi: format, lint, turlar, knip, desktop testlari (898 o'tdi, 2 tasi o'tkazib yuborildi).
