// A small office to play with: call workers to their desks, give them tasks, answer when one asks for permission.
// Nothing here is real work; it shows how the app feels. Texts follow the language that app.js sets on <html lang>.
const OFFICE = {
  uz: {
    label: 'O‘ynab ko‘rish uchun kichik ofis',
    title: 'Sinab ko‘ring',
    call: 'Ishchi chaqiring',
    give: 'Vazifa bering',
    tasks: ['Tugmani tuzat', 'Test yoz', 'README yoz'],
    hello: 'Salom! Vazifa bering',
    working: 'Ishlayapti…',
    ask: 'npm test ishlatsam maylimi?',
    yes: 'Ha',
    no: 'Yo‘q',
    stopped: 'Xo‘p, to‘xtadim',
    done: 'Tayyor!',
    tip: 'Meni bosding 🙂',
    board: 'Bajarildi',
    nobody: 'Avval ishchi chaqiring',
    busy: 'Hamma band. Yana bir ishchi chaqiring',
    full: 'Hamma band, biroz kuting',
    count: (n, w) => `${n} ishchi · ${w} ishlayapti`,
  },
  en: {
    label: 'A small office to play with',
    title: 'Try it',
    call: 'Call a worker',
    give: 'Give a task',
    tasks: ['Fix the button', 'Write tests', 'Write the README'],
    hello: 'Hi! Give me a task',
    working: 'Working…',
    ask: 'May I run npm test?',
    yes: 'Yes',
    no: 'No',
    stopped: 'OK, I stopped',
    done: 'Done!',
    tip: 'You clicked me 🙂',
    board: 'Done',
    nobody: 'Call a worker first',
    busy: 'Everyone is busy. Call one more worker',
    full: 'Everyone is busy, wait a moment',
    count: (n, w) => `${n} ${n === 1 ? 'worker' : 'workers'} · ${w} working`,
  },
  ru: {
    label: 'Маленький офис, с которым можно поиграть',
    title: 'Попробуйте',
    call: 'Позовите работника',
    give: 'Дайте задачу',
    tasks: ['Почини кнопку', 'Напиши тесты', 'Напиши README'],
    hello: 'Привет! Дайте задачу',
    working: 'Работаю…',
    ask: 'Можно запустить npm test?',
    yes: 'Да',
    no: 'Нет',
    stopped: 'Хорошо, остановился',
    done: 'Готово!',
    tip: 'Вы нажали на меня 🙂',
    board: 'Готово',
    nobody: 'Сначала позовите работника',
    busy: 'Все заняты. Позовите ещё одного',
    full: 'Все заняты, подождите немного',
    count: (n, w) => `Работников: ${n} · заняты: ${w}`,
  },
};

/** The tools in the app's colours. Only Claude reports permission requests to TeamHouse, so only Claude asks here. */
const TOOLS = [
  { name: 'Claude Code', who: 'mia', color: '#e8b454', asks: true },
  { name: 'Codex', who: 'noa', color: '#f1ede6' },
  { name: 'Gemini', who: 'luna', color: '#7aa7ff' },
  { name: 'Antigravity', who: 'amir', color: '#6fd3a6' },
];
const STEP_MS = 1700; // a task is two steps; Claude asks between them

const make = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  if (tag === 'button') el.type = 'button';
  return el;
};

function openOffice(root) {
  const words = () => OFFICE[document.documentElement.lang] ?? OFFICE.en;
  const count = make('span', 'office-count');
  const title = make('strong');
  const bar = make('div', 'office-bar');
  bar.append(title, count);
  const notes = make('div', 'notes');
  const boardTitle = make('span');
  const board = make('div', 'board');
  board.append(boardTitle, notes);
  const seats = make('div', 'seats');
  const room = make('div', 'office-room');
  room.append(board, seats);
  const callLabel = make('span', 'office-label');
  const giveLabel = make('span', 'office-label');
  const callRow = make('div', 'office-row');
  const giveRow = make('div', 'office-row');
  callRow.append(callLabel);
  giveRow.append(giveLabel);
  const hint = make('p', 'office-hint');
  hint.setAttribute('role', 'status');
  const tools = make('div', 'office-tools');
  tools.append(callRow, giveRow, hint);
  root.append(bar, room, tools);

  const workers = TOOLS.map((tool) => {
    const seat = make('div', 'seat');
    seat.style.setProperty('--tool', tool.color);
    const bubble = make('div', 'bubble');
    const body = make('button', 'sit');
    body.append(make('span', `who ${tool.who}`));
    body.setAttribute('aria-label', tool.name);
    const cover = make('span', 'cover');
    cover.append(body);
    seat.append(bubble, cover, make('span', 'desk'), make('span', 'plate', tool.name));
    seats.append(seat);
    const chip = make('button', 'chip', tool.name);
    chip.style.setProperty('--tool', tool.color);
    callRow.append(chip);
    const w = { tool, seat, bubble, chip, body, state: 'away', task: 0, timer: 0 };
    chip.addEventListener('click', () => (w.state === 'away' ? arrive(w) : leave(w)));
    body.addEventListener('click', () => {
      if (w.state === 'idle') say(w, 'tip');
    });
    return w;
  });
  const taskChips = [0, 1, 2].map((i) => {
    const chip = make('button', 'chip task');
    chip.addEventListener('click', () => give(i));
    giveRow.append(chip);
    return chip;
  });

  /** What a worker's bubble says now; kept as a key, so a language switch changes it too. */
  function say(w, key) {
    w.says = key;
    draw(w);
    clearTimeout(w.hush);
    if (key === 'tip' || key === 'done' || key === 'stopped')
      w.hush = setTimeout(() => {
        w.says = '';
        draw(w);
      }, 2200);
  }
  function draw(w) {
    const t = words();
    w.seat.dataset.state = w.state;
    w.chip.setAttribute('aria-pressed', String(w.state !== 'away'));
    w.body.tabIndex = w.state === 'away' ? -1 : 0;
    w.bubble.hidden = !w.says || w.state === 'away';
    w.bubble.replaceChildren();
    if (w.bubble.hidden) return;
    w.bubble.append(make('span', '', t[w.says]));
    if (w.says === 'working') w.bubble.append(make('small', '', t.tasks[w.task]), make('i', 'progress'));
    if (w.says === 'ask') {
      const yes = make('button', 'yes', t.yes);
      const no = make('button', '', t.no);
      yes.addEventListener('click', () => finishIn(w));
      no.addEventListener('click', () => {
        w.state = 'idle';
        hint.textContent = '';
        say(w, 'stopped');
        drawAll();
      });
      const row = make('span', 'answers');
      row.append(yes, no);
      w.bubble.append(row);
    }
  }
  function drawAll() {
    const here = workers.filter((w) => w.state !== 'away');
    const busy = here.filter((w) => w.state === 'busy' || w.state === 'ask');
    count.textContent = words().count(here.length, busy.length);
    // As in the app: the line takes the colours of the tools at work.
    const colors = here.length ? here.map((w) => w.tool.color) : [TOOLS[0].color];
    bar.style.setProperty('--mix', `linear-gradient(90deg, ${[...colors, colors.at(-1)].join(', ')})`);
  }
  function arrive(w) {
    w.state = 'idle';
    hint.textContent = '';
    say(w, 'hello');
    drawAll();
  }
  function leave(w) {
    clearTimeout(w.timer);
    w.state = 'away';
    w.says = '';
    draw(w);
    drawAll();
  }
  function give(i) {
    const w = workers.find((one) => one.state === 'idle');
    if (!w) {
      const here = workers.filter((one) => one.state !== 'away').length;
      hint.textContent = words()[here === 0 ? 'nobody' : here < workers.length ? 'busy' : 'full'];
      return;
    }
    hint.textContent = '';
    w.task = i;
    w.state = 'busy';
    say(w, 'working');
    drawAll();
    w.timer = setTimeout(() => {
      if (!w.tool.asks) return finishIn(w);
      w.state = 'ask';
      say(w, 'ask');
    }, STEP_MS);
  }
  function finishIn(w) {
    w.state = 'busy';
    say(w, 'working');
    w.timer = setTimeout(() => {
      w.state = 'idle';
      hint.textContent = '';
      say(w, 'done');
      const note = make('span', 'note');
      note.style.setProperty('--tool', w.tool.color);
      note.title = words().tasks[w.task];
      notes.append(note);
      if (notes.childElementCount > 12) notes.firstElementChild.remove();
      drawAll();
    }, STEP_MS);
  }

  function relabel() {
    const t = words();
    root.setAttribute('aria-label', t.label);
    title.textContent = t.title;
    callLabel.textContent = t.call;
    giveLabel.textContent = t.give;
    boardTitle.textContent = t.board;
    hint.textContent = '';
    taskChips.forEach((chip, i) => (chip.textContent = t.tasks[i]));
    workers.forEach(draw);
    drawAll();
  }
  new MutationObserver(relabel).observe(document.documentElement, { attributeFilter: ['lang'] });
  relabel();
  arrive(workers[0]); // somebody is already there, waiting for a task
}

openOffice(document.getElementById('office'));
