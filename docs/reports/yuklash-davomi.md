# `teamhouse update`: uzilgan yuklash davom etadi

Ilova 131 MB. Internet uzilsa, yuklash to'xtab, keyingi safar boshidan boshlanardi. Jim qolgan ulanish esa buyruqni cheksiz kuttirardi. Disk to'lsa, buyruq xato izini chiqarib yiqilardi.

- Uzilganda o'zi qaytadan ulanib, qolgan joyidan davom etadi (`Range`). Ketma-ket besh urinishda hech narsa kelmasa, to'xtaydi.
- Kelgan qism `.part` faylida qoladi: buyruqni qayta yozsangiz yoki Ctrl+C bosgan bo'lsangiz ham davom etadi.
- 30 soniya jim turgan ulanish uzilgan hisoblanadi.
- Oxirida butun fayl `SHA256SUMS` bilan solishtiriladi, mos kelmasa hech narsa o'rnatilmaydi (avvalgidek).
- Disk xatosi tushunarli yoziladi: "Could not write …: ENOSPC."

Tekshirildi: `install.test.ts` (5 yangi test). Haqiqiy relizda: yuklash ikki marta majburan to'xtatildi, 0,6 → 1,7 → 23 MB bo'lib davom etdi. Oxirigacha yuklash sinalmadi, ulanish sekin edi.
