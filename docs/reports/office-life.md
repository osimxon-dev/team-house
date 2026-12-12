# Ofisga hayot: oshxonadan qahva

Sana: 2026-12-12. Branch: `feat/office-life`. Asosi: `origin/main` @ 2fb79b5.

## Nima qilindi

Bo'sh turgan (`idle`) ishchi tanaffusda oshxonaga borgan bo'lsa, yangi vazifa kelganda stolga **qog'oz stakan bilan qaytadi**.
Stakanni stolga qo'yadi va u yerda 90 soniya bug'i chiqib turadi. Ilgari ishchi tanaffusdan quruq qaytardi.

Qoidalar ham o'zgarmadi: ishchi qayerda turishini faqat haqiqiy holat (`AgentStatus`) belgilaydi, hech narsa o'ylab topilmaydi.

- Stakan faqat oshxonaga **yetib borgan** ishchida bo'ladi. Yo'lda chaqirilgan yoki dam olish xonasiga borgan ishchi quruq qaytadi.
- Ishchi keyingi tanaffusga chiqqanda eski stakan stoldan olinadi.
- Reduced motion yoqilgan bo'lsa ham stakan chiziladi, faqat bug'i qimirlamaydi.
- Stakan code-drawn ishchilarda ham, art-pack sprite'larida ham ko'rinadi. Stoldagi stakan ikkalasida bir xil.

Fayllar:

- `packages/world/src/breaks.ts`: `MUG_MS`, `carrying(id)` va `hasMug(id, now)`.
- `packages/world/src/people.ts`: `drawCup` va `drawHeldCup`.
- `packages/world/src/draw.ts`: stakan stolda va qaytayotgan ishchining qo'lida chiziladi.
- `packages/world/test/breaks.test.ts`: 3 ta yangi test.

## Tekshiruv

| Buyruq                            | Natija                                                                                                        |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `pnpm typecheck`                  | 0 xato                                                                                                        |
| `pnpm test`                       | desktop 772 o'tdi + 2 o'tkazib yuborildi, world 116 (113 + 3 yangi), worker 125, shared 105, cli 44, tokens 5 |
| `pnpm lint`, `pnpm knip`          | 0                                                                                                             |
| `pnpm build`                      | 0                                                                                                             |
| `prettier --check packages/world` | toza                                                                                                          |

Avval yangi testlar yozildi va ular yiqildi (3 ta). Kod yozilgandan keyin o'tdi.

## Skrinshotlar

Demo rejimda hech kim oshxonaga borib qaytmaydi: Dilya hech qachon chaqirilmaydi, Ali esa yo'lning yarmida qaytadi.
Shuning uchun skrinshotlar `OfficeRenderer` ni aniq vaqt bilan chizadigan kichik harness bilan olindi.

- `office-life/1440-walk.png`: Ali oshxonadan stakan bilan qaytmoqda (1440x900).
- `office-life/1440-desk.png`: stakan stolda.
- `office-life/zoom-walk.png`, `office-life/zoom-desk.png`: o'sha joylar 3 marta kattalashtirilgan.
- `office-life/375-walk.png`: 375px kenglik.

## Nima qilinmadi

- Ikki ishchining bir-biri bilan gaplashishi qo'shilmadi: bir xonada ikki kishi bo'lsa navbatma-navbat "gapirish" pufakchasi allaqachon bor.
- Haqiqiy ilova (AppImage) ichida va haqiqiy `claude` bilan sinalmadi: limit sarflamaslik uchun.
