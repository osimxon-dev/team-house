# Ofis bo'limi ekran o'quvchi uchun

- Ofis rasmi (canvas) ekran o'quvchidan yashirilgan, lekin izoh matni aynan shu yashirin elementga yozilgan edi: uni hech kim eshitmasdi. Matn ham noto'g'ri edi: ishchilar ro'yxati "chapda" emas, **Chat** bo'limida. Endi izoh **Office** bo'limining o'zida va to'g'ri joyni aytadi.
- `en.json` da `err.unsafe_permissions` ikki marta yozilgan edi. Bittasi olib tashlandi, yangi test takrorlangan kalitni topadi.

Tekshirildi: format, lint, turlar, knip, desktop testlari (903 o'tdi, 2 tasi o'tkazib yuborildi). Haqiqiy ekran o'quvchi (Orca) bilan sinalmadi.
