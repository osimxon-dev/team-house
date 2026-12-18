# Ofis: o‘zimizning personajlar

Foydalanuvchi saytdagi personajlar uslubini ilovada ham so‘radi.

- **Personajlar** (`packages/world/src/people.ts`): katta boshli, katta ko‘zli, qora konturli; 4 tomonga yuradi. Sakkiz xil ko‘rinish va ranglari o‘zgarmadi.
- **Ish joyi** (`desk.ts`): ishchi stol ortida o‘yinchiga qarab o‘tiradi, ekran yonida, stolda uycha belgisi. Holatlar (yozish, o‘ylash, ruxsat kutish, xato, dam) qo‘l va bosh harakati bilan.
- **Xona:** ko‘k-yashil devor, yog‘och pol, qorong‘ilik kamaytirildi.
- **Yordamchilar** (sub-agent) va chatdagi yuzlar ham shu uslubda.

Hammasi kod bilan chizilgan, tashqi rasm yo‘q. Ixtiyoriy tashqi sprite paketi kodi (`sprites.ts`) o‘z joyida: relizda u rasmlar yo‘q.

## Tekshirish

`typecheck`, `test`, `build`, `lint`, `format:check`, `knip`, `e2e` — exit `0`. Skrinshotlar namuna rejimida: `ofis-shots/` (kunduz, tun, 375 px).

Haqiqiy ishchilar bilan va yurish animatsiyasi jonli ko‘z bilan tekshirilmadi.
