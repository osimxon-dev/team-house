# 07. Limit va sarf

## Qancha qoldi

Yuqori qatordagi ikki krujka Claude limitingizdan qancha qolganini ko'rsatadi: **5 h** (5 soatlik) va **Week** (haftalik). Har birida raqam, belgi va so'z bor (**plenty** ko'p, **low** kam, **very low** juda kam). Ustiga olib borsangiz, qachon yangilanishi chiqadi.

Raqamlar Claude'dan keladi. Claude ularni aytmaguncha (birinchi javobdan oldin, yoki API kalit bilan) krujkalarda **unknown** turadi. TeamHouse o'zidan raqam to'qimaydi. Codex, Gemini va Antigravity limitini aytmaydi.

## Kamroq sarflash

- Yuqoridagi **Saving** tejash rejimini yoqadi: ko'pi bilan 2 ishchi, 5 soatlik limitning 80 foizi ishlatilgach yangi vazifa boshlanmaydi, modeli tanlanmagan ishchilar Sonnet'da ishlaydi.
- **⋯ → Settings → No new task above 80% of the limit** faqat shu qismini yoqadi.
- Settings'dagi **Coordinator model** va **Worker model** arzonroq yoki kuchliroq modelni tanlaydi.
- Ishchining suhbati uzayib ketsa, chat `/compact` ni taklif qiladi: har keyingi savol qimmatroq bo'lib boradi.

## Tokenlar qayerga ketdi

**⋯ → Usage** ilova ochilgandan beri har ishchi va har vazifa qancha token sarflaganini ko'rsatadi. Buni faqat Claude ishchilari xabar qiladi.
