# Sayt: yangi bosh sahifa

Foydalanuvchi chizmasi bo‘yicha:

- Katta **TEAMHOUSE** yozuvi (piksel harflar, kod bilan chizilgan) devorda, uning oldida to‘rt personaj. Ular ko‘z yumib-ochadi, birinchisi qo‘l silkiydi.
- Pastda chapda kirgan odamning tizimiga mos yuklash tugmasi (Windows, Linux, macOS), yonida `•••`: boshqa tizimlar va barcha relizlar. Telefonda Windows birinchi turadi.
- Pastda o‘ngda ilova haqida qisqa matn. Uch tilda.
- Quyiroqda: ilovaning yangi rasmi (namuna rejimi), nima kerakligi va terminal buyrug‘i.

Ranglar: devor ofis devoridan (ko‘k-yashil), pol jigarrang, tugma amber. Personajlar kiyimi ilovadagi AI vositalar rangida.

Personajlar o‘zimizniki: `docs/design/site-characters.py` chizadi, tashqi rasm ishlatilmadi. To‘rttasi birga 13 KB.

## Tekshirish

- 1440, 1280, 768, 375 px: gorizontal surilish yo‘q, konsolda xato yo‘q, uchala havola haqiqiy relizga (`latest.json`) olib boradi.
- Tizimni aniqlash: Windows, macOS, Linux, Android, iPhone user agent’lari bilan.
- Uch tilda hamma matn bor. Harakatni kamaytirish yoqilgan bo‘lsa, personajlar qimirlamaydi.
- `lint`, `format:check`, `knip` — exit `0`. Skrinshotlar: `sayt-shots/`.

Safari va Firefox’da sinalmadi.
