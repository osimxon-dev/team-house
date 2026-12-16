# 07-8b: “PR ochish” tugmasi

## Nima qilindi

- **O‘zgarishlar** oynasida worktree’li har ishchi yonida **PR ochish** tugmasi (ishchi tugagan bo‘lsa ham).
- Tasdiqlash qadami: repo, branch, asosiy branch, commitlar (muallifi bilan), fayllar, commit qilinmagan fayllar soni va “repo’ni ko‘ra oladiganlar buni ko‘radi” ogohlantirishi.
- Tasdiqlangach faqat `teamhouse/<id>` branch’i push qilinadi va `gh pr create` chaqiriladi. Birlashtirish yo‘q, `--force` yo‘q, avtomatik commit yo‘q.
- `gh` o‘rnatilmagan yoki kirilmagan bo‘lsa hech narsa push qilinmaydi.

## Bilib qo‘yish kerak

- Push paytida git hook’lari o‘chiriladi (ishchi yozgan hook so‘rovsiz ishlamasligi uchun), ya’ni sizning `pre-push` tekshiruvingiz ham ishlamaydi.
- Asosiy papkadagi push qilinmagan commitlar ham branch’da bo‘ladi: ular ro‘yxatda ko‘rinadi.

## Sinalmadi

Haqiqiy GitHub repo’ga push va PR sinalmadi (testlar mahalliy bare repo va soxta `gh` bilan). Windows’da bu testlar o‘tkazib yuboriladi.
