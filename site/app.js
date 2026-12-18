// Three languages, and download buttons that point at the files of the latest published GitHub release.
const RELEASES = 'https://github.com/osimxon-dev/team-house/releases';
// Written by the Pages workflow at deploy time: the browser never calls the GitHub API (60 requests an hour per IP).
const LATEST = 'latest.json';

const TEXT = {
  uz: {
    page: 'TeamHouse: AI dasturchilar ofisi',
    lead: 'AI dasturchilaringiz uchun piksel ofis. Claude Code, Codex, Gemini va Antigravity yonma-yon ishlaydi, siz esa kim nima qilayotganini ko‘rib turasiz.',
    more: 'Boshqa tizimlar',
    people: 'To‘rt ishchi: biri qo‘l silkiyapti, ikkitasi noutbuk ushlab turibdi',
    inside: 'Jamoangiz ish ustida',
    needs:
      'Kerak: kamida bitta o‘rnatilgan va kirilgan AI vosita. Ilova bepul, kodi ochiq (MIT) va kompyuteringizda ishlaydi.',
    cli: 'Linux’da terminaldan:',
    alpha: 'Alfa versiya. Windows va macOS o‘rnatuvchilari imzolanmagan.',
    windows: 'Windows uchun yuklash',
    linux: 'Linux uchun yuklash',
    macos: 'macOS uchun yuklash',
    checking: 'Relizlar tekshirilmoqda…',
    none: 'Hali reliz e’lon qilinmagan.',
    failed: 'Relizlarni tekshirib bo‘lmadi. Fayllar: ••• → Barcha relizlar.',
    releases: 'Barcha relizlar',
    shot: 'TeamHouse ilovasidagi ofis: ishchilar stollarida kod yozmoqda',
  },
  en: {
    page: 'TeamHouse: an office for AI coders',
    lead: 'A pixel office for your AI coders. Claude Code, Codex, Gemini and Antigravity work side by side, and you see who is doing what.',
    more: 'Other systems',
    people: 'Four workers: one waves, two hold laptops',
    inside: 'Your team at work',
    needs:
      'You need at least one AI tool, installed and signed in. The app is free, open source (MIT) and runs on your computer.',
    cli: 'On Linux, from a terminal:',
    alpha: 'Alpha version. The Windows and macOS installers are not signed.',
    windows: 'Download for Windows',
    linux: 'Download for Linux',
    macos: 'Download for macOS',
    checking: 'Checking releases…',
    none: 'No release is published yet.',
    failed: 'Could not check the releases. Files: ••• → All releases.',
    releases: 'All releases',
    shot: 'The office in the TeamHouse app: workers writing code at their desks',
  },
  ru: {
    page: 'TeamHouse: офис для ИИ-разработчиков',
    lead: 'Пиксельный офис для ваших ИИ-разработчиков. Claude Code, Codex, Gemini и Antigravity работают рядом, а вы видите, кто чем занят.',
    more: 'Другие системы',
    people: 'Четыре работника: один машет рукой, двое держат ноутбуки',
    inside: 'Ваша команда за работой',
    needs:
      'Нужен хотя бы один установленный ИИ-инструмент с выполненным входом. Приложение бесплатное, с открытым кодом (MIT) и работает на вашем компьютере.',
    cli: 'В Linux из терминала:',
    alpha: 'Альфа-версия. Установщики для Windows и macOS не подписаны.',
    windows: 'Скачать для Windows',
    linux: 'Скачать для Linux',
    macos: 'Скачать для macOS',
    checking: 'Проверяем релизы…',
    none: 'Релиз ещё не опубликован.',
    failed: 'Не удалось проверить релизы. Файлы: ••• → Все релизы.',
    releases: 'Все релизы',
    shot: 'Офис в приложении TeamHouse: работники пишут код за столами',
  },
};

const SYSTEMS = [
  { key: 'windows', file: /-x64-setup\.exe$/, is: /Win/ },
  { key: 'linux', file: /-x86_64\.AppImage$/, is: /Linux|X11/ },
  { key: 'macos', file: /-arm64\.dmg$/, is: /Mac/ },
];

/** The visitor's own system first: it gets the big button, the others go behind the dots. Phones get Windows first. */
function ordered() {
  const ua = navigator.userAgent;
  const own = /Android|iPhone|iPad/.test(ua) ? undefined : SYSTEMS.find((s) => s.is.test(ua));
  return own ? [own, ...SYSTEMS.filter((s) => s !== own)] : SYSTEMS;
}
const BUTTONS = ordered().map((s, i) => ({ ...s, id: `get-${i}` }));

/** null while asking; then { version, urls } or { error: 'none' | 'failed' }. */
let release = null;
let lang = 'uz';

function render() {
  const t = TEXT[lang];
  document.documentElement.lang = lang;
  document.title = t.page;
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t[el.dataset.t];
  for (const el of document.querySelectorAll('[data-t-alt]')) el.alt = t[el.dataset.tAlt];
  for (const el of document.querySelectorAll('[data-t-label]')) el.setAttribute('aria-label', t[el.dataset.tLabel]);
  for (const b of document.querySelectorAll('[data-lang]'))
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  for (const { id, key } of BUTTONS) {
    const a = document.getElementById(id);
    const url = release?.urls?.[id];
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
  state.textContent = !release ? t.checking : release.error ? t[release.error] : release.version;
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
// The dots menu closes like a menu: Escape, or a click anywhere else.
const more = document.getElementById('more');
document.addEventListener('click', (e) => {
  if (!more.contains(e.target)) more.open = false;
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !more.open) return;
  more.open = false;
  more.querySelector('summary').focus();
});
render();
void loadRelease().then((r) => {
  release = r;
  render();
});
