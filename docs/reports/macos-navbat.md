# CI: macOS kompyuteri topilmasa

PR #216 da CLI'ning macOS yig'ilishi ikki marta 15 daqiqa navbatda turib, bekor bo'ldi ("The job was not acquired by Runner of type hosted"). Kod sog' edi, lekin CI qizil chiqdi.

- `cli-binaries.yml` endi PR'da faqat Linux va Windows'da yig'adi. Tag va qo'lda ishga tushirishda macOS ham bor. `release.yml` allaqachon shunday edi.
- Tag'da bitta platforma yiqilsa, qolganlari relizga baribir qo'shiladi va ogohlantirish chiqadi. Oldin uchtasidan biri bo'lmasa hech biri qo'shilmasdi. Linux binari majburiy.

Tekshirildi: YAML o'qiladi, PR'ning o'zida ish ikki platformada ishga tushadi. Tag yo'li faqat keyingi relizda sinaladi.
