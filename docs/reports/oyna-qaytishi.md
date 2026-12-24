# Oyna: qayta ochilganda to'la, o'lchami esda qoladi

1. **macOS: qayta ochilgan oyna bo'sh edi.** macOS'da oyna yopilsa ham ilova ishlayveradi. Dock'dan qayta ochilgan oynaga ishchilar ro'yxati yuborilmasdi (faqat birinchi oynaga ulangan edi), ofis bo'sh ko'rinardi. Endi har yangi oyna to'liq ro'yxat, reja, ruxsatlar va limitlarni oladi.
2. **O'lcham va joy esda qoladi.** Oldin har safar 1280x800 ochilardi. Endi oxirgi o'lcham, joy va kattalashtirilgan holat qaytadi. Monitor uzilgan bo'lsa joy e'tiborga olinmaydi, o'lcham ekrandan katta bo'lmaydi.
3. **Eng kichik bo'y 600px.** Undan pastda xabar yozish joyi va reja kartasi birga sig'masdi.

Tekshirildi: `window-state.test.ts` (11 test), e2e `window.spec.ts` (2 test: o'lcham qayta ochilganda, macOS holati Linux'da taqlid qilib). Haqiqiy Mac'da sinalmadi. Wayland oyna joyini aytmaydi: u yerda faqat o'lcham qaytadi.
