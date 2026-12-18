# `teamhouse update`: ulanmasa qayta urinish

Foydalanuvchida ikki marta “Could not read the latest release” chiqdi, o‘sha fayl esa `curl` va `fetch` bilan ochilardi.

Kuzatilgani: kompyuterning DNS serveri yangi nomga 16–20 soniyada javob berdi, `fetch` ulanishni 10 soniya kutadi; birinchi sinov 11,4 soniya oldi. Xato kodi buyruqda yashirilgani uchun aynan o‘sha paytdagi sabab yozib olinmagan.

Tuzatish (`apps/cli/src/install.ts`): ulanmasa yana ikki marta urinadi, baribir bo‘lmasa sababini yozadi. Test: `install.test.ts`.

Yuklab olish o‘rtada uzilsa, avvalgidek xato beradi va qayta ishga tushirish kerak. Foydalanuvchiga yetishi uchun npm’ga yangi versiya chiqarish kerak.
