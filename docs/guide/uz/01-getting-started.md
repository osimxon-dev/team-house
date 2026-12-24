# 01. Boshlash

TeamHouse bir nechta AI dasturchi yordamchini bitta piksel ofisda ishlatadi. Har biri (**ishchi**) sizning loyiha papkangizda ishlaydigan haqiqiy terminal dasturi: Claude Code, Codex CLI, Gemini CLI yoki Antigravity (`agy`).

> **Holat:** alfa. Linux (AppImage), Windows (o'rnatuvchi) va Apple Silicon'li macOS (DMG) uchun tayyor fayllar bor. Windows va macOS fayllari haqiqiy kompyuterlarda hali sinalmagan.

## Nima kerak

1. AI dasturlardan kamida bittasi o'rnatilgan va unga kirilgan bo'lsin. Claude Code uchun: terminalda `claude --version` ishlaydi, `claude auth status` esa `"loggedIn": true` deydi.
2. Linux x86_64, Windows 10 yoki yangirog'i (x64), yoki Apple Silicon'li macOS.

TeamHouse sizga hisob ham, API kalit ham bermaydi. Har dastur sizning hisobingiz bilan ishlaydi va sizning limitingizni sarflaydi.

## O'rnatish

Linux'da, Node.js 22.18 yoki yangirog'i bilan:

```bash
npm install -g teamhouse
teamhouse install    # ilovani yuklab oladi, tekshiradi, ~/Applications ga qo'yadi
teamhouse open
```

Node bo'lmasa, yoki Windows va macOS'da, faylni [yuklab olish sahifasidan](https://osimxon-dev.github.io/team-house/) oling. Har tizim uchun qadamlar, nazorat yig'indisi va yangilash [README](../../../README.md#install) da (inglizcha).

## Birinchi ochilish

**Getting started** oynasida uch qadam bor:

1. **Claude Code is installed** (Claude Code o'rnatilgan) va
2. **Claude Code is signed in** (Claude Code'ga kirilgan) o'zi tekshiriladi. Ular faqat Claude ishchilari uchun kerak. Biror narsani tuzatgan bo'lsangiz, **Check again** ni bosing.
3. **Choose a project folder** (loyiha papkasini tanlash): **Add worker** ni bosing ([02](02-workers.md)).

**Later** oynani yopadi. Uni yana ochish: menyu **⋯** → **Getting started**.

## Nima qayerda

- **Yuqori qator:** Claude limitingizdan qancha qolgani ([07](07-limits.md)), **Saving**, **Add worker** va menyu **⋯**. **Stop worker** ishchi tanlanganda chiqadi.
- **Office:** ishchilar o'z stolida ([03](03-office.md)).
- **Terminal:** tanlangan ishchining terminali ([08](08-terminal.md)).
- **Chat:** ishchilar ro'yxati, jamoa chati va reja ([04](04-chat.md)).
- **Menyu ⋯:** Changes ([06](06-changes.md)), Timeline (voqealar), Usage ([07](07-limits.md)), History ([02](02-workers.md)), Getting started, System check ([09](09-troubleshooting.md)), Settings (sozlamalar) va About.

Ilovaning o'zi inglizcha, shuning uchun bu qo'llanmada tugmalar nomi inglizcha yozilgan.

## Maxfiylik va ma'lumotingiz joyi

- TeamHouse o'zi hech qayerga ma'lumot yubormaydi: telemetriya ham, avtomatik yangilanish ham yo'q.
- Ishchilar rasmiy dasturlar. Yozganlaringiz, chat xabarlari va ular o'qigan fayllar o'sha dasturning kompaniyasiga boradi, xuddi terminalda ishlatgandagidek.
- Ishchilar ro'yxati, chat va jurnal kompyuteringizda qoladi. Linux: `~/.config/@teamhouse/desktop/`, macOS: `~/Library/Application Support/@teamhouse/desktop/`, Windows: `%APPDATA%\@teamhouse\desktop\`.
- Jamoa chati har ochilishda bo'sh boshlanadi. Saqlab qolish uchun oldin **Export chat** ni bosing.
