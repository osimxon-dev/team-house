# Chat: `@` dan keyin ishchilar ro'yxati

Bitta ishchiga yozish uchun uning ismini xatosiz terish kerak edi (`@Agent 1 …`). Ism noto'g'ri bo'lsa, xabar ketmasdi va xato chiqardi.

Endi xabar `@` bilan boshlansa, yozish joyi ustida ishchilar ro'yxati chiqadi: rasmi, ismi va hozir nima qilayotgani. Yozgan sari ro'yxat qisqaradi.

- ↑ va ↓ tanlaydi, **Enter**, **Tab** yoki bosish ismni qo'yadi, **Escape** ro'yxatni yopadi. Kursor yozish joyidan chiqmaydi.
- Faqat chat xabari yetib boradigan ishchilar chiqadi: ishlab turgan Claude ishchilari, va jamoa asboblari ulangan Codex va Gemini.
- "Make a plan" rejimida chiqmaydi: reja doim koordinatorga boradi.
- Ekran o'quvchi dasturlar uchun `listbox` va `aria-activedescendant` qo'yildi.

| 1440                                 | 375                                |
| ------------------------------------ | ---------------------------------- |
| ![1440](chat-mention-shots/1440.png) | ![375](chat-mention-shots/375.png) |

Tekshirildi: format, lint, turlar, knip, desktop testlari (894 o'tdi, 2 tasi o'tkazib yuborildi), yig'ilgan ilovada ikki o'lchamda qo'lda. e2e `chat-mention.spec.ts` (yangilandi) CI'da yuradi. Haqiqiy Claude sessiyasi bilan sinalmadi.
