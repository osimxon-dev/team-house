# 08. Ovozli kiritish ishlamayapti (sababi topildi)

Foydalanuvchi 2026-12-16 da aytdi: voice chat ishlamayapti. Sababi hali tekshirilmagan, qaysi ko‘rinishda ishlamasligi ham yozib olinmagan.

## Boshlashdan oldin aniqlash

- Qaysi tizim va versiya (AppImage, Windows, macOS; Windows’da ovoz hali yo‘q).
- Nima bo‘ladi: tugma ko‘rinmaydi, mikrofon ruxsati so‘ralmaydi, model yuklanmaydi, matn chiqmaydi yoki noto‘g‘ri chiqadi.
- Qaysi til tanlangan.
- Xato jurnalidagi yozuv (menyu → Tekshiruv).

## Kod

`apps/desktop/src/main/voice/`, `apps/desktop/src/renderer/chat/`. Oldingi o‘lchovlar: [voice-input.md](../../reports/voice-input.md).

## Natija (2026-12-17)

Sabab: relizdagi AppImage’da `libvosk.so` yo‘q edi. Tuzatish va tekshiruv: [voice-appimage.md](../../reports/voice-appimage.md). Tuzatishdan keyin ham ishlamasa, yuqoridagi savollar bilan qaytamiz.
