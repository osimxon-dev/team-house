# Sozlamalar sahifasi va xato haqida xabar

## Nima qilindi

- Sozlamalar oynasi deyarli butun oynani egallaydigan sahifaga aylandi va bo‘limlarga ajratildi: **Umumiy** (til, bildirishnomalar, ovoz), **Ishchilar**, **Limit tejash**, **Xato haqida xabar berish**.
- Yangi sozlama: ishchilarning **ruxsat rejimi** (har safar so‘rasin / fayl tahrirlariga o‘zi rozi bo‘lsin / faqat reja). Bu sozlama ilovada bor edi, lekin ekranda yo‘q edi. Keyin ochilgan ishchilarga amal qiladi. Ruxsatsiz rejimlar ro‘yxatda yo‘q.
- **Xato haqida xabar berish:** sarlavha va matn yoziladi, **GitHub’da ochish** brauzerda shu matn bilan to‘ldirilgan yangi issue sahifasini ochadi. Ilovaning o‘zi hech narsa yubormaydi, foydalanuvchi o‘sha sahifada o‘zi yuboradi. Faqat ilova versiyasi va tizim qo‘shiladi.

## Tekshirish

`typecheck`, `test` (yangi: `bug-report.test.ts`), `build`, `lint`, `format:check`, `knip`, `e2e` (yangi: `report.spec.ts`, ruxsat rejimi saqlanadi va issue manzili to‘g‘ri; brauzer ochilmaydi, manzil yozib olinadi) — exit `0`. 1440 va 375 px da gorizontal surilish yo‘q.

## Sinalmadi

Haqiqiy brauzerda GitHub sahifasi ochilishi (testda `shell.openExternal` almashtirildi).
