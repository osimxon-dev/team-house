# 02. Ishchilar

## Qo'shish

**Add worker** ni bosing.

1. **AI tool:** Claude Code, Codex CLI, Gemini CLI yoki Antigravity.
2. **Folder:** to'liq yo'lni yozing, **Choose folder** ni bosing yoki **Recent folders** dan tanlang. Butun uy papkangizni emas, bitta loyihani tanlang.
3. **Team:** **One worker** (bitta ishchi) yoki tayyor jamoa: Developer + Reviewer + Tests, yoki Coordinator + Developer + Reviewer. Jamoaga faqat papka kerak.
4. **Role:** **Coordinator** boshqalarga reja tuzadi ([04](04-chat.md)) va doim Claude ishchisi bo'ladi. Qolgan rollar ishchiga nima uchun kelganini aytadi.
5. **Name (optional):** yozmasangiz `Agent 1`, `Agent 2` bo'ladi. Ikki ishchining nomi hech qachon bir xil bo'lmaydi.
6. **Character:** faqat shu dasturning ishchisi allaqachon bo'lsa so'raladi. Har dasturning o'z rangida sakkizta personaji bor.
7. **Add.** Ishchining terminali ochiladi.

**Save preset** shu papka uchun tanlaganlaringizni saqlaydi, **Load preset** ularni qaytaradi.

Claude papkaga birinchi marta kirganda unga ishonasizmi, deb so'raydi. Javobni terminalda bering ([08](08-terminal.md)).

## TeamHouse'da har dastur nima qila oladi

|                                               | Claude Code | Codex CLI            | Gemini CLI                                                  | Antigravity     |
| --------------------------------------------- | ----------- | -------------------- | ----------------------------------------------------------- | --------------- |
| Ilova ichida o'z terminali                    | ha          | ha                   | ha                                                          | ha              |
| Nima qilayotgani ko'rinadi (o'ylash, yozish…) | ha          | yo'q                 | yo'q                                                        | yo'q            |
| Ruxsat so'roviga ilovada javob berish         | ha          | o'z terminalida      | o'z terminalida                                             | o'z terminalida |
| Limit, token, o'zgargan fayllar               | ha          | yo'q                 | yo'q                                                        | yo'q            |
| Jamoa chati va vazifalar                      | o'zi        | **Copy team prompt** | bir marta **Copy Gemini setup**, keyin **Copy team prompt** | yo'q            |
| History'dan qayta ochish                      | ha          | yo'q                 | yo'q                                                        | yo'q            |

## Bir vaqtda nechta

Bir vaqtda ko'pi bilan **3 ta** ishchi ishlaydi, tejash rejimida **2 ta** ([07](07-limits.md)). Yana qo'shish uchun avval bittasini to'xtating.

## To'xtatish, qayta ochish, olib tashlash

- **Stop worker** tanlangan ishchining sessiyasini tugatadi. U bir marta so'raydi: tasdiqlash uchun yana bosing.
- Ishchilar ishlab turganda ilovani yopsangiz, avval so'raydi, chunki ular ham to'xtaydi.
- To'xtagan ishchilar **⋯ → History** da turadi. **Reopen** Claude ishchisining suhbatini davom ettiradi (faqat unga biror narsa yozilgan bo'lsa).
- **Remove from history** ishchini unutadi. Loyihangiz fayllariga tegilmaydi.

## Boshqa narsaga qarab tursangiz

TeamHouse oynasi oldinda bo'lmaganda tizim bildirishnomasi aytadi:

- ishchiga ruxsat kerak, u biror narsa so'rayapti yoki davom eta olmadi;
- ishchi tugatdi (ishi yarim daqiqadan uzoq davom etgan bo'lsa);
- reja sizni kutyapti yoki tugadi.

Uni bossangiz, kerakli joy ochiladi: so'rovlar, ishchining terminali yoki chat. **⋯ → Settings → Notifications** ularni o'chiradi, **Sound cues** ovoz qo'shadi.

## Har ishchiga loyihaning alohida nusxasi

Bitta papkadagi ishchilar bir-birining chala ishini ko'rib turadi. **Settings → A separate worktree per worker** yoqilsa, git repodagi har yangi ishchi o'z git worktree'si va branch'ini (`teamhouse/…`) oladi. Uning ishini branch birlashtirilgandan keyin ko'rasiz. Changes oynasidagi **Open PR** branch'ni push qilib, GitHub'da pull request ochadi (`gh` dasturi kerak, hammasini avval sizga ko'rsatadi).

Worktree ochilmasa, ilova asl papkada ishlatishdan oldin so'raydi. Ichida hech narsa o'zgarmagan worktree **Remove from history** bilan birga o'chadi.

## Qaysi model

**Settings → Coordinator model** va **Worker model** shundan keyin qo'shilgan yoki qayta ochilgan Claude ishchilariga ta'sir qiladi.
