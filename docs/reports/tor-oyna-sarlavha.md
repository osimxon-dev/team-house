# Tor oynadagi sarlavha

Ikki xato bor edi:

- 601–850 px oynada sarlavhadagi narsalar ustma-ust tushardi: "Saving" tugmasi limit ko'rsatkichi ostida qolib, bosilmasdi; "Add worker" va "Stop worker" ikki qatorga bo'linardi.
- Telefon kengligida sarlavha uch qator (153 px) joy olardi, ishchi tanlanganda ham, tanlanmaganda ham.

Endi:

- 900 px gacha: birinchi qatorda nom va limit, ikkinchisida tugmalar (109 px). Ishchi tanlansa ham qatorlar soni o'zgarmaydi.
- 600 px gacha nom o'rnida faqat logotip (ekran o'quvchi nomni baribir o'qiydi), limit ko'rsatkichlari qolgan joyni teng bo'lishadi.
- 900 px dan keng oynada hammasi bir qatorda, avvalgidek (61 px). Sig'may qolsa, tugmalar so'zlari bilan keyingi qatorga o'tadi, ezilmaydi.
- 601–900 px da limit izohi (ko'rinmay turganda ham) sahifani yon tomonga kengaytirardi; tuzatildi.

| Kenglik | Rasm                                      |
| ------- | ----------------------------------------- |
| 1440    | ![1440](tor-oyna-sarlavha-shots/1440.png) |
| 901     | ![901](tor-oyna-sarlavha-shots/901.png)   |
| 601     | ![601](tor-oyna-sarlavha-shots/601.png)   |
| 375     | ![375](tor-oyna-sarlavha-shots/375.png)   |

O'lchandi (yig'ilgan demo, limit "very low", ishchi tanlangan): 375, 420, 481, 600, 601, 700, 900, 901, 1000 va 1440 px da sahifa yon tomonga siljimaydi. "Stop Ali? Press again" yozuvi chiqqanda ham.

Tekshirildi: format, turlar, desktop testlari (897 o'tdi, 2 tasi o'tkazib yuborildi). e2e CI'da.
