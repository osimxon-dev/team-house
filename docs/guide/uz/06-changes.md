# 06. O'zgarishlar

**⋯ → Changes** har Claude ishchisi qaysi fayllarni o'zgartirganini ko'rsatadi, eng yangi ishchi birinchi turadi.

- **Show diff** ishchi tegmasidan oldingi fayl bilan farqni ochadi.
- Fayl yonidagi **Revert**, yoki ishchi bo'yicha **Revert all**, eski holatni qaytaradi. Oyna avval aniq nima bo'lishini aytadi: qaysi fayl o'chadi, nechta qator ketadi va qaytadi.
- Ishchidan keyin faylni boshqa kimdir o'zgartirgan bo'lsa, **Changed since by someone else** deb yoziladi va unga tegilmaydi, faqat **Force revert** ni tanlasangiz qaytadi.

## Nimalar qilib bo'lmaydi

- Git bo'lmasa ro'yxat ko'rinadi, lekin hech narsani qaytarib bo'lmaydi.
- Terminal buyruqlari qilgan o'zgarishlar **Bash** deb belgilanadi. Ular faqat git repoda ko'rinadi va fayl avval qanday bo'lgani aniq bo'lsagina qaytariladi.
- 5 MB dan katta fayllardan nusxa olinmaydi, shuning uchun ularni qaytarib bo'lmaydi.
- Codex, Gemini va Antigravity o'zgarishlarini xabar qilmaydi: ularni git bilan ko'ring.

## Tekshiruv va pull request

- **Inspect worker** ([08](08-terminal.md)) oynasidagi **Ask … to review** ishchining o'zgarishlarini shu loyihadagi **Reviewer** rolidagi boshqa Claude ishchisiga yuboradi. Topilganlar chatga keladi.
- **Open PR** ishchining o'z branch'ini push qilib, GitHub'da pull request ochadi. U alohida worktree'si bor ishchilarda chiqadi ([02](02-workers.md)).

**⋯ → Timeline** bo'lgan hamma narsani tartib bilan ko'rsatadi: vazifa, fayl, chat va ruxsatlar.
