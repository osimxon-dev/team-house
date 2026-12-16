# 07-5. Tejash rejimi

## Nima qilindi

- `⋯` menyusida katakcha (uz, en, ru): **Tejash rejimi**. Standart holatda o‘chiq.
- Yoqilganda: 80% chegarasi (07-4) ishlaydi, bir vaqtda ko‘pi bilan 2 ta ishchi, model tanlanmagan ishchilarga `sonnet`.
- Koordinator modeli va foydalanuvchi o‘zi tanlagan model o‘zgarmaydi. O‘chirilsa avvalgi sozlamalar qaytadi.
- `err.too_many_workers` matnidan “xotira” sababi olib tashlandi.

## Cheklovlar

- Allaqachon ishlab turgan 3-ishchi to‘xtatilmaydi; model yangi va qayta ochilgan ishchilarga beriladi.

## Tekshirish

`pnpm typecheck`, `test`, `build`, `lint`, `format:check`, `knip`: exit `0`. `apps/desktop`: 811 test o‘tdi, 2 o‘tkazib yuborildi. Ilovada (bo‘sh profil) katakcha qayta yuklashdan keyin saqlandi.

## Skrinshotlar

- 1440×900: `07-5-tejash-shots/menu-1440.png`
- 375×800: `07-5-tejash-shots/menu-375.png`

## Nima qilinmadi

- Haqiqiy `claude` bilan sinov va “oldin/keyin” sarf o‘lchovi o‘tkazilmadi: tejash miqdori **sinalmadi**.
