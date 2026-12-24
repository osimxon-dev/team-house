# Paket ma'lumotlari va npm sahifasi

- `apps/cli` va `apps/desktop` `package.json`: `homepage` repo'ning eski nomiga (`agents-workspace`) olib borardi. Endi yuklab olish sahifasi, `repository` va `bugs` qo'shildi; CLI paketiga npm qidiruvi uchun `keywords` va aniqroq tavsif.
- `.github/ISSUE_TEMPLATE/config.yml`: xavfsizlik xabari havolasi yangi repo nomiga.
- `apps/cli/README.md` (npm sahifasi): `office`, `attach`, `stop`, `install`, `update`, boshqa AI asboblar, chiqish kodlari va tayyor binarlar yozildi. Avval bularning hech biri yo'q edi.

Kod o'zgarmadi, shuning uchun lokal faqat format tekshirildi; qolgani CI'da. npm sahifasi keyingi `npm publish` dan keyin yangilanadi.
