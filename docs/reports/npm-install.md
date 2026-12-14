# README: CLI'ni npm orqali o'rnatish

Sana: 2026-12-14. Branch: `docs/npm-install`.

## Nima qilindi

`teamhouse@0.1.0` npm'ga chiqdi (paketni loyiha egasi o'zi publish qildi). `README.md` ning CLI bo'limiga `npm install -g teamhouse` qo'shildi.
Relizdagi zip orqali o'rnatish "Node'siz" variant sifatida qoldi.

## Tekshiruv

| Buyruq                                                   | Natija                    |
| -------------------------------------------------------- | ------------------------- |
| `npm view teamhouse version`                             | `0.1.0`                   |
| `npm install --prefix <bo'sh papka> teamhouse@0.1.0`     | 1 paket o'rnatildi        |
| `teamhouse --help` (o'sha papkadan)                      | buyruqlar ro'yxati chiqdi |
| `prettier --check README.md docs/reports/npm-install.md` | toza                      |

## Nima qilinmadi

- `npm install -g` (global) sinalmadi: kompyuterdagi mavjud `teamhouse` buyrug'iga tegmaslik uchun.
- macOS va Windows'da sinalmadi.
- npm'dagi paket README'si va `homepage` hali eski `agents-workspace` nomiga ishora qiladi (GitHub yo'naltiradi). Keyingi versiyada tuzatish kerak.
