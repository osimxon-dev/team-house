# Sayt: rasm o‘rniga o‘ynasa bo‘ladigan kichik ofis

Ikkinchi sahifadagi ilova rasmi olib tashlandi. O‘rnida interaktiv ofis (`site/office.js`, `site/office.css`, kutubxonasiz):

- **Ishchi chaqirish:** Claude Code, Codex, Gemini, Antigravity tugmalari. Ishchi stol ortidan chiqadi, yana bosilsa ketadi. Tepadagi chiziq ilovadagidek ishlayotgan vositalar rangini oladi.
- **Vazifa berish:** bo‘sh ishchi oladi, ishlash chizig‘i yuradi, tugagach taxtaga o‘z rangida qog‘oz yopishtiradi.
- **Ruxsat:** Claude ish o‘rtasida “npm test ishlatsam maylimi?” deb so‘raydi. Ha — davom etadi, Yo‘q — to‘xtaydi. Ilovada ham ruxsat so‘rovini faqat Claude beradi.
- Hamma band yoki hech kim yo‘q bo‘lsa, nima qilish aytiladi. Uch tilda.

Bu o‘yin, haqiqiy AI ishlamaydi: sarlavhasi “Sinab ko‘ring”.

Yangi rasmlar (stol, beshinchi personaj) `docs/design/site-characters.py` da chizilgan.

## Tekshirish

Haqiqiy bosishlar bilan 1280 va 375 px da: to‘rtta ishchi, to‘rtta vazifa, hamma band, Ha, Yo‘q, ishchini ketkazish, tilni almashtirish; klaviatura bilan; “harakatni kamaytirish” bilan. Konsolda xato yo‘q, gorizontal surilish yo‘q. `lint`, `format:check`, `knip` — exit `0`. Skrinshotlar: `sayt-ofis-shots/`.

Safari, Firefox va haqiqiy telefonda sinalmadi.
