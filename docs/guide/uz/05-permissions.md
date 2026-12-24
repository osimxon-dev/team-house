# 05. Ruxsatlar

Claude ishchisi faylni o'zgartirish yoki buyruq bajarishdan oldin so'raydi. TeamHouse bu savolni ilovada ko'rsatadi, kerakli terminalni qidirib yurmaysiz.

## Javob berish

1. Ofisda va ishchilar ro'yxati ustida **"N waiting for permission"** chiqadi, tizim ham xabar beradi.
2. Uni bosing. **Permissions** oynasida hamma ishchining so'rovlari turadi, har birida butun buyruq yoki fayl ko'rinadi.
3. **Allow** (ruxsat) yoki **Deny** (rad) ni bosing.

Bir necha javobli savolga, yoki Claude ko'rsatmoqchi bo'lgan rejaga bu ikki tugma bilan javob berib bo'lmaydi. Bunda chat qaysi ishchi so'rayotganini aytadi: uning terminalida javob bering.

4 daqiqa ichida hech kim javob bermasa, TeamHouse kutishni to'xtatadi, chat buni aytadi, savol esa ishchining o'z terminalida ochiq qoladi.

Ishchiga o'z terminalingizdan ulangan bo'lsangiz (`teamhouse`, `teamhouse attach`), savollari ilovada emas, o'sha terminalda chiqadi.

Codex, Gemini va Antigravity doim o'z terminalida so'raydi.

## Qanchalik ko'p so'rasin

**⋯ → Settings → Permissions**, shundan keyin ishga tushgan yoki qayta ochilgan ishchilar uchun:

| Tanlov                           | Claude nima qiladi                                                   |
| -------------------------------- | -------------------------------------------------------------------- |
| **Ask every time**               | Har o'zgarish va buyruqdan oldin so'raydi (odatdagisi)               |
| **Accept file edits**            | Fayllarni so'ramay o'zgartiradi, buyruqlardan oldin baribir so'raydi |
| **Plan only (changes no files)** | O'qiydi va reja tuzadi, hech narsani o'zgartirmaydi                  |

TeamHouse ishchini hech qachon hamma savolni o'tkazib yuboradigan rejimda ishga tushirmaydi.
