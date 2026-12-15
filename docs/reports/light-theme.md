# Yorug' temani ko'rib chiqish

Sana: 2026-12-15. Branch: `fix/light-theme`.

## Topilmalar

1. **Yorug' temani ilovada yoqib bo'lmaydi.** Tokenlarda `:root[data-theme="light"]` bor, lekin `index.html` da `data-theme="dark"` qotirilgan va hech joy uni o'zgartirmaydi. Shuning uchun tekshiruv temani majburan yoqib (`data-theme="light"`) o'tkazildi. Tema almashtirgich qo'shilmadi: bu alohida qaror.
2. **Chrome (sarlavha, tablar, chat ro'yxati, Reja kartasi, dialoglar, menyu, tizim tekshiruvi, ruxsatlar, o'zgarishlar, vaqt chizig'i)** yorug' temada toza ko'rinadi: matn o'qiladi, amber tugmalar oq matn bilan, chegaralar ko'rinadi. 1440 va 375px.
3. **Ofis kartasi** (piksel xona) yorug' temada ham qorong'i: u o'zining rangli palitrasida, tema tokenlariga bog'liq emas. Bu xato emas, dizayn.
4. **Nuqson (tuzatildi): terminal ranglari.** `terminal/theme.ts` dagi qattiq yozilgan och ANSI ranglari (yashil `#8fd694`, ko'k `#8fb4ff`, ...) qora fon uchun tanlangan; yorug' temada ular oq fonda deyarli ko'rinmasdi. Endi fon yorug' bo'lsa to'q ranglar ishlatiladi, `brightBlack` ham.
5. Dialog orqasidagi qoraytirish (`--scrim`, 0.72) yorug' temada ham qora: o'qishga xalaqit bermaydi, o'zgartirilmadi.

## Tekshiruv

| Nima                             | Natija                                                                                               |
| -------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `pnpm typecheck`, `lint`, `knip` | 0                                                                                                    |
| testlar                          | desktop 795 (+2 o'tkazib yuborildi; 3 ta yangi), CLI 58, worker 125, world 116, shared 105, tokens 5 |
| Yangi `terminal-theme.test.ts`   | ikkala temada har bir ANSI rang (qora va tanlov fonidan tashqari) fonga nisbatan kamida 4.5:1        |

Skrinshotlar: `light-theme/1440-office.png`, `1440-chat.png`, `1440-dialogs-and-panels.png` (6 ko'rinish), `375-chat.png`, `375-office.png`.

## Sinalmagan

- Terminalning yangi ranglari haqiqiy ekranda: terminal yorlig'i demo rejimda bo'sh, ranglar faqat kontrast hisobi bilan tekshirildi.
- Claude'ning o'z 256 va 24-bit ranglari (ular jadvaldan o'tmaydi) yorug' fonda.
