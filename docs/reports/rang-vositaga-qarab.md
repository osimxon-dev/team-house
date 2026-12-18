# Asosiy rang ishlayotgan AI vositalarga qarab

| Ishlayotgan ishchilar  | Asosiy rang                      |
| ---------------------- | -------------------------------- |
| yo‘q yoki faqat Claude | amber (avvalgidek)               |
| faqat Codex            | oq                               |
| faqat Gemini           | ko‘k (`--color-provider-gemini`) |
| faqat Antigravity      | yashil (`--color-provider-agy`)  |
| bir nechtasi           | hammasining rangi yonma-yon      |

Aralash holatda ranglar asosiy tugma, tab chizig‘i va logotip belgisida ko‘rinadi. Matn va hoshiyalar o‘qilishi uchun bitta rangda qoladi: ro‘yxatdagi birinchi vositaniki. Ishchi qo‘shilsa yoki tugasa, rang darhol o‘zgaradi. Ofis rasmi o‘zgarmaydi.

Kod: `app/accent.ts`. Ranglar `packages/tokens` dagi mavjud qiymatlar, yangi rang qo‘shilmadi.

## Tekshirish

`typecheck`, `test` (yangi `renderer-accent.test.ts`), `build`, `lint`, `format:check`, `knip`, `e2e` — exit `0`. Skrinshotlar (ilovaning o‘zi, soxta vositalar bilan): `rang-shots/`.
