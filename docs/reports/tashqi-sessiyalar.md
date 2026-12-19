# Tashqi sessiyalar ko'rsatilmaydi

## Nima qilindi

TeamHouse'dan tashqarida ochilgan `claude` sessiyalari endi ofisda va ro'yxatda ko'rinmaydi: main jarayoni ularni kuzatmaydi (`apps/desktop/src/main/index.ts`). Sessiyalarning o'ziga tegilmaydi.

## Nima qilinmadi

Kuzatuv va "mehmon" ko'rinishi kodi (`main/external`, `renderer/agents/guests.ts`, `panels/guest.ts`) o'chirilmadi, endi ishlatilmaydi. Skrinshot yo'q: ko'rinishdan faqat element olib tashlandi.

## Tekshiruv

- typecheck, lint, format:check, knip, build: 0. desktop test: 833 o'tdi, 2 skip. e2e: 18 o'tdi.
