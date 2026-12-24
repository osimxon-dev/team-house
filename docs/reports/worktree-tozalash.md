# Tarixdan olib tashlangan ishchining worktree'si ham ketadi

"A separate worktree per worker" yoqilgan bo'lsa, har ishchiga loyihaning to'liq nusxasi ochiladi. Ishchi tarixdan olib tashlangach unga hech qayerdan yetib bo'lmasdi, lekin papka va `teamhouse/…` branch'i diskda abadiy qolardi.

Endi `Remove from history` uni ham o'chiradi, faqat hech narsa yo'qolmasa:

- O'zgargan yoki yangi fayl bo'lsa, papka qoladi.
- Git e'tiborsiz qoldiradigan fayl (masalan, siz qo'ygan `.env`) bo'lsa ham qoladi. `node_modules/` kabi papkalar hisobga olinmaydi.
- Hech qayerga birlashtirilmagan commit yo'qolmaydi: papka ketsa ham branch qoladi.
- TeamHouse ochmagan papkaga tegilmaydi. Tarixdagi ishchining nusxasi joyida turadi, chunki uni qayta ochish mumkin.

Tekshirildi: `main-worktree.test.ts` (7 yangi test), haqiqiy git bilan.
