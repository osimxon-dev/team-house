# 07-8: worktree’ni haqiqiy `claude` bilan sinash

Sana: 2026-12-17. Claude Code 2.1.348, ishchi modeli Haiku, dev yig‘ilish (`out/`), alohida `TEAMHOUSE_USER_DATA`. Loyiha: vaqtinchalik git repo (bitta commit, `origin` yo‘q).

## Natija

| Qadam                                                        | Natija                                                                 |
| ------------------------------------------------------------ | ---------------------------------------------------------------------- |
| “Har ishchiga alohida worktree” yoqilgan holda ishchi ochish | worktree `…/worktrees/<id>/<repo>`, branch `teamhouse/<id>`            |
| Claude’ning birinchi ochilishi                               | “papkaga ishonasizmi” savoli chiqdi (bir marta, butun repo uchun)      |
| Vazifa: `hello.txt` yaratish va commit                       | 18 soniyada bajarildi, 2 ta ruxsat so‘raldi va ilovadan berildi        |
| Commit                                                       | `teamhouse/<id>` branch’ida, asosiy `main` va asosiy papka o‘zgarmagan |
| O‘zgarishlar paneli                                          | fayl worktree yo‘li bilan ko‘rinadi                                    |
| `change.prPreview` (`origin` yo‘q)                           | `not_github` bilan rad etdi, hech narsa push qilinmadi                 |

## Kuzatilgan

- Ishonch savoli faqat repo birinchi marta ochilganda chiqadi: “Yes” butun repo’ni (keyingi worktree’lar ham) ishonchli qiladi. Standart tanlov “No, exit”, uni bosilsa ishchi ishga tushmaydi.
- Ishchi birinchi navbatgacha “starting” holatida turadi, bu to‘g‘ri: vazifa shu holatda ham yetkaziladi.

## Sinalmadi

- Haqiqiy GitHub repo’ga push va PR ochish (vaqtinchalik GitHub repo kerak).
- Bir nechta ishchi va reja (bog‘liq vazifalar) worktree bilan.
