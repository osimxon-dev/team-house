# Tasodifan yiqiladigan testlar: ikki sabab

1. **CLI `attach` testi.** Ishchi terminali chiqishini 100 ms, tugmalar yetib borishini 60 va 30 ms kutardi. Kompyuter band bo'lsa bu yetmasdi: Windows CI'da va lokal yiqilgan. Endi voqeaning o'zi kutiladi (`vi.waitFor`).
2. **Umumiy kesh.** vitest butun repo uchun bitta modul keshi saqlaydi (`node_modules/.vitest-cache`). `pnpm -r run test` paketlarni birga ishga tushirsa, biri keshni o'chirganda boshqasi `ENOENT` bilan yiqiladi (24-dekabrda lokal kuzatildi). CI va reliz endi repo'dagi ketma-ket `pnpm test` ni ishlatadi.

Ilova kodi o'zgarmadi. Tekshirildi: `attach` testining olti nusxasi birga ishga tushirildi, hammasi o'tdi; to'liq to'plam ham o'tdi.
