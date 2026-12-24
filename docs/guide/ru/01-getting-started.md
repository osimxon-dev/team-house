# 01. Начало работы

TeamHouse запускает нескольких ИИ-помощников программиста в одном пиксельном офисе. Каждый из них (**работник**) — настоящая терминальная программа в папке вашего проекта: Claude Code, Codex CLI, Gemini CLI или Antigravity (`agy`).

> **Статус:** альфа. Есть сборки для Linux (AppImage), Windows (установщик) и macOS на Apple Silicon (DMG). Сборки для Windows и macOS ещё не проверялись на настоящих компьютерах.

## Что нужно

1. Хотя бы одна из ИИ-программ, установленная и с выполненным входом. Для Claude Code: в терминале работает `claude --version`, а `claude auth status` показывает `"loggedIn": true`.
2. Linux x86_64, Windows 10 или новее (x64) или macOS на Apple Silicon.

TeamHouse не даёт ни аккаунта, ни ключа API. Каждая программа работает с вашим аккаунтом и расходует ваш лимит.

## Установка

В Linux, с Node.js 22.18 или новее:

```bash
npm install -g teamhouse
teamhouse install    # скачивает приложение, проверяет его и кладёт в ~/Applications
teamhouse open
```

Без Node, а также в Windows и macOS возьмите файл для своей системы на [странице загрузки](https://osimxon-dev.github.io/team-house/). Шаги для каждой системы, контрольные суммы и обновление описаны в [README](../../../README.md#install) (на английском).

## Первый запуск

В окне **Getting started** три шага:

1. **Claude Code is installed** (Claude Code установлен) и
2. **Claude Code is signed in** (вход выполнен) проверяются сами. Они важны только для работников Claude. Если вы что-то исправили, нажмите **Check again**.
3. **Choose a project folder** (выбор папки проекта): нажмите **Add worker** ([02](02-workers.md)).

**Later** закрывает окно. Открыть его снова: меню **⋯** → **Getting started**.

## Что где находится

- **Верхняя строка:** сколько осталось от лимита Claude ([07](07-limits.md)), **Saving**, **Add worker** и меню **⋯**. **Stop worker** появляется, когда выбран работник.
- **Office:** работники за своими столами ([03](03-office.md)).
- **Terminal:** терминал выбранного работника ([08](08-terminal.md)).
- **Chat:** список работников, командный чат и план ([04](04-chat.md)).
- **Меню ⋯:** Changes ([06](06-changes.md)), Timeline (события), Usage ([07](07-limits.md)), History ([02](02-workers.md)), Getting started, System check ([09](09-troubleshooting.md)), Settings (настройки) и About.

Само приложение на английском, поэтому названия кнопок здесь тоже на английском.

## Конфиденциальность и где лежат данные

- Сам TeamHouse никуда ничего не отправляет: ни телеметрии, ни автоматических обновлений.
- Работники — официальные программы. Ваши запросы, сообщения чата и прочитанные ими файлы уходят компании этой программы, как и при работе в терминале.
- Список работников, чат и журнал остаются на вашем компьютере. Linux: `~/.config/@teamhouse/desktop/`, macOS: `~/Library/Application Support/@teamhouse/desktop/`, Windows: `%APPDATA%\@teamhouse\desktop\`.
- Командный чат при каждом запуске начинается пустым. Чтобы сохранить его, сначала нажмите **Export chat**.
