# Navbat xato yoki to'xtatish bilan tugaganda

**Muammo.** Claude API xatosida va limit tugaganda `Stop` o'rniga `StopFailure`, odam to'xtatganda esa `Interrupt` hook'ini yuboradi. TeamHouse ikkalasini bilmasdi: ishchi ofisda "thinking" bo'lib abadiy qolardi, sababi hech qayerda yozilmasdi.

**Endi:**

- **API xatosi:** holat `error`, chatda sababi (limit tugadi / kirish yoki hisob muammosi / vaqtinchalik xato), bildirishnoma va ovoz. Vaqtinchalik xatodan keyin yangi xabar ishchini davom ettiradi. Limit yoki kirish dialogi ochiq bo'lishi mumkin bo'lsa, ishchi qayta ishlamaguncha terminalga hech narsa yozilmaydi.
- **To'xtatish (Esc, "Stop team"):** ishchi dam olish holatiga o'tadi.
- **Xato bergan asbob** (`PostToolUseFailure`): ishchi "running" bo'lib qolmaydi, buyruq o'zgartirgan fayllar darhol ro'yxatga tushadi.
- `error` holatidagi ishchi tirik deb hisoblanadi: `@nom`, `teamhouse attach`, `teamhouse send` unga ishlaydi. Oldin "not running" derdi.

**Eski Claude.** Yangi hook nomlari faqat ularni biladigan versiyaga yoziladi: `StopFailure` 2.1.78, `PostToolUseFailure` 2.1.119, `Interrupt` 2.1.335 (manba: Claude Code CHANGELOG). Versiyani o'qib bo'lmasa, faqat eski hook'lar yoziladi.

Tekshirildi: 7 yangi test (xato turlari, turtki, to'xtatish, versiyalar, ovoz), to'liq to'plam. Haqiqiy Claude bilan sinalmadi: limitni ataylab tugatib bo'lmaydi.
