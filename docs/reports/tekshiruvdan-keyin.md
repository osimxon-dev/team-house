# 1.1.0 dan keyingi o'zgarishlarni qayta ko'rib chiqish

#217–#248 dagi kod o'zgarishlari bir boshdan qayta o'qildi. Topilganlar:

- **Ctrl+Q so'ramasdan yopardi.** Ishchilar ishlab turganda oynani yopish so'raydi (#224), lekin Electron'ning tayyor menyusidagi Quit (Ctrl+Q, macOS'da Cmd+Q) so'ramay hammasini to'xtatardi. Endi menyu o'zimizniki, Quit ham so'raydi. Tizim yopilishi va `teamhouse` ning `/quit` buyrug'i avvalgidek so'ramaydi.
- **Limit xabari noto'g'ri edi.** "Limit yangilanishini kuting" deb yozilgan, lekin yangilangandan keyin ham chat xabari ishchiga yetib bormasdi: u terminalida savol ko'rsatib turgan bo'lishi mumkin, ustiga yozib bo'lmaydi. Endi chat "yangilangach, ishchining terminalida davom eting" deydi.
- **Bildirishnoma ochiq oyna ortida qolardi.** Ruxsatlar yoki boshqa oyna ochiq turganda bildirishnoma bosilsa, kerakli bo'lim uning ostida ochilardi. Endi avval oyna yopiladi.
- **"Worker finished" noto'g'ri paytda.** Rejaning oxirgi vazifasini tugatgan ishchi uchun "reja tugadi" bilan birga yana bitta xabar chiqardi; javobsiz qolgan taklif esa hamma ishchining xabarini to'xtatib qo'yardi. Ikkalasi tuzatildi.
- Chatdagi `@` ro'yxati ochiqligida `Shift+Tab` ism qo'yib yuborardi; endi oldingi elementga o'tadi.

Tekshirildi: format, lint, turlar, knip, desktop testlari (910 o'tdi, 2 tasi o'tkazib yuborildi), e2e `notification`, `window`, `chat-mention` lokal o'tdi. "Worker finished" uchun ikki yangi test eski kodda yiqiladi. macOS menyusi haqiqiy Mac'da sinalmadi.
