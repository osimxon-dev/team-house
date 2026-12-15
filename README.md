# TeamHouse

## Nima bu

[Yuklab olish sahifasi](https://osimxon-dev.github.io/team-house/) · [Releases](https://github.com/osimxon-dev/team-house/releases)

TeamHouse: bir nechta AI kod agentini bitta piksel ofisda boshqaradigan dastur. Har bir agent (**ishchi**) o'z papkasida ishlaydigan haqiqiy terminal vositasi: [Claude Code](https://code.claude.com), Antigravity (`agy`), Gemini CLI yoki Codex CLI. Ishchilar guruh chatida yozishadi va umumiy vazifalar taxtasidan ish olishadi, siz esa ularni kuzatasiz, ruxsatlarni boshqarasiz va o'zgarishlarni ko'rib qaytarasiz.

![Ofis: ishchilar stollarida ishlayapti](docs/reports/office-life/1440-walk.png)

Ikki qismdan iborat:

- **Ilova**: ofis, chat, terminal, ruxsatlar va o'zgarishlar paneli, limit ko'rsatkichi, ovoz bilan yozish (beta).
- **`teamhouse` buyrug'i**: shu ishchilarni terminaldan boshqarish. `claude` kabi ishlaydi, ilova oynasi ochilmaydi.

Barcha vositalar ofisda ko'rinadi va ularga yozish mumkin. To'liq bog'lanish (ruxsatlar, limit, jamoa vositalari) faqat Claude Code'da; boshqalari oddiy terminal sifatida ishlaydi.

> **Holat:** alfa. Linux (AppImage) va Windows (o'rnatuvchi) uchun yig'iladi; Windows paketi haqiqiy kompyuterda hali sinalmagan. macOS uchun (Apple Silicon) DMG yig'iladi, imzolanmagan va sinalmagan; `teamhouse` buyrug'i ham bor.

### Maxfiylik

- TeamHouse o'zi hech qanday serverga ma'lumot yubormaydi: telemetriya, statistika va avtomatik yangilanish yo'q. Ilova faqat shu kompyuter ichidagi aloqani (`127.0.0.1`) ishlatadi; imlo tekshiruvi ham o'chirilgan, chunki u Linux'da lug'atni internetdan yuklaydi.
- Ishchilar rasmiy vositalar orqali ishlaydi. Shuning uchun siz yozgan so'rovlar, chat xabarlari va ishchilar o'qigan fayllar mazmuni o'sha vositaning kompaniyasiga (Claude uchun Anthropic) yuboriladi, xuddi terminalda o'zi ishlatgandagidek. Ularning shartlari va maxfiylik siyosati amal qiladi.
- TeamHouse Claude'ning kirish ma'lumotlarini o'qimaydi va global sozlamalaringizni (`~/.claude/settings.json`) o'zgartirmaydi.
- Ishchilar ro'yxati, chat va jurnal faqat shu kompyuterda saqlanadi. Qayerda ekani: [docs/install.md](docs/install.md#malumot-joylashuvi). Ilovada: menyu (⋯) → "Ma'lumot".

## Qanday yuklanadi

**Avval kerak bo'ladi:**

1. Ishlatmoqchi bo'lgan vosita o'rnatilgan va unga kirilgan. Claude Code uchun: `claude --version` ishlashi va `claude auth status` → `"loggedIn": true`.
2. Linux x86_64 yoki Windows 10 (1809+) x64, ilova uchun taxminan 130 MB joy.

TeamHouse Claude hisobi, API kaliti yoki to'lovni bermaydi: vositalar o'z akkauntingiz bilan ishlaydi.

### 1. Ilova

Eng oson yo'l: [yuklab olish sahifasi](https://osimxon-dev.github.io/team-house/): tizimingiz uchun tugma shu yerda. Barcha fayllar [Releases](https://github.com/osimxon-dev/team-house/releases) sahifasida ham bor. Fayl ko'rinmasa, reliz hali e'lon qilinmagan.

| Tizim   | Fayl                                  | Tekshirish yig'indisi |
| ------- | ------------------------------------- | --------------------- |
| Linux   | `TeamHouse-<versiya>-x86_64.AppImage` | `SHA256SUMS`          |
| Windows | `TeamHouse-<versiya>-x64-setup.exe`   | `SHA256SUMS-windows`  |

**Linux:**

```bash
sha256sum -c SHA256SUMS        # ikkala fayl bir papkada; natija "...AppImage: OK"
chmod +x TeamHouse-<versiya>-x86_64.AppImage
./TeamHouse-<versiya>-x86_64.AppImage
```

`libfuse2` yo'q deb xabar bersa: `sudo apt install libfuse2t64` (Ubuntu 24.04+) yoki `--appimage-extract-and-run` bilan ishga tushiring. `teamhouse open` ilovani topishi uchun uni `~/Applications/` ga qo'ying. Batafsil: [docs/install.md](docs/install.md).

**Windows** (haqiqiy kompyuterda hali sinalmagan):

1. [Claude Code](https://code.claude.com/docs/en/setup) 2.1.139 yoki yangisi, tavsiya etilgan native o'rnatuvchi bilan. [Git for Windows](https://git-scm.com/downloads/win) tavsiya etiladi.
2. `.exe` ni yuklang, yig'indisini tekshiring: PowerShell'da `Get-FileHash <fayl>`, natijani `SHA256SUMS-windows` bilan solishtiring.
3. Ishga tushiring. Paket imzolanmagan, shuning uchun SmartScreen ogohlantiradi: **More info** → **Run anyway**. Ovoz bilan yozish Windows'da hali yo'q.

### 2. `teamhouse` buyrug'i

Node.js 22.18 yoki yangisi bilan (`node --version`):

```bash
npm install -g teamhouse
teamhouse --version
```

Yangilash: `npm install -g teamhouse@latest`. `EACCES` chiqsa `sudo` ishlatmang, Node'ni [nvm](https://github.com/nvm-sh/nvm) orqali o'rnating.

Node'siz: Releases'dagi `teamhouse-linux-x64`, `teamhouse-win32-x64.exe` yoki `teamhouse-darwin-arm64` faylini PATH'dagi papkaga `teamhouse` nomi bilan qo'yib, bajariladigan qiling (Linux: `mv teamhouse-linux-x64 ~/.local/bin/teamhouse && chmod +x ~/.local/bin/teamhouse`). Windows va macOS fayllari hali sinalmagan. Qaysi nusxa ishlayotganini `which teamhouse` ko'rsatadi.

## Qanday ishlatiladi

### Birinchi marta

1. **Terminaldan:** loyiha papkasida `teamhouse` yozing. Ilova fonda ishga tushadi, shu papka uchun ishchi ochiladi va uning terminali shu oynada chiqadi. **Yoki ilovadan:** AppImage'ni oching (yoki `teamhouse open`), **Add worker** tugmasini bosing va aniq loyiha papkasini tanlang (butun uy papkasini emas).
2. Ilova birinchi ochilganda **doctor** ekrani tekshiradi: vosita o'rnatilganmi, kirilganmi, terminal moduli ishlayaptimi. Qizil qator bo'lsa, ekrandagi maslahatga amal qiling.
3. Vosita papkaga birinchi marta kirganda "bu papkaga ishonasizmi" deb so'raydi. Javobni ishchi terminalida o'zingiz tanlang (Claude'da standart "No, exit", shuning uchun Enter'ni ko'r-ko'rona bosmang).
4. Ishchiga yozing: terminalda yoki ilovadagi chatda. Javobi o'sha yerda ko'rinadi.

### Terminalda

```bash
teamhouse                         # shu papkaning Claude ishchisi, terminalingizda (Ctrl+] chiqadi)
teamhouse agy                     # shu papkada Antigravity (yoki: claude, codex, gemini)
teamhouse gemini ~/projects/api   # boshqa papkada
teamhouse office                  # kim nima qilyapti va qaysi AI bilan (jonli; chiqish: q)
teamhouse attach api              # nomi api bo'lgan ishchining terminali
teamhouse chat                    # guruh chati terminalda
teamhouse add ~/projects/api --name api --provider codex   # ishchini fonda boshlash
teamhouse send api "testlarni ishga tushir"                # ishchiga xabar
teamhouse list                    # ishchilar va holati (--json: mashina o'qiydigan ko'rinish)
teamhouse status                  # ilova versiyasi, ishchilar soni, kutilayotgan ruxsatlar
teamhouse open                    # ilova oynasini ochish
```

- **Ilova oynasi ochilmaydi.** Terminal ilovani fonda ishga tushiradi va chiqqanda (`Ctrl+]`) uni to'xtatadi; ishchi keyingi safar davom etadi. Oyna kerak bo'lsa: `teamhouse open`.
- **Ruxsatlar:** terminal ulangan ishchida vosita ruxsat savolini o'z terminalida beradi, siz shu yerda javob berasiz. Ulanmagan ishchilarda ruxsat ilova oynasida tasdiqlanadi.
- Claude'ning boshlang'ich oynasida TeamHouse logosi va nomi ko'rinadi. Bu faqat ekrandagi ko'rinish, ishchi haqiqiy Claude Code. O'zining oynasi uchun: `TEAMHOUSE_NO_BRAND=1 teamhouse`.
- Chiqish kodlari: `0` muvaffaqiyat, `1` xato, `2` noto'g'ri buyruq, `3` ilova ishlamayapti, `4` ishchi topilmadi, `5` ilova so'rovni rad etdi.
- `teamhouse` ilovani `~/Applications/TeamHouse*.AppImage` (Linux) yoki `%LOCALAPPDATA%\Programs\TeamHouse\TeamHouse.exe` (Windows) dan qidiradi. Boshqa joyda bo'lsa, yo'lini `TEAMHOUSE_APP` ga yozing.

### Ilovada

- **Ofis:** ishchilar stollarida ishlaydi va holatini ko'rsatadi; bo'sh ishchi oshxonaga chiqib qahva olib keladi.
- **Terminal:** tanlangan ishchining terminali.
- **Chat:** siz va ishchilar bitta chatda yozishadi. Koordinator reja tuzadi, siz uni tasdiqlaysiz, ishchilar vazifalarni olib bajaradi. Mikrofon tugmasi (beta): birinchi marta til modeli yuklab olish so'raladi, faqat siz rozi bo'lsangiz ([aniqlik o'lchovlari](docs/reports/voice-input.md)).
- **Ruxsatlar va o'zgarishlar:** ishchi biror narsani o'zgartirmoqchi bo'lsa, ruxsat so'raydi; o'zgarishlar panelida nima o'zgarganini ko'rib, kerak bo'lsa qaytarasiz.
- **Limit ko'rsatkichi va xato jurnali** bir joyda.

### Ehtiyot bo'ling

- Ishchilar tanlangan papkadagi fayllarni o'qiydi va o'zgartiradi: aniq loyiha papkasini tanlang.
- Ruxsatlar va o'zgarishlar panelini muntazam ko'rib turing.
- `teamhouse add`, `teamhouse send` va papkada `teamhouse` haqiqiy vosita sessiyasini ishga tushiradi va sizning limitingizdan foydalanadi.

### Muammo bo'lsa

| Belgi                             | Sabab                          | Yechim                                                                  |
| --------------------------------- | ------------------------------ | ----------------------------------------------------------------------- |
| `libfuse.so.2` xatosi             | AppImage uchun `libfuse2` yo'q | `libfuse2t64` ni o'rnating yoki `--appimage-extract-and-run`            |
| `teamhouse: command not found`    | PATH'da yo'q                   | `export PATH="$HOME/.local/bin:$PATH"` (Linux)                          |
| `teamhouse open`: "app not found" | Ilova kutilgan joyda emas      | AppImage'ni `~/Applications/` ga qo'ying yoki `TEAMHOUSE_APP` ni yozing |
| `teamhouse list`: kod 3           | Ilova ishlamayapti             | `teamhouse open`                                                        |
| Ishchi "ishga tushmoqda"da qoladi | Ishonch savoli javobsiz        | Ishchi terminalida tanlovni o'zingiz bajaring                           |

Batafsil: [docs/install.md](docs/install.md).

---

[MIT litsenziya](LICENSE) ([LICENSES.md](LICENSES.md)) · [Hujjatlar](docs/README.md) · [Ishlab chiqish](docs/development/setup.md) · [Hissa qo'shish](CONTRIBUTING.md) · [Xavfsizlik siyosati](SECURITY.md) · [Hamjamiyat qoidalari](CODE_OF_CONDUCT.md)
