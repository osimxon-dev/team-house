# 10. `teamhouse` buyrug'i

Ilovadagi ishchilarni o'z terminalingizdan boshqaradi. Ishchilar ilovada yashaydi; buyruq ularni ochadi, ko'rsatadi va boshqaradi. Buyruqning o'z matnlari inglizcha.

```bash
npm install -g teamhouse
```

Node.js 22.18 yoki yangirog'i kerak. Node talab qilmaydigan tayyor fayllar [Releases](https://github.com/osimxon-dev/team-house/releases) sahifasida.

## Ishchi o'z terminalingizda

```bash
cd ~/projects/shop
teamhouse
```

Bu shu papkaning Claude ishchisini terminalingizda ochadi, xuddi `claude` kabi. Ilova ishlamayotgan bo'lsa, oynasiz, orqa fonda ishga tushadi. `Ctrl+]` chiqaradi.

- `teamhouse codex`, `gemini`, `agy` yoki `claude` o'sha dastur bilan shunday qiladi. Keyin papka yozish mumkin: `teamhouse gemini ~/projects/api`.
- `teamhouse attach Mira` ishlab turgan ishchining terminalini ochadi.
- Ulanib turganingizda ishchining ruxsat savollari shu terminalda chiqadi.
- Shu buyruq ishga tushirgan ilova siz chiqqanda to'xtaydi, ishchilari ham. Claude suhbatini **History** dan qayta ochsa bo'ladi.

## Hamma buyruqlar

| Buyruq                                            | Nima qiladi                                                       |
| ------------------------------------------------- | ----------------------------------------------------------------- |
| `teamhouse [claude\|codex\|gemini\|agy] [papka]`  | Papkaning ishchisi terminalingizda                                |
| `teamhouse attach [ishchi]`                       | Ishlab turgan ishchining terminali                                |
| `teamhouse office [--once] [--json]`              | Kim nima qilyapti, jonli. `q` chiqaradi                           |
| `teamhouse chat`                                  | Jamoa chati                                                       |
| `teamhouse list [--json]`                         | Ishchilar va holati                                               |
| `teamhouse add <papka> [--name N] [--provider P]` | Ilovada ishchi ishga tushiradi                                    |
| `teamhouse send <ishchi> "<matn>"`                | Bitta ishchiga chat xabari                                        |
| `teamhouse stop <ishchi>`                         | Ishchini to'xtatadi                                               |
| `teamhouse status [--json]`                       | Ilova versiyasi, ishchilar soni, kutayotgan ruxsatlar             |
| `teamhouse open`                                  | Ilova oynasini ochadi                                             |
| `teamhouse install`, `teamhouse update`           | Linux: eng yangi ilovani yuklaydi, tekshiradi, eskisini o'chiradi |

`<ishchi>`: ismi, id'si yoki id'ning boshi (kamida 4 belgi).

`teamhouse chat` ichida oddiy matn butun jamoaga, `@Mira matn` esa bitta ishchiga boradi. U yerda `/workers`, `/history`, `/add`, `/stop`, `/status`, `/app` va `/help` ishlaydi; `/quit` chiqaradi.

Skriptlar uchun chiqish kodlari: `0` hammasi joyida, `1` xato, `2` noto'g'ri yozilgan yoki bunday papka yo'q, `3` ilova ishlamayapti, `4` bunday ishchi yo'q, `5` rad etildi (ishchilar chegarasi yoki daqiqasiga 30 dan ko'p so'rov).

## Xavfsizlik

- Ilova faqat shu kompyuterda (`127.0.0.1`) tinglaydi, har ochilganda yangi tasodifiy token bilan. Token ilova ma'lumotlari papkasidagi `cli.json` da, uni faqat siz o'qiy olasiz.
- `send` bilan yuborilgan xabar **`[from CLI]`** bilan boshlanadi, shuning uchun u ilovada yozilgandek ko'rinmaydi.
- `add`, `send` va `stop` hech narsaga ruxsat bera olmaydi. Ruxsatlarga ilovada, yoki ulanib turganingizda ishchining terminalida javob beriladi.
- Sizning nomingizdan ishlayotgan har dastur, ishchi ham, `cli.json` ni o'qiy oladi. Bu eshikni yopish uchun ilovani `TEAMHOUSE_NO_CLI=1` bilan oching.

## Muhit o'zgaruvchilari

| O'zgaruvchi            | Ma'nosi                                                                |
| ---------------------- | ---------------------------------------------------------------------- |
| `TEAMHOUSE_APP`        | Ilova odatdagi joyida bo'lmasa, uning yo'li                            |
| `TEAMHOUSE_NO_BRAND=1` | TeamHouse ekrani o'rniga dasturning o'z boshlanish ekranini ko'rsatadi |
| `NO_COLOR=1`           | `office` rangsiz bo'ladi                                               |
