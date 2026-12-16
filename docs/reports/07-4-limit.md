# 07-4. Limit chegarasi

## Nima qilindi

- `⋯` menyusida katakcha (uz, en, ru): **Limit 80% dan oshsa yangi vazifa boshlanmasin**. Standart holatda o‘chiq.
- Yoqilganda va 5 soatlik oynaning 80% dan ko‘pi ishlatilganda `team_task_claim` rad etiladi. Ishlab turgan vazifalar davom etadi va yakunlanadi.
- Chatga bitta oynaga bitta xabar chiqadi (necha foiz, qachon yangilanadi).
- Limit noma’lum bo‘lsa (API kalit, obuna ma’lumoti kelmagan) yoki oyna yangilangan bo‘lsa, hech narsa to‘xtatilmaydi.

## Cheklovlar

- Oyna yangilanganda ishchilar o‘zi uyg‘onmaydi: foydalanuvchi jamoaga yozishi kerak.
- Faqat jamoa vazifalari to‘xtatiladi; terminalga yoki chatga qo‘lda yozilgan buyruqlar o‘tadi.

## Tekshirish

`pnpm typecheck`, `test`, `build`, `lint`, `format:check`, `knip`: exit `0`. `apps/desktop`: 810 test o‘tdi, 2 o‘tkazib yuborildi. Ilovada (bo‘sh profil) katakcha qayta yuklashdan keyin saqlandi.

## Skrinshotlar

- 1440×900: `07-4-limit-shots/menu-1440.png`
- 375×800: `07-4-limit-shots/menu-375.png`

## Nima qilinmadi

- Haqiqiy `claude` bilan sinalmadi (80% holatini yaratish limitni sarflaydi).
