# Testlar o'zidan keyin tozalaydi

Desktop testlari har ishga tushganda 270 ga yaqin vaqtinchalik papka yaratib, hech birini o'chirmasdi. Ko'p Linux'larda `/tmp` xotirada (RAM) turadi: 24-dekabrda 3746 ta papka 272 MB xotirani egallab turgan edi va kompyuter xotirasi tugab, ish stoli yopilib qoldi.

- Endi bir ishga tushirishning hamma papkasi bitta `teamhouse-tests-…` ichida ochiladi va oxirida o'chiriladi (`test/tempFolder.ts`, vitest `globalSetup`). Test fayllari o'zgarmadi.
- Desktop testlarining vaqt chegarasi 5 soniyadan 15 ga ko'tarildi. Ko'plari haqiqiy jarayon (git, MCP skripti) ochadi, band kompyuterda 5 soniya yetmay, sog' testlar yiqilardi.

Tekshirildi: ishlash paytida bitta papka bor, tugagach `/tmp` da 0 ta; 879 test o'tdi.
