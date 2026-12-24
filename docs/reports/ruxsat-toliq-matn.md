# Ruxsat oynasi: buyruq to'liq ko'rinadi

**Muammo (xavfsizlik).** Ruxsat so'rovi buyruqning faqat 200 belgisini ko'rsatardi. Uzun buyruq oxiridagi `rm -rf …` ko'rinmasdi, foydalanuvchi esa "Allow" bosishi mumkin edi. MCP asboblari uchun faqat asbob nomi chiqardi, unga nima berilayotgani yozilmasdi.

**Endi:**

- Buyruq to'liq, qatorlari bilan ko'rinadi (20 000 belgigacha). Undan uzun bo'lsa, qancha belgi ko'rsatilmagani yoziladi.
- MCP va noma'lum asboblar o'ziga berilgan hamma narsani ko'rsatadi.
- Uzun matn o'z ichida aylanadi, "Allow" va "Deny" joyida qoladi.

Tekshirildi: `runtime-next.test.ts` (yangi test: uzun buyruq oxiri, MCP matni, 30 000 belgi), shared shartnoma testi. Haqiqiy Claude bilan sinalmadi. Rasmlar: `ruxsat-toliq-matn-shots/`.
