# Menyu: limit tejash guruhi

## Nima qilindi

- Limit sozlamalari (tejash rejimi, 80% chegarasi, modellar) “Limit tejash” sarlavhasi ostiga yig‘ildi.
- Uzun katakcha matni qisqartirildi, tafsilot ostidagi izohga o‘tdi.
- Tejash rejimi yoqilganda 80% katakchasi belgilangan va o‘chirilgan holda ko‘rsatiladi (avval bo‘sh turar edi, garchi chegara ishlayotgan bo‘lsa ham).
- Model tanlovlari ilova uslubiga moslandi, menyu tor oynadan chiqmaydi (`styles/menu.css`).

## Tekshirish

`pnpm typecheck`, `test`, `build`, `lint`, `format:check`, `knip`: exit `0`, `apps/desktop`: 815 test o‘tdi.

Skrinshotlar: `menu-limit-shots/menu-1440.png` (rejim yoqilgan), `menu-limit-shots/menu-375.png` (o‘chiq).

## Topilgan, tuzatilmagan

- 375px da yashirin limit izohi (`.lim-tip`) sahifani 98px kengaytiradi. Bu o‘zgarishga aloqasi yo‘q.
