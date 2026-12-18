# “Ishchi qo‘shish”da AI vosita tanlovi

## Nima qilindi

- Oynada yangi **AI vosita** ro‘yxati: Claude, Codex, Gemini, Antigravity. Ilgari ilovadan faqat Claude ishchisi qo‘shilardi, boshqalari faqat `teamhouse` buyrug‘i bilan.
- Claude’dan boshqasi tanlansa, izoh chiqadi: oddiy terminal sifatida ishlaydi, ruxsatlar, limit va jamoa vazifalari yo‘q. **Koordinator** roli o‘chiriladi, chunki u jamoa vositalari bilan ishlaydi.
- Tayyor jamoalar avvalgidek faqat Claude.
- Vosita o‘rnatilmagan bo‘lsa aniq xato chiqadi (ilgari ishchi darhol yo‘qolib qolardi). Claude uchun ham shunday.

## Tekshirish

- `typecheck`, `test`, `build`, `lint`, `format:check`, `knip`, `e2e` (17, yangisi `add-provider.spec.ts`) — exit `0`.
- Haqiqiy `codex`, `gemini`, `agy` dev yig‘ilishda, bo‘sh vaqtinchalik `HOME` bilan ochildi: 9 soniyadan keyin uchalasi ham ishlab turardi. Ularga hech narsa yozilmadi.
- 1440 va 375 px da gorizontal surilish yo‘q: `ai-vosita-shots/`.

## Sinalmadi

Ilovadan ochilgan codex, gemini yoki agy’ga haqiqiy vazifa berish; Windows va macOS.
