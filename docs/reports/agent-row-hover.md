# Chap chetdagi chiziqlarni olib tashlash: hover, Reja, tushuntirish

Sana: 2026-12-12. Branch: `style/agent-row-hover`. Asosi: `origin/main` @ 2fb79b5.

## Nima qilindi

Chat ro'yxatida ishchi qatoriga sichqoncha olib borilganda chap chetda 3px kulrang chiziq paydo bo'lardi, tanlangan qatorda esa u amber rangda edi.
Bu "AI qilgan" dizaynning tipik belgisi. Chiziq olib tashlandi:

- **Hover:** faqat fon bir pog'ona ochiladi (`--color-surface-2`). Chegara va chiziq yo'q.
- **Tanlangan qator:** yumshoq amber fon (`--color-accent-soft`) qoladi. Ustiga sichqoncha borganda ham shu fon saqlanadi, shuning uchun tanlangani yo'qolib qolmaydi.

O'zgargan fayl bitta: `apps/desktop/src/renderer/styles/polish.css` (4 qator qo'shildi, 6 qator o'chirildi).

## Tekshiruv

| Buyruq                                   | Natija                                               |
| ---------------------------------------- | ---------------------------------------------------- |
| `pnpm --filter @teamhouse/desktop test`  | 772 o'tdi, 2 o'tkazib yuborildi (`TEAMHOUSE_REAL=1`) |
| `pnpm --filter @teamhouse/desktop build` | 0                                                    |
| `pnpm lint`                              | 0                                                    |
| `prettier --check` (styles)              | toza                                                 |

## Skrinshotlar

Demo rejim, Chat yorlig'i. Nur'ning qatori tanlangan, Vali'ning qatori ustida sichqoncha turibdi.

- `agent-row-hover/1440-before-list.png`: avval, chap chetda chiziqlar bor.
- `agent-row-hover/1440-after-list.png`: keyin, faqat fon o'zgaradi.
- `agent-row-hover/1440-after.png`: butun oyna, 1440x900.
- `agent-row-hover/375-before.png`, `agent-row-hover/375-after.png`: 375px kenglik.

Oldingi holat shu build ustiga eski CSS qoidasini qo'shib olindi.

## Qo'shimcha: yana ikki chiziq

Foydalanuvchining so'rovi bilan qolgan ikkita amber chap chiziq ham olib tashlandi. Ularning o'rniga yumaloq burchakli `--color-surface-2` fon qo'yildi:

- Chat yorlig'idagi Reja kartasi (`styles/chat.css`, `.plan-card`).
- Tizim tekshiruvidagi hook tushuntirishi (`styles/panels.css`, `.explain`).

Endi `styles/` papkasida `border-left: ... var(--color-accent)` qoidasi qolmadi.

Skrinshotlar:

- `1440-plan-before.png`, `1440-plan-after.png`
- `375-plan-after.png`
- `1440-explain-before.png`, `1440-explain-after.png` (`?panel=doctor&explain`)
