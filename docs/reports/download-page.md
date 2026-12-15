# Yuklab olish sahifasi (GitHub Pages)

Sana: 2026-12-14. Branch: `feat/download-page`.

## Nima qilindi

- `site/`: bitta sahifa (HTML, CSS, JS; build qadami yo'q), uch tilda, ilovaning qora-amber ranglarida. Rasm: demo rejimdagi ofisning haqiqiy skrinshoti.
- Tugmalar eng oxirgi **e'lon qilingan** release fayllariga bog'lanadi (GitHub API). Release yo'q yoki fayl yo'q bo'lsa, tugma o'chiq turadi va sababi yoziladi. Qoralama release ko'rinmaydi.
- `.github/workflows/pages.yml`: `main` dagi `site/` o'zgarsa, GitHub Pages'ga chiqaradi.
- `eslint.config.mjs`, `knip.json`: `site/` uchun brauzer sozlamasi.

## Tekshiruv

| Nima                                              | Natija                                   |
| ------------------------------------------------- | ---------------------------------------- |
| `pnpm lint`, `pnpm knip`                          | 0                                        |
| 1440x900 va 375x812                               | ko'ndalang scroll yo'q                   |
| Release yo'q (haqiqiy GitHub API)                 | tugmalar o'chiq, izoh chiqadi            |
| Release bor (API javobi soxtalashtirilgan), uz/ru | ikkala tugma to'g'ri faylga, konsol toza |

Skrinshotlar: `download-page/1440.png`, `download-page/375.png`, `download-page/1440-released-ru.png`.

## Ishga tushishi uchun (loyiha egasi)

1. GitHub: Settings → Pages → Source: **GitHub Actions**.
2. PR'ni birlashtirish. Sahifa: `https://osimxon-dev.github.io/team-house/`.
3. Release e'lon qilish (`v0.1.0`). Windows tugmasi ishlashi uchun avval PR #97 birlashgan bo'lishi kerak.

## Sinalmagan

- Haqiqiy Pages'ga chiqarish va haqiqiy release bilan yuklab olish.
