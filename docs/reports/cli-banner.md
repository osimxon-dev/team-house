# TeamHouse kirish oynasi (banner)

Sana: 2026-12-15. Branch: `feat/cli-banner` (`feat/cli-providers` ustiga qo'yilgan).

## Nima qilindi

Ishchining terminali ochilganda (`teamhouse`, `teamhouse gemini`, `teamhouse attach`) avval TeamHouse'ning o'z oynasi chiqadi: piksel uy logosi, **"TeamHouse Code v<CLI versiyasi>"**, vosita va ishchi nomi (vosita o'z rangida: Claude, Codex, Gemini, Antigravity), papka, "Ctrl+] chiqadi". Uning ostida vositaning o'z ekrani davom etadi.

- Logo `banner.ts` da 12x8 piksel jadval, har belgida ikki piksel (yarim blok, 24-bit rang); rangsiz terminalda (`NO_COLOR`) oddiy blok belgilar.
- Ilova ichidagi `claude` o'z bannerini ham chizadi; uni bizniki bilan almashtirish keyingi ish (Claude'ning haqiqiy chiqishini ko'rish kerak).
- `--help` matni: ruxsat so'rovlari ilovada yoki ulangan terminalda javoblanishi aytildi.

## Tekshiruv

| Nima                                      | Natija                                                             |
| ----------------------------------------- | ------------------------------------------------------------------ |
| `pnpm typecheck`, `lint`, `knip`, `build` | 0                                                                  |
| testlar                                   | CLI 72, desktop 797 (+2 o'tkazib yuborildi), qolganlari o'tdi      |
| Haqiqiy ilova + soxta `gemini`, pty       | banner chiqdi, undan keyin vosita ekrani; chiqishda ilova to'xtadi |

## Sinalmagan

- Haqiqiy vositalar ekrani ostida birga ko'rinishi (Claude'ning o'z banneri hozircha ikkinchi marta chiqadi).
- Terminalning rang va blok belgilarni qo'llashi (24-bit rangsiz eski terminallarda logo xira bo'lishi mumkin).
