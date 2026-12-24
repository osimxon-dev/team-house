# Demo ofis: inglizcha va ilovadagidek

Demo (ilova Electron'siz brauzerda ochilganda; skrinshotlar ham shundan olinadi) ikki joyda haqiqiy ilovadan farq qilardi:

- Ilova faqat inglizcha, demo chati, rejasi va vazifalari esa o'zbekcha edi. Endi hammasi inglizcha.
- Ro'yxatda "In other terminals: site" va ofisda xira odam chiqardi. Ilova TeamHouse'dan tashqarida ochilgan sessiyalarni #166 dan beri ko'rsatmaydi, demo esa ko'rsatib turardi. Olib tashlandi.

| 1440                                        | 375                                       |
| ------------------------------------------- | ----------------------------------------- |
| ![1440](demo-inglizcha-shots/chat-1440.png) | ![375](demo-inglizcha-shots/chat-375.png) |

Tekshirildi: format, lint, turlar, knip, desktop testlari (897 o'tdi, 2 tasi o'tkazib yuborildi), yig'ilgan demo ikki o'lchamda.

Qilinmadi: "mehmon" ko'rinishining kodi (`main/external`, `renderer/agents/guests.ts` dagi qator, `renderer/panels/guest.ts`, `packages/world` dagi xira chizish) endi hech qayerda ishlatilmaydi. Fayllarni o'chirish egasining qarori.
