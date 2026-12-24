# Bitta nom — bitta ishchi

1. **Bir xil nomli ishchilar.** Ikkita "Ada" qo'shish mumkin edi: `@Ada`, "Ada" ga berilgan vazifa va `teamhouse attach Ada` qaysi biriga tegishli ekani noma'lum qolardi. Endi ikkinchisi "Ada 2" bo'ladi. Tarixdan qayta ochilganda ham shunday.
2. **`team_post` nom bilan.** Ishchi hamkasbiga yozganda faqat sessiya raqami (UUID) qabul qilinardi, AI esa odatda nom yozadi: xato olib, qayta urinardi (har urinish limit sarflaydi). Endi nom ham ishlaydi, xato matni ham tushunarli.
3. Ishchiga beriladigan yo'riqnomadagi grammatik xato tuzatildi ("a TeamHouse team").

Tekshirildi: `persistence.test.ts`, `main-team-chat.test.ts` (2 yangi test).
