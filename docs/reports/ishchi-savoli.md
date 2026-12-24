# Ishchining savoli foydalanuvchiga yetib boradi

**Muammo.** Claude savol berganda (`AskUserQuestion`) yoki rejasini tasdiqlatmoqchi bo'lganda (`ExitPlanMode`, "plan" ruxsat rejimida doim) ruxsat hook'i ishlaydi. TeamHouse uni oddiy ruxsatdek 240 soniya ushlab turardi: savol terminalda ko'rinmasdi, "Allow" esa uni javobsiz yopardi. Claude hujjatida bu asboblarga "allow" yonida javobning o'zi kerakligi yozilgan.

**Endi:**

- Bunday so'rov ushlanmaydi, Claude savolni o'z terminalida darhol ko'rsatadi.
- Chatga "Ada asks: Which database? …" qatori va ish stoli bildirishnomasi chiqadi, holat "has a question" bo'ladi.
- Savol ochiq turganda terminalga chat turtkisi yozilmaydi. Yozilsa, u dialogda tasodifan javob tanlab yuborardi. Turtki savoldan keyin yetkaziladi.

Tekshirildi: `runtime-next.test.ts` (2 yangi test), shared holat jadvali, bildirishnoma testi. Haqiqiy Claude bilan sinalmadi, hook hujjatiga tayanilgan.
