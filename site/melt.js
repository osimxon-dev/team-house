// The second worker melts off the front page while you scroll, pixel by pixel, and stands again on the second page.
// The scroll position alone decides the picture, so scrolling back up plays it backwards. With reduced motion, or
// without this script, he simply stands on both pages.
const COLS = 56;
const ROWS = 72;

function melt(image) {
  const from = document.querySelector('.team .kai');
  const to = document.querySelector('.inside .kai');
  const page = document.querySelector('.inside');
  const root = document.documentElement;

  // His pixels: the first frame of the strip, one sample for each block.
  const small = new OffscreenCanvas(COLS, ROWS).getContext('2d');
  small.imageSmoothingEnabled = false;
  small.drawImage(image, 0, 0, image.width / 2, image.height, 0, 0, COLS, ROWS);
  const { data } = small.getImageData(0, 0, COLS, ROWS);
  // Three columns make one drip, and each drip has its own pace.
  const delay = (x) => Math.abs((Math.sin(Math.floor(x / 3) * 12.9898) * 43758.5453) % 1) * 0.14;
  const pixels = [];
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++) {
      const i = (y * COLS + x) * 4;
      if (data[i + 3] < 128) continue;
      pixels.push({ x, y, color: `rgb(${data[i]} ${data[i + 1]} ${data[i + 2]})` });
    }

  const canvas = document.createElement('canvas');
  canvas.className = 'melt';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const c = canvas.getContext('2d');
  let shown = 0;
  let running = false;

  /** How far the visitor is between the two pages, 0 to 1. He is whole a little before the second page has settled. */
  function progress() {
    const last = root.scrollHeight - innerHeight;
    const end = Math.min(page.offsetTop, last) * 0.94;
    return end > 0 ? Math.min(1, Math.max(0, scrollY / end)) : 0;
  }

  function draw(p) {
    root.classList.toggle('melting', p > 0);
    root.classList.toggle('arrived', p >= 1);
    const scale = Math.min(devicePixelRatio, 2);
    const w = Math.round(innerWidth * scale);
    const h = Math.round(innerHeight * scale);
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    c.clearRect(0, 0, w, h);
    if (p <= 0 || p >= 1) return;
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    /** How far a block has come, 0 to 1. The feet go first and arrive first: he is rebuilt from the floor up. */
    const fallen = (x, y) => {
      const u = Math.min(1, Math.max(0, (p - (1 - y / ROWS) * 0.42 - delay(x)) / 0.44));
      return u * u * (3 - 2 * u);
    };
    const mix = (start, end, t) => start + (end - start) * t;
    // Sideways the whole figure drifts as one, so the drips hang straight down.
    const across = p * p * (3 - 2 * p);
    const left = (x) => mix(a.left + (x * a.width) / COLS, b.left + (x * b.width) / COLS, across);
    const top = (y, t) => mix(a.top + (y * a.width) / COLS, b.top + (y * b.width) / COLS, t);
    for (const { x, y, color } of pixels) {
      const t = fallen(x, y);
      // Each block reaches down to the one below it, which is ahead: the falling figure stretches like a liquid.
      const y0 = Math.round(top(y, t) * scale);
      const y1 = Math.round(top(y + 1, fallen(x, y + 1)) * scale);
      if (y0 > h || y1 < 0) continue;
      const x0 = Math.round(left(x) * scale);
      c.fillStyle = color;
      c.fillRect(x0, y0, Math.round(left(x + 1) * scale) - x0, Math.max(1, y1 - y0));
    }
  }

  function frame() {
    const target = progress();
    shown += (target - shown) * 0.3; // a mouse wheel jumps; he follows smoothly
    if (Math.abs(target - shown) < 0.002) shown = target;
    draw(shown);
    running = shown !== target;
    if (running) requestAnimationFrame(frame);
  }
  // Drawn on every scroll, also when he has caught up: he is fixed to the page, the canvas to the window.
  const wake = () => {
    if (running) return;
    running = true;
    requestAnimationFrame(frame);
  };
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);
  shown = progress();
  wake();
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const image = new Image();
  image.addEventListener('load', () => melt(image));
  image.src = 'img/kai.png';
}
