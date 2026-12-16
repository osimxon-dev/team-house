# 07-2. Rol bo‘yicha model

## Nima qilindi

- `⋯` menyusida ikkita tanlov (uz, en, ru): **Koordinator modeli** va **Ishchilar modeli**. Qiymatlar: Standart, Opus, Sonnet, Haiku.
- Tanlov sozlamada saqlanadi (`coordinatorModel`, `workerModel`). `claude` ga `--model` faqat Standart bo‘lmaganda beriladi, shuning uchun eski xatti-harakat o‘zgarmaydi.
- Yangi qo‘shilgan va qayta ochilgan (`resume`) ishchilarga ta’sir qiladi, ishlab turganlariga emas. `agy`, `codex`, `gemini` ga bayroq berilmaydi.

## Tekshirish

`pnpm typecheck`, `test`, `build`, `lint`, `format:check`, `knip`: exit `0`. `apps/desktop`: 808 test o‘tdi, 2 o‘tkazib yuborildi.

Ilovada (bo‘sh profil) tanlov ochildi va saqlangan qiymat qayta ishga tushirilgandan keyin ham qoldi.

## Skrinshotlar

- 1440×900: `07-2-rol-modeli-shots/menu-1440.png`
- 375×800: `07-2-rol-modeli-shots/menu-375.png`

## Nima qilinmadi

- Haqiqiy `claude` bilan sinov va “oldin/keyin” sarf o‘lchovi o‘tkazilmadi, shuning uchun tejash miqdori **sinalmadi**.
