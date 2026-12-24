# 08. Terminal

**Terminal** bo'limida tanlangan ishchining haqiqiy terminali turadi. Unda odatdagi terminaldagidek yozasiz, dasturning o'z buyruqlarini ishlatasiz va savollariga javob berasiz.

- Yuqoridagi qatorda ishchilar bor: birini bossangiz, uning terminali ochiladi.
- **Inspect worker** ishchining holati, vazifalari, o'zgartirgan fayllari va tokenlarini ko'rsatadi.
- **×** ofisga qaytaradi. Ishchi ishlayveradi.

Shu terminalni o'z terminal dasturingizda ham ochsa bo'ladi: `teamhouse attach <ishchi>` ([10](10-cli.md)).

## Claude boshlashdan oldin so'raydi

Yangi papkada Claude avval **"Do you trust this folder?"** (shu papkaga ishonasizmi) deb so'raydi; yangi kompyuterda mavzu va hisobni ham so'raydi. Javob bermaguningizcha ishchi "starting" holatida turadi. 8 soniyadan keyin TeamHouse buni terminal ustida aytadi.

1. Terminalni bosing.
2. **Boshida "No, exit" tanlangan bo'ladi**, shuning uchun darrov Enter bosmang: ishchi yopiladi. Avval `↓` ni bosib **"Yes, I trust this folder"** ga o'ting.
3. `Enter` ni bosing.

TeamHouse bu savolga hech qachon sizning o'rningizga javob bermaydi.

## Codex va Gemini jamoada

Bu dasturlar jamoa chatini o'qiy oladi va tasdiqlangan vazifalarni oladi, lekin faqat siz qarashni aytganingizda:

1. Faqat Gemini, bir marta: **Copy Gemini setup** ni bosing, nusxalangan matnni Gemini'ning `settings.json` fayliga (odatda `~/.gemini/settings.json`) bor yozuvlar yoniga qo'shing va ishchini qayta oching. TeamHouse bu faylni o'zi o'zgartirmaydi.
2. **Copy team prompt** ni bosing, ishchining terminaliga qo'yib yuboring.

Bunday ishchini yangi ish kutib qolsa, chat buni aytadi. Uning terminaliga siz uchun hech narsa yozilmaydi.
