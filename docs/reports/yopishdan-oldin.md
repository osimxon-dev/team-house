# Oynani yopishdan oldin so'rash

Linux va Windows'da oynani yopish ilovani va hamma ishchini to'xtatadi, oldin bu so'roqsiz bo'lardi. Codex, Gemini va Antigravity suhbatini TeamHouse'dan qayta ochib bo'lmaydi, ya'ni tasodifiy bosish ishni yo'qotardi.

Endi ishchi ishlab turgan bo'lsa bitta savol chiqadi: "2 workers are still running. Quit TeamHouse?" Standart javob — "Keep working". Ishchi bo'lmasa savol yo'q. `teamhouse /quit`, tizim o'chishi va Cmd+Q so'ramaydi. macOS'da oyna yopilsa ham ishchilar ishlayveradi, u yerda savol kerak emas.

Tekshirildi: e2e `window.spec.ts` (savol chiqadi, "Keep working" ishchini saqlaydi, "Quit" ilovani yopadi).
