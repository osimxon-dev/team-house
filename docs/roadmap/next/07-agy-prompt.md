# agy uchun prompt: 07-limit-tejash

Bitta o'zgarmas prompt. Har ishga tushirishda keyingi bitta bandni bajaradi.

```text
Sen TeamHouse loyihasida ishlaysan. Avval o'qi: AGENTS.md, docs/roadmap/next/00-umumiy.md, docs/STATUS.md, docs/roadmap/next/07-limit-tejash.md.

VAZIFA: 07-limit-tejash.md dagi "Tartib" ro'yxatidan BITTA bandni bajar.

Qaysi band:
1. git fetch origin. Tugagan bandlar: origin/main da docs/reports/07-<raqam>-*.md hisoboti bor bandlar.
2. gh pr list --state open. Branchi feat/07- bilan boshlanadigan ochiq PR bo'lsa, yangi ish boshlama: PR havolasini ayt va to'xta.
3. Aks holda eng kichik tugamagan raqamni ol. Hammasi tugagan bo'lsa, shuni ayt va to'xta.
"Alohida ish" (agy/codex/gemini brendi) bu vazifaga kirmaydi.

Ish tartibi:
1. Toza daraxtda origin/main dan feat/07-<raqam>-<qisqa-nom> branchini och. Commit qilinmagan begona fayl bo'lsa, unga tegma va menga ayt.
2. Kod yozishdan oldin tegishli kodni o'qi va 5-10 qatorli reja ko'rsat. Rejada yozilgan narsa kodda yo'q yoki boshqacha bo'lsa (masalan, ishchi bo'yicha sarfni bilishning iloji bo'lmasa), taxmin qilma: to'xta va ayt.
3. Mavjud kodni qayta ishlat. Yangi kutubxona qo'shma. Faqat shu bandni qil.
4. Egalik: bu vazifada band talab qilsa UI va Runtime papkalarining ikkalasiga tegishing mumkin. Boshqa papkalarga tegma.
5. Har yangi matn uz, en, ru. Dizayn: minimal qora, bitta amber urg'u, ichma-ich karta yo'q. Standart xatti-harakat o'zgarmasin.
6. Yangi mantiq uchun test yoz.

Tekshirish (hammasi o'tishi shart):
pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build
pnpm topilmasa: npx pnpm@12.25.1 ...

Cheklovlar:
- Haqiqiy claude ni ishga tushiradigan sinovni mening ruxsatimsiz ishga tushirma. O'lchov kerak bo'lsa: qaysi buyruq va taxminan qancha sarf ekanini ayt, ruxsat so'ra. Ruxsat bo'lmasa hisobotda "sinalmadi" deb yoz. Raqamsiz "tejadi" deb yozma.
- Foydalanuvchining global sozlamalariga (~/.claude, ~/.gemini) tegma.
- git add -A va git add . ishlatma. --force ishlatma. main ga push qilma. PR ni birlashtirma.
- Repo public: kalit, token, email, shaxsiy yo'l commit qilma.
- 8-band (worktree va PR tugmasi): foydalanuvchi ishini o'chiradigan yoki ustidan yozadigan git amali bo'lmasin; push va PR faqat foydalanuvchi tugmani bosganda.

Oxirida:
1. docs/reports/07-<raqam>-<nom>.md: nima qilindi, buyruqlar va natija raqamlari, nima qilinmadi. UI o'zgargan bo'lsa 1440x900 va 375px skrinshot.
2. Fayllarni nomi bilan qo'sh, commit, git push -u origin <branch>, gh pr create --base main.
3. PR havolasini ayt va to'xta. Keyingi bandga o'tma.
```
