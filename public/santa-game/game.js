// Santa's Big Adventure -- canvas port of the Python/pygame game by
// Anne Moshyedi and Julie Bond (gamebox-based, 900x600, 30 ticks/second).
// Positions are box centres, like gamebox. Game logic follows game.py.
(() => {
  const W = 900, H = 600;
  const TPS = 30;
  const STEP_MS = 1000 / TPS;
  const GROUND_TOP = 590;      // ground is centred at y=600, 20px tall
  const BORDER_BOTTOM = 2;     // top border is centred at y=1, 2px tall
  const START_TIME = 1500;     // ticks (50 seconds at 30 TPS)
  const START_HEALTH = 100;

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  canvas.width = W;
  canvas.height = H;

  const load = (src) => { const i = new Image(); i.src = src; return i; };
  const IMG = {
    sky: load('images/santa_sky.png'),
    santa: load('images/santa8_resized_converted.png'),
    grinch: load('images/grinch.png'),
    frost: load('images/JackFrost.png'),
    present: load('images/present1_converted.png'),
    cookie: load('images/cookie1_converted.png'),
  };
  const SIZE = {
    sky: [1680, 1050], santa: [80, 117], grinch: [40, 85], frost: [160, 120],
    present: [23, 27], cookie: [32, 32],
  };

  const music = new Audio('sound_effects/Grinch.m4a');
  music.loop = true;

  const ground = { x: -100, y: 600, w: 3000, h: 20 };
  const topBorder = { x: -100, y: 1, w: 3000, h: 2 };

  // ---- state ----
  let state; // 'title' | 'playing' | 'dead' | 'timeup'
  let time, score, health;
  let santa, grinch, frost, coins, cookies, shots;
  const keys = new Set();

  const box = (x, y, w, h) => ({ x, y, w, h, speedx: 0, speedy: 0 });
  const top = (b) => b.y - b.h / 2;
  const bottom = (b) => b.y + b.h / 2;
  const left = (b) => b.x - b.w / 2;
  const right = (b) => b.x + b.w / 2;
  // Inclusive overlap test, same as gamebox's touches().
  const touches = (a, b) =>
    left(a) <= right(b) && right(a) >= left(b) && top(a) <= bottom(b) && bottom(a) >= top(b);

  function reset() {
    time = START_TIME;
    score = 0;
    health = START_HEALTH;
    santa = box(200, 200, SIZE.santa[0], SIZE.santa[1]);
    grinch = box(500, 500, SIZE.grinch[0], SIZE.grinch[1]);
    frost = box(820, 50, SIZE.frost[0], SIZE.frost[1]);
    frost.speedy = 10;
    coins = [-10, -18, -15, -30].map((y) => newItem('present', y));
    cookies = [-40, -35, -32].map((y) => newItem('cookie', y));
    shots = [];
  }

  function newItem(kind, y) {
    const [w, h] = SIZE[kind];
    return { ...box(10 + Math.random() * 740, y, w, h), kind };
  }

  // ---- update (one 30 Hz tick, mirrors tick() in game.py) ----
  function update() {
    time -= 1;

    // Jack Frost falls until he lands on the ground.
    frost.y += frost.speedy;
    if (bottom(frost) >= GROUND_TOP) {
      frost.speedy = 0;
      frost.y = GROUND_TOP - frost.h / 2;
    }

    // Santa: arrow keys, then keep inside the border and above the ground.
    if (keys.has('ArrowRight')) santa.x += 6;
    if (keys.has('ArrowLeft')) santa.x -= 6;
    if (keys.has('ArrowUp')) santa.y -= 6;
    if (keys.has('ArrowDown')) santa.y += 6;
    if (touches(santa, topBorder) && top(santa) < BORDER_BOTTOM) santa.y = BORDER_BOTTOM + santa.h / 2;
    if (touches(santa, ground) && bottom(santa) > GROUND_TOP) santa.y = GROUND_TOP - santa.h / 2;

    // Grinch drifts toward Santa, 2px per axis per tick.
    if (santa.x < grinch.x) grinch.x -= 2;
    if (santa.x > grinch.x) grinch.x += 2;
    if (santa.y < grinch.y) grinch.y -= 2;
    if (santa.y > grinch.y) grinch.y += 2;

    // Screen wrap for Santa (as in game.py).
    if (santa.x < 0) santa.x = W;
    if (santa.x > W) santa.x = 0;

    if (touches(santa, grinch)) {
      score -= 1;
      grinch.x = 800;
      grinch.y = 500;
    }

    // Presents (score) fall and respawn.
    coins = coins.filter((c) => {
      c.speedy += 0.03;
      if (touches(santa, c)) { score += 1; return false; }
      if (c.y >= 610) return false;
      c.y += c.speedy;
      return true;
    });
    while (coins.length < 4) coins.push(newItem('present', -10));

    // Cookies (health) fall and respawn.
    cookies = cookies.filter((c) => {
      c.speedy += 0.05;
      if (touches(santa, c)) { health += 1; return false; }
      if (c.y >= 610) return false;
      c.y += c.speedy;
      return true;
    });
    while (cookies.length < 3) cookies.push(newItem('cookie', -15));

    // Holding left makes Jack Frost throw ice diagonally down-left.
    if (keys.has('ArrowLeft')) shots.push(box(frost.x, frost.y, 12, 12));
    shots = shots.filter((s) => {
      s.x -= 5;
      s.y -= 5;
      if (touches(s, santa)) health -= 1;
      return s.x > -50 && s.y > -50;
    });

    if (health <= 0) state = 'dead';
    else if (time < 0) state = 'timeup';
  }

  // ---- render ----
  function fitFont(text, size, maxW, weight = '') {
    let s = size;
    ctx.font = `${weight} ${s}px Arial`;
    while (s > 10 && ctx.measureText(text).width > maxW) {
      s -= 1;
      ctx.font = `${weight} ${s}px Arial`;
    }
    return s;
  }

  function text(str, x, y, size, color, weight = '') {
    fitFont(str, size, 880, weight);
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function sprite(img, kind, b) {
    ctx.drawImage(img, b.x - b.w / 2, b.y - b.h / 2, b.w, b.h);
  }

  function rect(color, b) {
    ctx.fillStyle = color;
    ctx.fillRect(left(b), top(b), b.w, b.h);
  }

  function drawTitle() {
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, W, H);
    text("Santa's Big Adventure", 450, 25, 34, 'red');
    text('Created by: Anne Moshyedi and Julie Bond', 450, 75, 34, 'red');
    text('Rules:', 450, 175, 30, 'darkgreen');
    const rules = [
      'Use arrows to help Santa fly',
      'Collect presents to increase score',
      'Collect cookies to increase health',
      'The Grinch steals presents and lowers the score',
      "Jack Frost's ice lowers Santa's health",
      'Collect all the presents you can until time runs out or Santa dies!',
    ];
    rules.forEach((r, i) => text(r, 450, 225 + i * 50, 30, 'darkgreen'));
    text('Press space to start', 450, 575, 34, 'red');
  }

  function drawGame() {
    ctx.clearRect(0, 0, W, H);
    const [sw, sh] = SIZE.sky;
    ctx.drawImage(IMG.sky, 500 - sw / 2, 160 - sh / 2, sw, sh);
    coins.forEach((c) => sprite(IMG.present, 'present', c));
    cookies.forEach((c) => sprite(IMG.cookie, 'cookie', c));
    shots.forEach((s) => rect('white', s));
    sprite(IMG.santa, 'santa', santa);
    sprite(IMG.grinch, 'grinch', grinch);
    sprite(IMG.frost, 'frost', frost);

    // HUD
    const secs = String(Math.trunc(time / TPS)).padStart(3, '0');
    text('Time Remaining: ' + secs, 650, 30, 24, 'white');
    text('Score: ' + score, 75, 30, 24, 'white');
    rect('red', { x: 400, y: 50, w: Math.max(0, health) * 4, h: 30 });

    rect('black', topBorder);
    rect('black', ground);

    if (state === 'dead') {
      text('DEAD', 400, 200, 70, 'red', 'bold');
      text('Score: ' + score, 400, 265, 40, 'red');
      text('Press space to play again', 400, 330, 26, 'red');
    } else if (state === 'timeup') {
      text('Game Over!', 400, 200, 70, 'red', 'bold');
      text('Score: ' + score, 400, 265, 40, 'red');
      text('Press space to play again', 400, 330, 26, 'red');
    }
  }

  function render() {
    if (state === 'title') drawTitle();
    else drawGame();
  }

  // ---- input ----
  const GAME_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ']);

  function startOrRestart() {
    if (state === 'title' || state === 'dead' || state === 'timeup') {
      reset();
      state = 'playing';
      music.currentTime = 0;
      music.play().catch(() => {});
    }
  }

  window.addEventListener('keydown', (e) => {
    if (GAME_KEYS.has(e.key)) e.preventDefault();
    if (e.key === ' ') {
      startOrRestart();
      return;
    }
    keys.add(e.key);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key));
  window.addEventListener('blur', () => keys.clear());
  canvas.addEventListener('click', startOrRestart);

  // ---- loop: fixed 30 TPS updates, render every frame ----
  reset();
  state = 'title';
  let last = null;
  let acc = 0;
  function frame(now) {
    if (last === null) last = now;
    acc += now - last;
    last = now;
    if (state === 'playing') {
      while (acc >= STEP_MS && state === 'playing') {
        update();
        acc -= STEP_MS;
      }
      if (state !== 'playing') acc = 0;
    } else {
      acc = 0;
    }
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
