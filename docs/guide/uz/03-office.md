# 03. Ofis

**Office** bo'limida har ishchi o'z stolida ko'rinadi: ismi va hozir nima qilayotgani (fayl yoki buyruq) bilan.

- **Ishchini bossangiz**, kichik karta chiqadi: holati, **Terminal** va **Chat** tugmalari.
- Tepadagi **"N waiting for permission"** ruxsat so'rovlarini ochadi ([05](05-permissions.md)).
- **Devordagi doskada** rejadagi har vazifa uchun bitta qog'oz bor. Rangi vazifaning holatini bildiradi.
- Stol yonidagi kichik odamchalar shu ishchining yordamchilari (sub-agentlari).
- Dam olayotgan ishchi oshxona yoki dam olish xonasiga boradi, ish chiqsa qaytadi.
- Derazadagi yorug'lik soatingizga qarab o'zgaradi. Kofe mashinasi, televizor, radio va mushuk bosishga javob beradi.

Shu ro'yxat matn ko'rinishida (klaviatura yoki ekran o'quvchi uchun) **Chat** bo'limida bor.

## Holatlar nimani bildiradi

| Holat                                        | Ma'nosi                                                      |
| -------------------------------------------- | ------------------------------------------------------------ |
| **starting** (boshlanmoqda)                  | Sessiya ochilmoqda, yoki Claude avval biror narsa so'rayapti |
| **thinking** (o'ylayapti)                    | Keyingi qadamni o'ylayapti                                   |
| **typing** (yozyapti)                        | Fayl yozyapti yoki o'zgartiryapti                            |
| **reading** (o'qiyapti)                      | Fayl o'qiyapti yoki qidiryapti                               |
| **running a command** (buyruq bajaryapti)    | Terminal buyrug'i ishlayapti                                 |
| **waiting for permission** (ruxsat kutyapti) | Siz ruxsat berishingiz yoki rad etishingiz kerak             |
| **has a question** (savoli bor)              | Terminalida javob berishingiz kerak                          |
| **resting** (dam olyapti)                    | Navbatdagi ishi tugagan                                      |
| **error** (xato)                             | Claude xizmati xato qaytardi. Nima qilishni chat aytadi      |
| **left** (ketgan)                            | Sessiya tugagan                                              |

Buni faqat Claude ishchilari xabar qiladi. Codex, Gemini yoki Antigravity ishchisi ishlab turganda ham "resting" bo'lib ko'rinadi.

## Ofisni o'zgartirish

**Edit office** (chap pastda) xonani o'z joyida o'zgartiradi:

- Stolni suring, yoki tanlab klaviatura o'qlari bilan yuriting. Boshqa stol ustiga qo'ysangiz, ikki ishchi joy almashadi.
- Bo'sh stolni **×** bilan yig'ishtiring; **Add desk** uni qaytaradi.
- Kofe mashinasi, muzlatkich, stol, divan, televizor, radio, gul va kitob javoni ham shunday suriladi.
- Pastdagi rasmlar stollar qatorini, xonalar kattaligini va kofe mashinasi joyini o'zgartiradi.
- **Save** saqlaydi, **Cancel** yoki `Escape` hammasini avvalgi holiga qaytaradi, **Reset** eng birinchi ko'rinishga qaytaradi.
