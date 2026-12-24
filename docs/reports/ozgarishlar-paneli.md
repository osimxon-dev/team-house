# O'zgarishlar paneli: uch tuzatish

1. **Revert hammaga o'chib qolardi.** Bitta ishchi git'siz papkada ishlagan bo'lsa (hatto oldingi kunlarda), `git: false` kelardi va hamma ishchining `Revert` tugmasi o'chardi. Endi har qator o'zi uchun javob beradi: git'li papkadagi ishchi qaytara oladi, git'sizdagi qatorda sababi yozilgan.
2. **Tartib.** Eng eski ishchi tepada turardi, bugungi o'zgarish eng pastda qolardi. Endi oxirgi bo'lib biror narsani o'zgartirgan ishchi birinchi.
3. **Tarixdan olib tashlangan ishchi** paneldan ham ketadi. Uning yozuvlari va "oldingi" nusxalari diskda qoladi, hech narsa o'chirilmaydi.

Sinab ko'rilgan, lekin qo'shilmagan: diff'larni parallel qilish. 200 ta faylda 1,8 s o'rniga 1,5–2,0 s chiqdi, foydasi yo'q.

Tekshirildi: `changes-list.test.ts` (3 test), panel testi, to'liq to'plam.
