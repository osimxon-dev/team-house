# Holat (STATUS)

Asos — `main`, #249 gacha (2026-12-24). Oxirgi reliz — **1.1.0** (GitHub). Eskirgan `promptlar/`, `spikes/`, `TOMORROWS-WORK.md`, `docs/ROADMAP.md`, `docs/archive/` (#33) va eski prompt zip'lari (#35) ishchi daraxtdan olib tashlangan (git tarixida saqlanadi).
Bosqich kodlari (T, C3, C4, D2, C7, R, B, E1, K, F, E2, E3) egasining rejasidan olingan. Har birining ma'nosi pastdagi "Qolgan bosqichlar" jadvalida.

## Bosqichlar (PR #1–#36)
| Bosqich | Holat | PR | Hisobot / manba |
|---|---|---|---|
| Dizayn/maket (v2 xona, qora tema) | Tayyor | #1–#4 | `docs/design/` |
| Desktop poydevori | Tayyor | #5, #7 | `docs/reports/01-desktop.md`, `02-v2.md` |
| Spike: haqiqiy `claude` + hook | Tayyor | #9 | `docs/roadmap/00-yagona-reja.md` §3, `runtime-open-questions.md` |
| Runtime A–C, G0–G3 (chat, bitta agent) | Tayyor | #11, #15 | `runtime-A.md`, `runtime-B-C.md`, `runtime-G0-G3.md` |
| Runtime G4–G8 (jamoa taxtasi, limit, To'xtat, jurnal, doctor) | Tayyor | #17 | `runtime-G4-G8.md` |
| UI 1–3 bosqich, ofisni qayta chizish | Tayyor | #12 | `ui-A-B-C3.md`, `ui-redraw.md` |
| UI art (MetroCity qatlamlari, zonali ofis) | Kodda tayyor; **litsenziya tasdiqlanmagan**, rasmlar repoda yo'q | #16 | `ui-art.md` |
| QA/tozalash (1-raund): STATUS, baseline, maxfiylik tekshiruvi | Tayyor | #19 | `qa-next.md` |
| Ovoz V0 (lokal STT/TTS variantlari tahlili, o'lchovsiz) | Hujjat tayyor | #20 | `voice-V0.md` |
| MetroCity skrinshotlarini ishchi daraxtdan olib tashlash | Tayyor | #21 | `docs/reports/ui-assets/` |
| Runtime-next: ishonchlilik (A1–A4) va backend (B5–B8) | Tayyor (A4 yuk/40-xabar sinovisiz) | #22 | `runtime-next.md` |
| UI-next: ruxsatlar, o'zgarishlar, limit, doctor, muharrir dizayni, chat paneli, reja kartasi | Tayyor (demo/unit) | #23, #24 | `ui-next.md`, `docs/design/editor.md` |
| Qadoqlash: Linux AppImage, `release.yml`, README, `install.md`, toza/haqiqiy profil sinovi | Tayyor (Linux) | #25, #26 | `release-next.md` |
| MIT litsenziyasi | Tayyor | #27, #32 | `LICENSE` |
| **T** Quickfix T1–T6: `default` ruxsat rejimi, papka tanlash, aniq xatolar, terminal ranglari, jurnal, `0.1.0` | Tayyor | #28 | `quickfix.md` |
| T4 davomi: production CSP `style-src 'unsafe-inline'`, terminal ranglari yig'ilgan ilovada ko'rinadi | Tayyor | #29 | `terminal-csp.md` |
| `AGENTS.md` (agentlar uchun qoidalar) | Tayyor | #30 | `AGENTS.md` |
| Ishga tushishdan oldingi savol (papkaga ishonch, birinchi ishga tushirish) UI'da ko'rinadi | Tayyor (toza HOME'dagi birinchi ishga tushirish ekrani haqiqiyda sinalmagan) | #31 | `startup-prompt.md` |
| **K** Tozalash: eski fayllar, CI'da `pnpm -r run test`, STATUS | Tayyor | #33 | `cleanup.md` |
| **C7** Limit: 5 soatlik va haftalik oyna, qayta tiklanish vaqti | Tayyor (demo/unit; haqiqiy `claude` bilan sinalmagan) | #34 | `limits.md` |
| `STATUS.md` tozalash, eski prompt zip'larini olib tashlash | Tayyor | #35, #36 | shu fayl |

PR #6 (zaxira), #8, #10, #13, #18 hujjat/zaxira; #14 yopilgan (birlashtirilmagan).

## Bosqichlar (PR #37–#92)
| Bosqich | Holat | PR | Hisobot / manba |
|---|---|---|---|
| `STATUS.md` (#34–#36 qo'shildi) | Tayyor | #37 | shu fayl |
| **C3** birinchi ochilish ekrani, **C4** maxfiylik matni, **D2** terminal alohida tabda | Tayyor | #38 | `ui-c3-c4-d2.md` |
| Repo: community fayllar, CI, CHANGELOG, CoC, gitleaks; Dependabot yangilashlari | Tayyor | #39, #45; #40–#44, #58 | `CHANGELOG.md` |
| **R** Nom: Olam → AgentLounge | Tayyor | #46 | `rename.md`, `docs/adr/0011-name-agentlounge.md` |
| Hujjatlar: to'liq tuzilgan hujjatlar (P6), docs-d, MetroCity izohi | Tayyor | #47, #50, #52 | `docs-d.md`, `LICENSES.md` |
| **P3** Renderer mavzuli papkalarga bo'lindi (hech bir fayl 200 qatordan uzun emas) | Tayyor | #48 | `ui-split.md` |
| Testlar: paketlar, e2e (Electron + Playwright), main/preload, renderer, beqaror chat testi | Tayyor | #49, #56, #65, #66, #69 | `tests-packages.md`, `e2e.md`, `tests-main.md`, `tests-renderer.md`, `flaky-chat-test.md` |
| **P1b** ESLint, Prettier, knip, lint CI | Tayyor | #57 | `lint-p1b.md` |
| Worker tuzatishlari (toSpeech, metered) | Tayyor | #51 | `worker-fixes.md` |
| Tizim chat xabarlari uch tilda; "papka" so'zi | Tayyor | #53, #54 | `chat-i18n.md` |
| Ish stoli bildirishnomalari, ovozli signallar, main tuzatishlari | Tayyor | #55, #63, #67 | `notifications.md`, `sounds.md`, `main-fixes.md` |
| Ofis: terminal sessiyalari mehmon sifatida, sub-agentlar, oshxona va dam olish xonasi, mushuk, dizayn 2 | Tayyor | #59, #61, #72, #74 | `external-sessions.md`, `subagents.md`, `office-rooms.md`, `design-pass2.md` |
| Vaqt chizig'i paneli | Tayyor | #60, #62 | `timeline.md` |
| `Bash` bilan o'zgargan fayllar O'zgarishlar panelida | Tayyor | #64 | `bash-changes.md` |
| Release metama'lumoti: ikonka, `desktopName` | Tayyor | #68 | `release-prep.md` |
| Limit paneli (piksel krujkalar) va raqamlar tuzatishi | Tayyor | #70, #87 | `limit-panel.md`, `limits-fix.md` |
| Boshlanishda bo'sh ofis, Tarix, menyudan "Boshlash ekrani" | Tayyor | #71 | `b-fixes.md` |
| Umumiy vazifani ishchilar bo'lishadi (`team_claim_topic`) | Tayyor | #73 | `team-negotiate.md` |
| **G** CLI: reja, `teamhouse` CLI va lokal API, profil yo'li, Linux/macOS/Windows binarlari | Tayyor | #75, #76, #79, #84 | `cli-plan.md`, `cli.md`, `cli-path.md`, `cli-platforms.md` |
| **G** Ovoz: bosib turib gapirish (PTT), Vosk | Tayyor | #77, #78, #83 | `voice-input.md`, `ptt-plan.md`, `ptt.md` |
| Chat uchinchi tab (Ofis, Terminal, Chat) | Tayyor | #80, #81 | `layout-chat.md`, `chat-tab.md` |
| **R2** Nom: AgentLounge → TeamHouse | Tayyor | #82 | `rename-teamhouse.md`, `docs/adr/0012-name-teamhouse.md` |
| Dizayn: unslop va polish | Tayyor | #85, #91 | `unslop.md`, `unslop-polish.md` |
| README: yuklab olish, o'rnatish, ishlatish | Tayyor | #86 | `README.md` |
| Ishchilar Codex, Gemini, Antigravity bilan ham ishlaydi | Tayyor (haqiqiy CLI'lar bilan sinalmagan) | #88 | PR tavsifi |
| Worker shartnoma tiplari `packages/worker-contracts` ga | Tayyor | #89 | PR tavsifi |
| Provayder belgisi (har ishchida qaysi AI) | Tayyor (demo) | #90 | `provider-badges.md` |
| "Personaj" tanlovi ofisda ko'rinadi | Tayyor (demo) | #92 | `sprite-choice.md` |

## Bosqichlar (PR #93–#101)
| Bosqich | Holat | PR | Hisobot / manba |
|---|---|---|---|
| Eski nomlar, hisobotlardagi test yorliqlari, STATUS | Tayyor | #93 | PR tavsifi |
| Chap chetdagi amber chiziqlar olib tashlandi (ishchi hover, Reja kartasi, hook izohi) | Tayyor (demo) | #94 | `agent-row-hover.md` |
| Ofis: ishchi oshxonadan stakan bilan qaytadi | Tayyor (demo) | #95 | `office-life.md` |
| README: `npm install -g teamhouse` | Tayyor | #96 | `README.md` |
| **E3** Windows x64 o'rnatuvchisi: CI'da yig'iladi, o'rnatiladi, ilova ochiladi va `teamhouse status` ga javob beradi | Tayyor CI'da; **haqiqiy Windows kompyuterida va haqiqiy `claude` bilan sinalmagan** | #97 | `windows-build.md` |
| `teamhouse` interaktiv terminal (guruh chati), ilova API'sida `/v1/chat` | Tayyor (haqiqiy ishchisiz) | #98 | `cli-shell.md` |
| `teamhouse` oynasiz: ilova `--background` bilan ishga tushadi, `/quit` da to'xtaydi | Tayyor (haqiqiy ishchisiz) | #99 | `cli-background.md` |
| Yuklab olish sahifasi (`site/`, GitHub Pages) | Tayyor, Pages yoqilgan, sayt ishlayapti (`osimxon-dev.github.io/team-house/`); yuklash tugmalari v0.4.0 publish bo'lgach ishlaydi | #100 | `download-page.md` |
| Terminal toza ochiladi, tarix `/history` bilan | Tayyor | #101 | `cli-clean-start.md` |

**PR #102–#111 birlashtirilgan:** `teamhouse` papkada `claude` kabi ishchi terminaliga ulanadi (`Ctrl+]` chiqadi; ulangan ishchida ruxsat so'rovi ilovada ushlab turilmaydi, xavfsizlik qarori, `cli-attach.md`); `teamhouse office`, `teamhouse claude|agy|codex|gemini [papka]`, TeamHouse banneri, Claude kirish oynasi "TeamHouse Code" (`apps/cli/src/rewrite.ts`), README uch bo'limga bo'lindi (#109). Soxta `claude` bilan sinalgan, haqiqiy `claude` bilan yo'q.

## PR #112–#179

| Yo‘nalish | `main` holati |
| --- | --- |
| CLI va platformalar | macOS arm64 DMG, Linux AppImage va Windows x64 o‘rnatuvchisi. Linux CLI orqali o‘rnatish va yangilash bor (#114, #147, #149, #162). |
| Ishchilar va ish joylari | Rollar uchun model tanlash, tejash rejimi, tayyor jamoalar, alohida Git worktree va PR ochish (#120–#124, #134, #136, #145). |
| Provayderlar va ofis | Add worker Claude Code, Codex CLI, Gemini CLI va Antigravity’ni taklif qiladi. Har provayderning sakkizta personaji bor. Jamoaviy vositalar Claude’da (#151, #153, #169, #171–#172). |
| Chat va til | Inglizcha interfeys. Ovozni kiritish tili alohida. Ilova ishga tushganda oldingi chat o‘chiriladi (#155, #166–#167, #170). |
| Barqarorlik | Vazifa taqsimoti va chat imkoniyatlari tekshiriladi. Qoralama bekor qilinadi. Parallel ishchi limiti saqlanadi. Worktree ishlamasa rozilik so‘raladi. Open PR tasdiqlangan commitni yuboradi (#174–#179). |

## PR #180–#216 (0.7.0–1.1.0)

| Yo‘nalish | Holat |
| --- | --- |
| Reja va chat | Reja kartasida ijrochi, bog‘liqlik va natija; bekor qilish; chat va reja eksporti; `@ism` (#176, #180–#188, #192). |
| Jamoa | Codex va Gemini MCP orqali chat va vazifalarni oladi; kod tekshiruvi; papka presetlari (#190–#194). |
| Ofis | Stol va mebelni sichqoncha yoki klaviatura bilan ko‘chirish, bo‘sh stolni yig‘ishtirish, rasmli tanlovlar (#195, #200–#203). |
| UI tuzatishlari | Ishchi bo‘yicha inspektor, terminal qatori, menyu rasmlari, Stop tasdig‘i, 24 soatlik vaqt (#186, #204–#214). |

## PR #217–#249 (1.1.0 dan keyin, hali relizga chiqmagan)

| Yo‘nalish | Holat |
| --- | --- |
| Ruxsat va savollar | So‘rovda butun buyruq ko‘rinadi; savol va reja ushlab turilmaydi; API xatosi holati (#219–#221). |
| Barqarorlik | Oyna o‘lchami, chiqishdan oldin so‘rash, takrorlanmas ismlar, Stop, worktree tozalash, jurnal (#223–#230). |
| CLI | `teamhouse stop`, uzilgan yuklashni davom ettirish, bo‘sh joyli ismlar (#231–#233). |
| Chat va bildirishnoma | Kod bloklari, `Enter` yuboradi, `@` ro‘yxati, ish tugaganini aytish, bosilganda kerakli joy (#234–#236, #245, #249). |
| Ko‘rinish | Tor oynada sarlavha, stollar ostidagi yozuvlar, inglizcha demo (#238, #240, #241). |
| Testlar va hujjatlar | Beqaror testlar, CI’da macOS, qo‘llanma uch tilda, ishlab chiquvchi hujjatlari (#217, #218, #225, #237, #239, #242–#244, #246, #247). |

Hech biri haqiqiy Claude/Codex/Gemini sessiyasi bilan sinalmagan: soxta dasturlar bilan (unit va e2e) tekshirilgan. Ro‘yxat: `CHANGELOG.md`, “Unreleased”.

## Qolgan bosqichlar (egasining rejasi bo'yicha, tartib bilan)
| Kod | Mazmuni | Kim | Holat |
|---|---|---|---|
| C3 | Birinchi ochilish ekrani: Claude o'rnatilgan, kirilgan, papka tanlash | UI | Tayyor (#38) |
| C4 | Maxfiylik matni: README, `install.md` va ilovadagi "Ma'lumot" | UI + Release | Tayyor (#38) |
| D2 | Terminal alohida tabda, to'liq balandlikda ("Ofis", "Chat", "Terminal") | UI | Tayyor (#38, #81) |
| R | Nom: Olam → AgentLounge (paketlar, `productName`, userData, baza, jurnal, localStorage va `OLAM_*` ko'chirish) | Alohida agent | Tayyor (#46; `docs/reports/rename.md`) |
| R2 | Nom: AgentLounge → TeamHouse (paketlar, `productName`, `teamhouse` CLI, `TEAMHOUSE_*`, profil nusxalash) | Runtime + UI | Tayyor (#82; `docs/reports/rename-teamhouse.md`, `docs/adr/0012-name-teamhouse.md`) |
| B | Haqiqiy sinov: AppImage, papka tanlash, ruxsat, qaytarish, qayta ochish, chat va reja | Egasi | Ochiq: 1.1.0 AppImage soxta `claude` bilan ochilib tekshirilgan, haqiqiy sessiya bilan yo‘q |
| E1 | Teg, npm va release | Egasi, Release tekshiradi | GitHub’da `v1.1.0` e’lon qilingan (2026-12-24). npm’da 1.1.0 hali chiqmagan: `npm login` kerak (`docs/development/release.md`) |
| F | Yuk sinovi: 3 ishchi, RSS, tsikl va 40 xabar limiti | Runtime, egasi ruxsati bilan | Boshlanmagan |
| E2 | Litsenziyali art to'plami | UI, egasi to'plamni tanlaydi | Egasi qarori kutilmoqda |
| E3 | Windows va macOS build (imzosiz) | Release | Windows o‘rnatuvchisi va macOS arm64 DMG yig‘iladi (#97, #114). Haqiqiy qurilmada sinov ochiq. CLI binarlari uch platformada (#84) |
| G | CLI (`npx teamhouse`), ofis muharriri, ovoz | — | CLI tayyor (#76, #84, #98–#111, #231–#233), ovoz PTT tayyor (#83), ofis muharriri tayyor (#195, #200–#203) |

**Hisobotlardagi ochiq texnik bandlar:**
- Haqiqiy `claude` / Electron sinovlari (egasi ruxsati bilan): A4 yuk (`runtime-next.md`), UI orqali real chat/reja, ruxsat rad/timeout (`ui-next.md`), native papka dialogi (`quickfix.md` T2), C7 da haqiqiy `resets_at` (`limits.md`).
- ~~O'zgarishlar ro'yxati `Bash` orqali qilingan tahrirlarni ko'rmaydi~~: #64 da tuzatildi.
- ~~Main'dan keladigan tizim chat qatorlari inglizcha~~: #53 da uch tilga o'tkazildi.
- Codex, Gemini, Antigravity ishchilari haqiqiy CLI'lar bilan sinalmagan (#88, #90).
- "Personaj" tanlovi ishlaganidan keyin, eski standart (`worker-1`) bilan saqlangan ishchilar Tarixdan qayta ochilganda bir xil ko'rinadi (`sprite-choice.md`).
- Ochiq (yorug') tema #91 polishida ko'zdan kechirilmagan (`unslop-polish.md`).
- Windows: ConPTY terminal chiqishini o'zgartiradi, ishchining tayyorligini va "ishonasizmi" savolini aniqlash boshqacha ishlashi mumkin; Git Bash yo'q kompyuterda status line (limit); `codex`, `gemini`, `agy`; ovoz (libvosk faqat Linux) (`windows-build.md`).
- Linux AppImage ichiga `libvosk` qo‘shildi (#138).
- `TEAMHOUSE_USER_DATA` bo'sh papkaga berilsa ham, ilova eski `@agentlounge` profilini nusxalaydi (`legacy.ts`): sinov profillarida foydalanuvchi ma'lumoti paydo bo'ladi (`cli-shell.md`).

## Oxirgi tekshiruv (2026-12-24, #246 branch’i)
Hammasi o‘tdi: `apps/desktop` 903 (2 tasi o‘tkazib yuborilgan), `apps/worker` 125, `packages/world` 139, `packages/shared` 110, `apps/cli` 102. e2e, lint, AppImage va Windows o‘rnatuvchisi har PR’da CI’da.

## Tarixiy tekshiruv (2026-12-15, `main` @ `d99872e`)
`pnpm -r --workspace-concurrency=1 run test` → exit 0:
- `apps/desktop`: 785 o'tdi, 2 o'tkazib yuborilgan (`test/real.test.ts`, `TEAMHOUSE_REAL=1` talab qiladi)
- `apps/worker`: 125
- `packages/world`: 116
- `packages/shared`: 105
- `apps/cli`: 52
- `packages/tokens`: 5 (har temada 84 juft WCAG AA)
- **Jami vitest:** 1188 o'tgan, 2 o'tkazib yuborilgan.

GitHub CI (#99 va #100): typecheck & test, e2e, eslint/prettier/knip, gitleaks, AppImage va Windows o'rnatuvchisi build, CLI binarlari (ubuntu, windows, macos) o'tgan.

## Egasi qarorlari
**Qabul qilingan:**
- Ishchilar ruxsat rejimi: `default` (T1). `manual` ga hozircha o'tilmaydi (2026-12-05).
- Palitra: amber (iliq).
- Litsenziya: MIT.
- Repo tarixi o'zgartirilmaydi; skrinshotlar hozirgi nusxadan olib tashlangan (#21).
- Nom: TeamHouse (R bandi). Nomga "Claude" so'zi qo'shilmaydi.
- Production CSP: `style-src 'self' 'unsafe-inline'`, xterm ranglari uchun (#29). Bu `docs/roadmap/next/02-ui.md` 5-banddagi "Production CSP o'zgarmasin" qoidasini almashtiradi. `docs/CONTRACT.md` §5 dagi "qat'iy CSP" so'zi o'zgartirilmagan; unga istisno yozish egasiga qoldi.

**Hali javobsiz:**
- Terminal ulangan ishchida ruxsat so'rovini terminalning o'zida javoblash (#102): kod tayyor, egasi qabul qilishi kerak.
- Ishlatilmaydigan “mehmon” kodi (#166 dan beri: `apps/desktop/src/main/external/`, `renderer/panels/guest.ts`, `renderer/agents/guests.ts` dagi qator, `packages/world` dagi xira chizish) o‘chirilsinmi.
- Ruxsat so‘rovida “shu sessiya uchun ruxsat” tugmasi kerakmi (Claude buni taklif qiladi, TeamHouse hozir faqat bir martalik ruxsat beradi).
- Art to'plami (E2): MetroCity litsenziyasi yoki boshqa to'plam.
- "Suv ostidagi stansiya" mavzusi (`docs/roadmap/next/00-umumiy.md`).
- `LICENSES.md` endi ixtiyoriy MetroCity prototip qatlamini tushuntiradi (repoda va rasmiy build'da yo'q, `.gitignore` da). Tashqi art to'plamini rasmiy qo'shish E2 qaroriga bog'liq.

## Eslatma: shu faylni kim o'zgartiradi
Bir vaqtda faqat bitta agent. #33/#35/#36 da ikki branch shu faylni parallel o'zgartirgani uchun ikki nusxa qo'shilib ketgan edi.
