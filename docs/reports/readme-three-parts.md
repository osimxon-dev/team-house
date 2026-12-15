# README: uch bo'lim

Sana: 2026-12-15. Branch: `docs/readme-three-parts`.

## Talab

README aynan shu tuzilishda bo'lsin: **Nima bu**, **Qanday yuklanadi**, **Qanday ishlatiladi**.

## Nima qilindi

`README.md` (216 qator) qayta yozildi (132 qator). Faqat uchta asosiy bo'lim (`##`):

1. **Nima bu**: bir xatboshida mohiyat, ofis rasmi, ikki qism (ilova va `teamhouse` buyrug'i), holat, **Maxfiylik** (kichik bo'lim).
2. **Qanday yuklanadi**: talablar; ilova (Linux va Windows, tekshirish yig'indisi bilan); `teamhouse` buyrug'i (npm va tayyor fayl).
3. **Qanday ishlatiladi**: birinchi marta; terminalda (barcha buyruqlar); ilovada; ehtiyot bo'ling; muammo bo'lsa.

Pastda bitta qator havolalar: litsenziya, hujjatlar, ishlab chiqish, hissa qo'shish, xavfsizlik, hamjamiyat.

## Qayerga ko'chdi va nima o'zgardi

- **Maxfiylik** README'da qoldi (kichik bo'lim sifatida), chunki unga `docs/install.md` (`README.md#maxfiylik`) va kod izohlari havola qiladi; ilovadagi "Ma'lumot" matni ham shu nuqtalarga asoslanadi. Matni boshqa vositalar (Codex, Gemini, Antigravity) uchun ham to'g'ri bo'lishi uchun umumlashtirildi.
- **Xavfsizlik** bandlari "Ehtiyot bo'ling" ga qo'shildi; **Muammolar** jadvali "Qanday ishlatiladi" ichida.
- **Ishlab chiqish** buyruqlari olib tashlandi: ular `docs/development/setup.md` da bor, README'dan unga havola.
- macOS Gatekeeper ko'rsatmasi olib tashlandi: macOS uchun ilova hali yo'q, faqat CLI.
- Eskirgan jumlalar tuzatildi: "faqat Claude ishchisi", "faqat Linux", "buyruq ilova ishlab turganda ishlaydi". Yangi buyruqlar (`teamhouse`, `claude|agy|codex|gemini`, `office`, `attach`, `chat`, `--provider`) va Windows qo'shildi.

## Tekshiruv

| Nima                                      | Natija                       |
| ----------------------------------------- | ---------------------------- |
| `prettier --check README.md`              | toza                         |
| README ichidagi barcha mahalliy havolalar | mavjud fayllarga olib boradi |
| bo'limlar                                 | aynan uchta `##`             |

## Nima qilinmadi

- README faqat o'zbek tilida (avvalgidek).
- `teamhouse office`, `teamhouse <vosita>` va boshlang'ich oyna hali e'lon qilingan relizda yo'q (npm'da `0.3.0`, ular keyingi versiyada). README'da shu haqda bitta jumla bor; reliz chiqqach uni olib tashlash kerak.
- Ilova oyna skrinshoti bitta (ofis); boshqa ko'rinishlar qo'shilmadi.
