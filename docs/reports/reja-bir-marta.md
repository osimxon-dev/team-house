# Tugagan reja har o'qishda qaytarilmaydi

`team_read` tugagan rejaning hamma vazifasini (matni, mezoni, natijasi) har chaqirilganda qayta berardi, oldingi kunlarda tugaganini ham. Eng katta holatda (8 vazifa, har biriga 4000 belgilik natija) bu har o'qishda 40 KB atrofida, ya'ni taxminan 10 ming token.

- Tugagan reja har ishchiga bir marta beriladi: koordinator xulosa yozishi uchun shu yetadi. Ochiq reja avvalgidek doim ko'rinadi.
- Kerak bo'lsa `team_read` ning `recent` parametri uni qayta beradi.
- Ilova ochilishidan oldin tugagan reja yangi ishchilarga berilmaydi.

Tekshirildi: `main-team-board.test.ts` (2 yangi test). Token soni belgilar sonidan taxmin qilingan, haqiqiy sessiyada o'lchanmadi.
