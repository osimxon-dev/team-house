# 07-8a: har ishchiga alohida worktree

## Nima qilindi

- Sozlamalarda yangi katakcha: **Har ishchiga alohida worktree**. Standart holatda o‘chiq.
- Yoqilsa, yangi ishchi (koordinatordan tashqari) ilova ma’lumotlari papkasidagi worktree’da, `teamhouse/<id>` branch’ida ishlaydi. Papka repo ichidagi kichik papka bo‘lsa, shu joy saqlanadi.
- Ishchi davom ettirilsa (resume) o‘sha worktree’ga qaytadi. Papka yo‘qolgan bo‘lsa xato beriladi, asosiy papkaga o‘tilmaydi.
- O‘zgarishlar (diff, qaytarish) worktree’da hisoblanadi.
- Git yo‘q yoki commit yo‘q bo‘lsa ishchi papkaning o‘zida ishlaydi va chatga xabar yoziladi.

## Muhim cheklovlar

- Ishchilar branch’lar birlashtirilmaguncha bir-birining fayllarini ko‘rmaydi: tekshiruvchi va test yozuvchi ishlab chiquvchining ishini ko‘rmasligi mumkin, bog‘liq vazifalar (reja) ham shunday.
- Asosiy papkadagi commit qilinmagan o‘zgarishlar worktree’da bo‘lmaydi. `node_modules` kabi git’ga kirmaydigan narsalar ham.
- Worktree va branch avtomatik o‘chirilmaydi. Qo‘lda: `git worktree list`, `git worktree remove <papka>`.

## Sinalmadi

Haqiqiy `claude` bilan sinalmadi. Xususan, yangi papkada “trust this folder” savoli chiqishi kutiladi (har ishchi uchun).

## Keyingi qism (8b)

“PR ochish” tugmasi, tasdiqlash qadami bilan.
