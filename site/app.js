// Three languages, and download buttons that point at the files of the latest published GitHub release.
const RELEASES = 'https://github.com/osimxon-dev/team-house/releases';
// Written by the Pages workflow at deploy time: the browser never calls the GitHub API (60 requests an hour per IP).
const LATEST = 'latest.json';

const TEXT = {
  uz: {
    page: 'TeamHouse: yuklab olish',
    title: 'Kod agentlaringiz bitta ofisda',
    lead: 'Har bir ishchi sizning papkangizda ishlaydigan haqiqiy Claude Code sessiyasi. Codex, Gemini va Antigravity ham qo‘shiladi, oddiy terminal sifatida.',
    windows: 'Windows uchun yuklash',
    linux: 'Linux uchun yuklash',
    macos: 'macOS uchun yuklash',
    checking: 'Relizlar tekshirilmoqda…',
    none: 'Hali reliz e’lon qilinmagan. Tugmalar birinchi relizdan keyin ishlaydi.',
    failed: 'Relizlarni tekshirib bo‘lmadi. Fayllarni GitHub’dagi relizlar sahifasidan oling.',
    version: 'Versiya {v}',
    needs: 'Kerak: o‘rnatilgan va kirilgan Claude Code. Ilova bepul, kodi ochiq (MIT) va kompyuteringizda ishlaydi.',
    cli: 'Terminal buyrug‘i (ixtiyoriy):',
    shot: 'TeamHouse ilovasidagi ofis: ishchilar stollarida kod yozmoqda',
    releases: 'Barcha relizlar',
    alpha: 'Alfa versiya. Windows o‘rnatuvchisi imzolanmagan.',
  },
  en: {
    page: 'TeamHouse: download',
    title: 'Your coding agents in one office',
    lead: 'Every worker is a real Claude Code session in your own folder. Codex, Gemini and Antigravity can join too, as plain terminals.',
    windows: 'Download for Windows',
    linux: 'Download for Linux',
    macos: 'Download for macOS',
    checking: 'Checking releases…',
    none: 'No release is published yet. The buttons work after the first one.',
    failed: 'Could not check the releases. Get the files from the releases page on GitHub.',
    version: 'Version {v}',
    needs:
      'You need Claude Code, installed and signed in. The app is free, open source (MIT) and runs on your computer.',
    cli: 'Terminal command (optional):',
    shot: 'The office in the TeamHouse app: workers writing code at their desks',
    releases: 'All releases',
    alpha: 'Alpha version. The Windows installer is not signed.',
  },
  ru: {
    page: 'TeamHouse: скачать',
    title: 'Ваши кодинг-агенты в одном офисе',
    lead: 'Каждый работник это настоящая сессия Claude Code в вашей папке. Codex, Gemini и Antigravity тоже подключаются, как обычные терминалы.',
    windows: 'Скачать для Windows',
    linux: 'Скачать для Linux',
    macos: 'Скачать для macOS',
    checking: 'Проверяем релизы…',
    none: 'Релиз ещё не опубликован. Кнопки заработают после первого релиза.',
    failed: 'Не удалось проверить релизы. Скачайте файлы со страницы релизов на GitHub.',
    version: 'Версия {v}',
    needs:
      'Нужен установленный Claude Code с выполненным входом. Приложение бесплатное, с открытым кодом (MIT) и работает на вашем компьютере.',
    cli: 'Команда для терминала (по желанию):',
    shot: 'Офис в приложении TeamHouse: работники пишут код за столами',
    releases: 'Все релизы',
    alpha: 'Альфа-версия. Установщик для Windows не подписан.',
  },
};

const BUTTONS = [
  { id: 'get-windows', key: 'windows', file: /-x64-setup\.exe$/ },
  { id: 'get-linux', key: 'linux', file: /-x86_64\.AppImage$/ },
  { id: 'get-macos', key: 'macos', file: /-arm64\.dmg$/ },
];

/** null while asking; then { version, urls } or { error: 'none' | 'failed' }. */
let release = null;
let lang = 'uz';

function render() {
  const t = TEXT[lang];
  document.documentElement.lang = lang;
  document.title = t.page;
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t[el.dataset.t];
  for (const el of document.querySelectorAll('[data-t-alt]')) el.alt = t[el.dataset.tAlt];
  for (const b of document.querySelectorAll('[data-lang]'))
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  for (const { id, key } of BUTTONS) {
    const a = document.getElementById(id);
    const url = release?.urls?.[id];
    a.hidden = false;
    a.textContent = t[key];
    if (url) {
      a.href = url;
      a.removeAttribute('aria-disabled');
    } else {
      a.removeAttribute('href');
      a.setAttribute('aria-disabled', 'true');
    }
  }
  const state = document.getElementById('state');
  state.textContent = !release
    ? t.checking
    : release.error
      ? t[release.error]
      : t.version.replace('{v}', release.version);
}

async function loadRelease() {
  try {
    const res = await fetch(LATEST);
    if (res.status === 404) return { error: 'none' };
    if (!res.ok) return { error: 'failed' };
    const data = await res.json();
    const urls = {};
    for (const { id, file } of BUTTONS) {
      const asset = data.assets?.find((a) => file.test(a.name));
      // Only our own release files are ever linked.
      if (asset?.browser_download_url?.startsWith(`${RELEASES}/download/`)) urls[id] = asset.browser_download_url;
    }
    return { version: String(data.tag_name), urls };
  } catch {
    return { error: 'failed' };
  }
}

function remembered() {
  try {
    return localStorage.getItem('lang');
  } catch {
    return null;
  }
}

const wanted = remembered() ?? navigator.language.slice(0, 2);
lang = wanted in TEXT ? wanted : 'en';
for (const b of document.querySelectorAll('[data-lang]')) {
  b.addEventListener('click', () => {
    lang = b.dataset.lang;
    try {
      localStorage.setItem('lang', lang);
    } catch {
      /* private mode: the choice just is not remembered */
    }
    render();
  });
}
render();
void loadRelease().then((r) => {
  release = r;
  render();
});
