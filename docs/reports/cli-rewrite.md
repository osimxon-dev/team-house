# Claude'ning boshlang'ich oynasi TeamHouse'niki bilan almashtirildi

Sana: 2026-12-15. Branch: `feat/cli-rewrite` (`feat/cli-banner` ustiga qo'yilgan).

## Nima qilindi

`teamhouse` ishchining terminalini ko'rsatayotganda Claude Code'ning boshlang'ich oynasidagi uch narsa ekranda almashtiriladi:

- qisqichbaqa → TeamHouse piksel uyi (9 katak, 3 qator),
- **"Claude Code"** → **"TeamHouse Code"** (versiya ustuni siljitiladi),
- Claude versiyasi → TeamHouse CLI versiyasi.

Model va tarif qatori ("Sonnet 5.5 with medium effort · Claude Pro") va papka qatori Claude'niki qoladi: ular haqiqiy ma'lumot. Rasm: `cli-rewrite/welcome-box.png`.

## Qanday ishlaydi, nimaga tayanadi

- Faqat ekranga chiqadigan oqim o'zgaradi (`rewrite.ts`); ishchi, uning kirishi va ruxsatlari tegmaydi.
- Faqat **aniq ko'rilgan shakllar** almashtiriladi (Claude Code 2.1.347, uch mascot qatori va sarlavha). Naqsh mos kelmasa (Claude yangilansa yoki rasmi o'zgarsa), hech narsa o'zgarmaydi va Claude'ning o'z oynasi ko'rinadi; hech narsa buzilmaydi.
- Oqim ixtiyoriy joyda uzilsa ham bir xil natija beradi: yarim kelgan chizma keyingi qismini kutadi (≤ 25 ms), oddiy yozuv kechikmaydi. Test oqimni har bir belgida ikkiga bo'lib tekshiradi.
- O'chirish: `TEAMHOUSE_NO_BRAND=1`.
- Faqat Claude uchun. `agy` va `gemini` bu kompyuterda hisobga kirilmagan, ularning oddiy boshlang'ich oynasi ko'rinmadi (agy "not signed in" va ishonch savoli, gemini kirish tanlovi). Ularniki hozircha o'z holicha, TeamHouse banneri (#107) bilan.

## Bilib qo'ying

- Claude to'liq ekranli (alternativ ekran) rejimda ishlaydi, shuning uchun #107 dagi TeamHouse banneri Claude ishlayotganda ko'rinmaydi, chiqqanda ko'rinadi. Ichkaridagi oyna endi aynan shu almashtirish bilan bizniki.
- Ish uchun **haqiqiy `claude`, `agy`, `gemini` ni ishga tushirdim** (egasining ruxsati bilan, xabarsiz, bir necha soniya). Claude'ni ikki marta: birinchisi rangsiz chiqqan edi (mening pty muhitimda `COLORTERM` yo'q), rang kodlarini ko'rish uchun ikkinchi marta. Yozuvlar repoga qo'shilmadi.

## Tekshiruv

| Nima                                                             | Natija                                                                                                              |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `pnpm typecheck`, `lint`, `knip`                                 | 0                                                                                                                   |
| testlar                                                          | CLI 78, desktop 797 (+2 o'tkazib yuborildi), qolganlari o'tdi                                                       |
| Yozib olingan haqiqiy Claude chiqishi, har bir uzilish nuqtasida | bir xil natija                                                                                                      |
| `teamhouse` orqali (soxta `claude` yozuvni qaytaradi), pty       | "TeamHouse Code" va "v0.3.0" bor, "Claude Code" yo'q, model qatori joyida; `TEAMHOUSE_NO_BRAND=1` bilan Claude'niki |

## Sinalmagan

- Boshqa Claude versiyalari (oxirgi shakli 2.1.347 dan olingan), Windows va macOS terminallari.
- Claude'ning mascot animatsiyasi bo'lsa (boshqa kadrlar): ular almashtirilmay Claude'niki ko'rinishi mumkin.
