# `teamhouse stop <ishchi>`

Terminaldan ishchi qo'shish, unga yozish va ulanish mumkin edi, to'xtatish esa yo'q: buning uchun oynani ochish kerak edi.

- `teamhouse stop api` (raqam, raqam boshi yoki nom bilan) va `teamhouse chat` ichida `/stop api`.
- Ilovaning lokal API'siga `POST /v1/agents/:id/stop` qo'shildi: o'sha token, o'sha tekshiruvlar. Yangi huquq bermaydi: bu token egasi ishchi terminaliga istalgan tugmani yubora olardi.
- Eski ilova bu yo'lni bilmasa, "too old for this command. Update the app." chiqadi. Bu endi hamma buyruq uchun bir xil.

Tekshirildi: `cli.test.ts`, `control.test.ts` (3 yangi test).
