# 09. Biror narsa ishlamasa

## Tizim tekshiruvi

**⋯ → System check** olti narsani tekshiradi. Har birining ostidagi **Technical detail** aniq natijani ko'rsatadi.

| Tekshiruv                      | "problem" chiqsa                                                                                                                                     |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Claude installed**           | [Claude Code](https://code.claude.com/docs/en/setup) ni o'rnating. `claude` buyrug'i `PATH` da topilishi kerak                                       |
| **Claude signed in**           | Terminalda `claude` ni ishga tushirib, hisobingizga kiring                                                                                           |
| **pnpm installed**             | Faqat TeamHouse'ni manba koddan yig'ish uchun kerak. Boshqalar e'tibor bermasa ham bo'ladi                                                           |
| **TeamHouse hooks work**       | Ilovani qayta oching. Bu ishlamaguncha ofis Claude ishchilari nima qilayotganini ko'rsata olmaydi                                                    |
| **Terminal module (node-pty)** | Yuklangan fayl buzilgan bo'lishi mumkin: ilovani qayta o'rnating                                                                                     |
| **Global hooks**               | Claude sozlamalaringizda o'z hook'laringiz bor, ishchilar ham ularni ishlatadi. Sekin hook hamma ishchini sekinlashtiradi. TeamHouse ularga tegmaydi |

**Open log** jurnal faylini fayl menejerida ko'rsatadi. Unda chat matni, fayllar ichi va tokenlar yo'q.

## Ko'p uchraydigan holatlar

| Nima ko'rasiz                                       | Nima qilasiz                                                                                                                        |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Ishchi **starting** holatida qolib ketdi            | Claude terminalida biror narsa so'rayapti, odatda papkaga ishonasizmi, deb ([08](08-terminal.md))                                   |
| `Enter` bosishingiz bilan ishchi yopildi            | "No, exit" tanlangan edi. Qayta qo'shing va avval `↓` ni bosing                                                                     |
| **At most 3 workers can run at once**               | Avval bittasini to'xtating. Tejash rejimida bu son 2                                                                                |
| Ofisda **error**, chatda esa bir qator yozuv        | Claude xizmati ishlamadi, limit tugadi, yoki hisobga qayta kirish kerak. Qaysi biri va nima qilish shu qatorda yozilgan             |
| **This worker cannot be resumed**                   | Unga hech narsa yozilmagan, shuning uchun Claude suhbatni saqlamagan. Yangi ishchi qo'shing                                         |
| **There is no coordinator**, yoki u ishlamayapti    | "Make a plan" uchun Coordinator rolidagi ishlab turgan ishchi kerak                                                                 |
| **A plan is already active**                        | Rejani tugating, yoki **Cancel plan** / **Stop team** ni bosing                                                                     |
| Codex yoki Gemini ishchisi xabarga javob bermayapti | Ular chatni faqat **Copy team prompt** dan keyin o'qiydi ([08](08-terminal.md))                                                     |
| Linux: `error loading libfuse.so.2`                 | `libfuse2t64` (Ubuntu 24.04 va yangirog'i) yoki `libfuse2` ni o'rnating, yoki AppImage'ni `--appimage-extract-and-run` bilan oching |
| Linux: `wayland is not compatible with Vulkan`      | Zarari yo'q                                                                                                                         |
| `teamhouse open` ilovani topmayapti                 | AppImage'ni `~/Applications/` ga qo'ying, yoki `TEAMHOUSE_APP` ga uning yo'lini yozing                                              |
| **The data may be out of date**                     | Oyna ilova bilan aloqani bir lahza yo'qotdi. Ketmasa, ilovani qayta oching                                                          |

## Bizga ayting

**⋯ → Settings → Report a problem** yozganingiz, ilova versiyasi va tizimingiz bilan GitHub sahifasini ochadi. Uni o'zingiz yuborasiz, u hammaga ko'rinadi.
