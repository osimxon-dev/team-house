# Ofisdagi ism va ish yozuvlari

- **Pufakcha ustida o'qilmasdi.** Pastki qatordagi ishchining pufakchasi tepadagi ishchining yozuviga (masalan `src/App.tsx`) chiqib qolganda, och yozuv och pufakchada yo'qolardi. Endi har harfning qora hoshiyasi bor: pufakcha, odam yoki mebel ustida ham o'qiladi. Eski bir tomonlama soya olib tashlandi.
- **Pastda kesilardi.** Ofis kattaligi tanlanganda qatorlar devordan 2 piksel pastda boshlanishi hisobga olinmasdi. Shu sabab ba'zi oyna balandliklarida (masalan 375x722 ofisda) oxirgi qator yozuvi oyna chetida kesilardi.

Oldin (yuqorida) va keyin (pastda), 1920x974 oynadan kattalashtirilgan:

![Oldin va keyin](ofis-yozuvlari-shots/oldin-keyin.png)

| 1920x974                                   | 375                                  |
| ------------------------------------------ | ------------------------------------ |
| ![1920](ofis-yozuvlari-shots/1920x974.png) | ![375](ofis-yozuvlari-shots/375.png) |

Yangi test 375–2560 x 400–1400 orasidagi 3300 ga yaqin o'lchamda har bir stol oynaga sig'ishini tekshiradi; tuzatishsiz u yiqiladi (375x722). Ikkinchi test har yozuvning hoshiyasi borligini tekshiradi.

Tekshirildi: format, lint, turlar, knip, `packages/world` testlari (139 o'tdi), desktop testlari (899 o'tdi, 2 tasi o'tkazib yuborildi).
