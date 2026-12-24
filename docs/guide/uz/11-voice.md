# 11. Ovozli kiritish

Ovozli kiritish hozircha faqat Linux'da ishlaydi. Xabar yozish maydoni yonida mikrofon tugmasi bor. **Bosib turing, gapiring, qo'yib yuboring**: aytganingiz matn bo'lib xabar maydoniga tushadi. Uni o'qib, tahrir qilasiz va odatdagidek yuborasiz.

## Maxfiylik

- **Ovozingiz kompyuterdan chiqmaydi.** U faqat tugmani bosib turganingizda xotiraga yoziladi, kompyuteringizdagi dastur matnga aylantiradi va tashlab yuboriladi. Diskka saqlanmaydi, hech qayerga yuborilmaydi.
- **Matn** boshqa gap: uni yuborsangiz, o'zingiz yozgan matn kabi ishchilar dasturiga ketadi ([README](../../../README.md#privacy) dagi Privacy bo'limiga qarang).
- Mikrofon faqat tugma bosilganda ochiq. Jurnalda aytganingiz yozilmaydi, faqat uzunligi.

## Birinchi marta: til modeli

Biror tilda tugmani birinchi marta bossangiz, TeamHouse shu til modelini yuklashni so'raydi (uz 51 MB, ru 46 MB, en 41 MB; diskda 71-107 MB). U `alphacephei.com` dan olinadi (Vosk small, Apache-2.0), qat'iy nazorat yig'indisi bilan tekshiriladi va ilova ma'lumotlari papkasida saqlanadi. **Bir marta** yuklanadi. Siz rozi bo'lmaguncha hech narsa yuklanmaydi. Yuklash paytida bekor qilish mumkin.

## Qanday ishlatiladi

| Siz                                             | Natija                                                                              |
| ----------------------------------------------- | ----------------------------------------------------------------------------------- |
| Tugmani bosib turing (yoki fokusda Space/Enter) | Daraja chizig'i va taymer eshitilayotganingizni ko'rsatadi                          |
| Qo'yib yuboring                                 | "Turning speech into text…", so'ng matn kursor joyiga tushadi                       |
| **Esc** yoki boshqa oynaga o'tish               | Yozuv tashlab yuboriladi                                                            |
| Juda qisqa bosish (0,4 soniyadan kam)           | Hech narsa aniqlanmaydi                                                             |
| 60 soniyadan uzoq                               | 60 soniyada o'zi to'xtaydi va aytilganini aniqlaydi (10 soniya oldin ogohlantiradi) |

Matn **qanday aniqlangan bo'lsa shunday** tushadi: kichik harflar, tinish belgisiz. Yuborishdan oldin tekshiring. Bitta kishi bitta jumla o'qigan o'lchovda aniqlik: o'zbekcha ~9%, inglizcha ~12%, ruscha ~15% so'z xato (shuning uchun rus tili **beta**). Ismlar va kod so'zlari ko'pincha xato chiqadi.

## Til

Tugma yonidagi `UZ / RU β / EN` tanlagichi ovoz tilini belgilaydi. Rus tilida **β (beta)** belgisi bor: xato ko'proq bo'ladi.

## Avtomatik yuborish

Standart holatda hech narsa o'zi yuborilmaydi. **⋯ → Settings** da **Voice: send the text automatically** ni yoqish mumkin. U faqat oddiy chat xabarlariga ishlaydi, "Make a plan" xabarlariga **hech qachon**, va matn sig'maganidan qirqilgan bo'lsa ham ishlamaydi.

## Ishlamasa

- _"The speech engine is not in this build"_: bu yig'ilishda nutq kutubxonasi yo'q (ishlab chiqish yig'ilishi yoki Linux x86_64 dan boshqa platforma).
- _"Microphone access was refused"_ yoki _"No microphone found"_: tizimning tovush sozlamalarini tekshiring.
- _"The model could not be downloaded"_: internetni tekshirib, tugmani qayta bosing.
- Tafsilotlar: **⋯ → System check → Open log** (faqat qisqa kodlar, gaplaringiz emas).
