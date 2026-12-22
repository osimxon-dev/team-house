# Reja: Edit office va UI/UX tozalash (2026-12-22)

Butun ilova 1440x900 va 375x812 da ko'rib chiqildi (demo rejim: ofis, chat, terminal, menyudagi hamma oyna). Topilganlari alohida PR qilindi.

## Birlashtirish tartibi

| #   | PR                                        | Nima                                                                    | Shart          |
| --- | ----------------------------------------- | ----------------------------------------------------------------------- | -------------- |
| 1   | #200 Edit office: stollarni surish        | Ofisning o'zi tahrirlanadi, stol stuli bilan suriladi, ishchi almashadi |                |
| 2   | #201 So'zlar o'rniga rasmlar              | Tanlovlar ofisning kichik rasmlari                                      | #200 dan so'ng |
| 3   | #202 Bo'sh stolni olib qo'yish            | Joy ochiladi, kerak bo'lsa stol qaytadi                                 | #201 dan so'ng |
| 4   | #203 Jihozlarni surish                    | Kofe apparati, xolodilnik, oshxona stoli, divan, TV, radio, gul, javon  | #202 dan so'ng |
| 5   | #204 "Waiting for permission" keng oynada | Eski qoida tugmani yashirardi                                           |                |
| 6   | #205 Add worker tugmalari                 | Tugma va xato doim ko'rinadi                                            |                |
| 7   | #206 Kichik oynada chat                   | Xabar yozish joyi ekrandan chiqib ketardi                               |                |
| 8   | #207 Stop worker tasdig'i                 | Bir bosishda to'xtamaydi                                                |                |
| 9   | #208 Menyu nomlari va maxfiylik matni     | Nomlar bir xil, matn har bir AI uchun to'g'ri                           |                |
| 10  | #209 Bitta vaqt formati                   | Hamma joyda 24 soatlik                                                  |                |
| 11  | #210 Terminal o'z joyiga sig'adi          | Ustunlar soni to'g'ri                                                   |                |
| 12  | #211 Tasodifiy yiqiladigan test           | So'rovning o'zi kutiladi                                                |                |
| 13  | #212 To'rtta mayda ko'rinish              | Settings, Changes, System check, Usage                                  |                |
| 14  | #213 Terminal: ishchilar qatori           | Bir bosishda boshqa ishchiga o'tish                                     | #210 dan so'ng |
| 15  | #214 Menyu rasmlari                       | Piksel rasmlar va strelkalar                                            |                |

Bu fayl va `CHANGELOG.md` alohida PR'da, eng oxirida birlashtiriladi.

## Keyinga qoldirildi

- Telefon kengligida sarlavha uch qator joy oladi. Ishlaydi, lekin ofisga joy kamroq qoladi.
- Ofis rangi, devor va pol naqshini tanlash.
- Demo rejimdagi "site" mehmoni: ilovaning o'zida bunday mehmonlar endi chiqmaydi.

## Birga tekshirildi

15 ta branch vaqtinchalik branch'da shu tartibda qo'shildi: world 138, desktop 854 test (2 tasi o'tkazib yuborilgan), typecheck, lint, format, knip va e2e 33/33 o'tdi. Haqiqiy Claude, Codex yoki Gemini bilan sinalmadi (limit sarflanmasin deb).
