# 07. Limit tejash va brend (ertangi reja)

Maqsad: TeamHouse bilan ishlaganda Claude obuna limiti kamroq sarflansin. Ishlar ketma-ket, har biri alohida PR, oldingisi birlashmaguncha keyingisi boshlanmaydi.

Hozirgi holat (kodda tekshirilgan): limitni tejaydigan funksiya yo'q. `claude` ishga tushganda `--model` berilmaydi (`apps/desktop/src/main/agents/manager.ts`, `launch`), obuna limiti faqat ko'rsatiladi (`agents/limitState.ts`), ichki himoyalar `agents/teamLimits.ts` da.

## Tartib

1. **Sarf paneli.** Har ishchi va har vazifa uchun qancha limit ketgani ko'rinadi (`Usage`, `UsageRecord`, `BudgetScope` `packages/shared` da bor). Qolgan bandlarning "oldin/keyin" o'lchovi shu paneldan olinadi, shuning uchun birinchi.
2. **Rol bo'yicha model.** Oddiy ishchi arzonroq modelda, koordinator va murakkab ishlar kuchli modelda. Sozlamada tanlanadi, standart o'zgarmaydi.
3. **Jamoa shablonlari.** "Ishlab chiquvchi + tekshiruvchi + test yozuvchi" kabi tayyor to'plam bir bosishda ochiladi; har rolga model 2-bandan olinadi.
4. **Limit chegarasi.** 5 soatlik oyna 80% dan oshsa yangi vazifa boshlanmaydi yoki arzon rejimga o'tiladi. Foydalanuvchiga uch tilda xabar.
5. **Tejash rejimi tugmasi.** 2 va 4 ni bitta joydan yoqadi. Ishchilar soni 3 dan 1–2 ga tushadi.
6. **Turtkilarni kamaytirish.** `nudge` lar birlashtiriladi, har bir turtki yangi navbat ekani o'lchab ko'riladi.
7. **Kontekstni siqish.** Uzun seansda `/compact` taklifi yoki yangi seans tavsiyasi.
8. **Har ishchiga alohida worktree va "PR och" tugmasi.** Limitni tejamaydi, lekin jamoa ishining xavfsizligi uchun (AGENTS.md: bitta agent = bitta worktree = bitta PR). `ChangesView` ga tasdiqlash qadami qo'shiladi. Eng oxirida, git bilan ishlagani uchun alohida xavfsizlik sinovi bilan.

## Har vazifada

- Avval o'lchov: sarf qancha edi, o'zgargandan keyin qancha. Raqamsiz "tejadi" deb yozilmaydi.
- Haqiqiy `claude` bilan sinov faqat foydalanuvchi ruxsati bilan.
- Hisobot: `docs/reports/<nom>.md`. UI o'zgarsa 1440 va 375 px skrinshot, matn uz/en/ru.

## Alohida ish: TeamHouse brendi agy, codex va gemini uchun ham

Hozir faqat `claude` uchun qilingan: kirish oynasidagi mascot o'rniga bizning uy logotipi, "Claude Code" o'rniga "TeamHouse Code" va bizning versiya (`apps/cli/src/rewrite.ts`, PR #108). `agy`, `codex` va `gemini` ning o'z kirish oynalari o'zgarishsiz chiqadi.

Qilinadigan ish:

1. Har vositaning haqiqiy kirish oynasini yozib olish (agy va gemini avval kirilmagan edi, kirib yozib olinadi; codex hali yozib olinmagan). Faqat foydalanuvchi ruxsati bilan.
2. Har biri uchun `rewrite.ts` ga alohida qoida. Faqat nom ("TeamHouse Code"), logotip shakli va versiya bizniki. Accent rangi har doim agentniki: logotip ham o'sha rangda chiziladi (claude `#e0896a`, agy `#6fd3a6`, codex `#f5f5f5`, gemini `#7aa7ff`). TeamHouse amber rangi bu oynalarga kirmaydi.
3. Noma'lum shakl bo'lsa tegmaslik (hozirgi xavfsiz qoida saqlanadi), `TEAMHOUSE_NO_BRAND=1` hammasini o'chiradi.
4. Yozib olingan haqiqiy oynalar test fixture bo'ladi.
