// Drawing for the Tetris pages. Used by both the single-player game and the Arena
// versus game, so they look the same: a black board, and every piece is a black
// block with a coloured outline that glows.
//
// window.TetrisView:
//   createBoard(canvas)   -> { draw(board, opts), flash(info) }   the player's own well
//   createRows(canvas)    -> { draw(rows) }                       the opponent's well (snapshot strings)
//   createPreview(canvas) -> { draw(types) }                      hold / next boxes
//   resize(canvas)        -> sizes the canvas bitmap to its CSS box (device pixels)
//
// opts for board.draw:
//   ghost   (default true)  the landing spot, drawn as stacked outlines
//   onion   (default true)  faint trail of the falling piece's last positions
//   effects (default true)  row flashes after a clear
(function () {
  var E = window.TetrisEngine;
  var COLS = E.COLS, SKYLINE = E.SKYLINE, ROWS = E.ROWS, VISIBLE = ROWS - SKYLINE;

  var FLASH_MS = 380;        // a line clear blinks this long
  var TETRIS_FLASH_MS = 600; // a Tetris also flashes the whole board
  var TRAIL_LENGTH = 4;      // how many earlier positions the onion skin keeps

  // Hard drop ("slam") and Tetris effects. Lengths are in cells, times in seconds.
  // chips: solid 3D bits of the piece; sparks: thin bright streaks that fly off with them.
  var SLAM = { shakeMs: 180, shakeAmp: 0.12, chips: 30, sparks: 16, speed: 7, lift: 7, life: 1.1, streakMs: 160 };
  var CLEAR_FX = { speed: 6, lift: 9, life: 1.3 };   // each cleared cell breaks into one chip
  var TETRIS_FX = { shakeMs: 420, shakeAmp: 0.4, chips: 60, sparks: 40, speed: 11, lift: 14, life: 1.7 };
  var GRAVITY = 22;          // cells per second squared
  var BOUNCE = 0.4;          // a chip keeps this fraction of its speed when it bounces
  var LIGHT = (function () { var v = [-0.45, -0.7, 0.55], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();

  // A unit cube, faces listed with their outward normal. y points down the screen.
  var CUBE_FACES = [
    { n: [0, 0, 1], v: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] },
    { n: [0, 0, -1], v: [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]] },
    { n: [1, 0, 0], v: [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]] },
    { n: [-1, 0, 0], v: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]] },
    { n: [0, -1, 0], v: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]] },
    { n: [0, 1, 0], v: [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]] }
  ];

  function hexRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  // A colour from an rgb triple, scaled by k (light or shade) and given an alpha.
  function rgba(c, k, a) {
    return 'rgba(' + Math.round(Math.min(255, c[0] * k)) + ',' + Math.round(Math.min(255, c[1] * k)) +
      ',' + Math.round(Math.min(255, c[2] * k)) + ',' + a + ')';
  }
  // Turns a vector: first around the x axis by rx, then around the y axis by ry.
  function turn(v, rx, ry) {
    var cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry);
    var y1 = v[1] * cx - v[2] * sx, z1 = v[1] * sx + v[2] * cx;
    return [v[0] * cy + z1 * sy, y1, -v[0] * sy + z1 * cy];
  }

  // A tumbling chip: a cube lit from the top left, its faces shaded by how they face the light.
  // Only the faces turned toward the viewer are drawn, far ones first.
  function drawChip(ctx, p, s, alpha) {
    var half = p.size * s * 0.5 * (0.75 + 0.5 * p.depth);
    var cx = p.x * s, cy = p.y * s;
    var faces = [];
    for (var f = 0; f < CUBE_FACES.length; f++) {
      var face = CUBE_FACES[f];
      var n = turn(face.n, p.rx, p.ry);
      if (n[2] <= 0) continue;
      var lit = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      var pts = [], zs = 0;
      for (var i = 0; i < 4; i++) {
        var v = turn(face.v[i], p.rx, p.ry);
        pts.push([cx + v[0] * half, cy + v[1] * half]);
        zs += v[2];
      }
      faces.push({ pts: pts, z: zs / 4, k: 0.4 + 0.6 * lit });
    }
    faces.sort(function (a, b) { return a.z - b.z; });
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(1, half * 0.12);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.shadowColor = rgba(p.rgb, 1, 0.9);
    ctx.shadowBlur = half * 1.4;
    faces.forEach(function (fc) {
      ctx.beginPath();
      ctx.moveTo(fc.pts[0][0], fc.pts[0][1]);
      for (var i = 1; i < 4; i++) ctx.lineTo(fc.pts[i][0], fc.pts[i][1]);
      ctx.closePath();
      ctx.fillStyle = rgba(p.rgb, fc.k, 1);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  }

  // The dark ellipse a chip throws on the floor. It is wider and fainter the higher the chip is.
  function drawShadow(ctx, p, s, alpha) {
    var h = Math.max(0, VISIBLE - p.y);
    var a = alpha * 0.4 * Math.max(0, 1 - h / 6);
    if (a <= 0) return;
    var half = p.size * s * 0.5 * (0.75 + 0.5 * p.depth);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(p.x * s, VISIBLE * s, half * (1 + h * 0.15), half * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function resize(canvas) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    var h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; return true; }
    return false;
  }

  // One block: black body, coloured outline, outer glow. Ghosts are a dim outline with no glow.
  function drawBlock(ctx, x, y, s, type, alpha, glow) {
    var color = E.COLORS[type] || '#ffffff';
    if (type === 'G') {
      // Garbage is drawn as a solid block, so neighbouring grey cells join up with no gap.
      ctx.save();
      ctx.globalAlpha = alpha === undefined ? 1 : alpha;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, s, s);
      ctx.restore();
      return;
    }
    var inset = Math.max(1, s * 0.1);
    ctx.save();
    if (alpha === undefined || alpha >= 1) {
      ctx.fillStyle = '#000';
      ctx.fillRect(x, y, s, s);
    }
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.5, s * 0.1);
    if (glow) {
      ctx.shadowColor = color;
      ctx.shadowBlur = s * 0.5;
    }
    ctx.strokeRect(x + inset, y + inset, s - inset * 2, s - inset * 2);
    ctx.restore();
  }

  function drawGrid(ctx, w, h, s) {
    ctx.fillStyle = '#030408';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(120,140,190,0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var c = 1; c < COLS; c++) { ctx.moveTo(c * s + 0.5, 0); ctx.lineTo(c * s + 0.5, h); }
    for (var r = 1; r < VISIBLE; r++) { ctx.moveTo(0, r * s + 0.5); ctx.lineTo(w, r * s + 0.5); }
    ctx.stroke();
  }

  // Blink: on for 60ms, off for 60ms, so a row visibly flickers.
  function blinkOn(elapsed) { return Math.floor(elapsed / 60) % 2 === 0; }

  // The board view. The stack is cached on an offscreen canvas and only redrawn
  // when the grid changes; the active piece, ghost, onion trail and flashes are
  // drawn every frame.
  function createBoard(canvas) {
    var ctx = canvas.getContext('2d');
    var layer = document.createElement('canvas');
    var layerCtx = layer.getContext('2d');
    var cachedVersion = -1;
    var cachedSize = '';
    var flashes = [];       // { rows: [visible row index], cells: [[letters]], start, ms, tetris }
    var trail = [];         // recent active-piece positions, newest last
    var shake = { until: 0, ms: 1, amp: 0 };   // screen shake after a slam or a Tetris
    var debris = [];        // flying chips and sparks, see newParticle()
    var streaks = [];       // the flash tail of a hard drop: { x, y0, y1, color, start, ms }
    var lastFx = 0;

    function drawStack(board) {
      var s = canvas.width / COLS;
      var key = s + 'x' + canvas.height;
      if (board.version === cachedVersion && key === cachedSize) return;
      layer.width = canvas.width; layer.height = canvas.height;
      drawGrid(layerCtx, layer.width, layer.height, s);
      for (var r = SKYLINE; r < ROWS; r++) {
        var row = board.grid[r];
        for (var c = 0; c < COLS; c++) {
          if (row[c]) drawBlock(layerCtx, c * s, (r - SKYLINE) * s, s, row[c], undefined, true);
        }
      }
      cachedVersion = board.version;
      cachedSize = key;
    }

    // Keeps the last few positions of the falling piece (onion skin). A new piece is
    // a new object, so the trail restarts with it; a move or rotation adds the old spot.
    var trailOwner = null, lastState = null;
    function stateOf(a) { return { type: a.type, cells: a.cells, x: a.x, y: a.y, dir: a.dir }; }
    function updateTrail(a) {
      if (!a) { trail = []; trailOwner = null; lastState = null; return; }
      if (a !== trailOwner) { trail = []; trailOwner = a; lastState = stateOf(a); return; }
      var now = stateOf(a);
      if (now.x === lastState.x && now.y === lastState.y && now.dir === lastState.dir) return;
      trail.push(lastState);
      if (trail.length > TRAIL_LENGTH) trail.shift();
      lastState = now;
    }

    function drawShape(ctx2, cells, x, y, s, type, alpha, glow) {
      for (var r = 0; r < cells.length; r++) {
        for (var c = 0; c < cells[r].length; c++) {
          var vr = y + r - SKYLINE;
          if (cells[r][c] && vr >= 0) drawBlock(ctx2, (x + c) * s, vr * s, s, type, alpha, glow);
        }
      }
    }

    // Particles. A chip is a small solid cube of the piece's colour, tumbling in 3D;
    // a spark is a thin bright streak that flies off with it. Both start at the point
    // where the piece hit (or the cleared cells), never at the bottom of the well.
    function newParticle(kind, x, y, vx, vy, color, cfg, size) {
      var rgb = hexRgb(color);
      if (kind === 'spark') rgb = rgb.map(function (c) { return c + (255 - c) * 0.5; });
      return {
        kind: kind, x: x, y: y, vx: vx, vy: vy,
        vz: (Math.random() - 0.5) * 0.7, depth: 0.2 + Math.random() * 0.6,
        rx: Math.random() * 6.28, ry: Math.random() * 6.28,
        vrx: (Math.random() - 0.5) * 16, vry: (Math.random() - 0.5) * 16,
        size: kind === 'chip' ? (size || 0.13 + Math.random() * 0.1) : 0,
        rgb: rgb, age: 0, life: cfg.life * (0.7 + Math.random() * 0.6), bounces: 0
      };
    }

    // Where a locked piece touches what is under it: the bottom cell of each column, in
    // visible well coordinates (the bottom edge of that cell).
    function contactPoints(info) {
      var pts = [];
      var width = info.cells[0] ? info.cells[0].length : 0;
      for (var c = 0; c < width; c++) {
        var maxR = -1;
        for (var r = 0; r < info.cells.length; r++) { if (info.cells[r][c]) maxR = r; }
        if (maxR < 0) continue;
        pts.push({ x: info.x + c + 0.5, y: Math.min(VISIBLE, info.toY + maxR - SKYLINE + 1) });
      }
      return { pts: pts, cx: info.x + width / 2 };
    }

    // A hard drop: chips and sparks burst out of the contact points, away from the piece's centre.
    function spawnSlamBurst(info) {
      var hit = contactPoints(info);
      if (!hit.pts.length) return;
      var half = Math.max(1, (info.cells[0] || []).length / 2);
      var color = E.COLORS[info.type];
      var cfg = SLAM;
      for (var i = 0; i < cfg.chips + cfg.sparks; i++) {
        var pt = hit.pts[Math.floor(Math.random() * hit.pts.length)];
        var away = Math.max(-1, Math.min(1, (pt.x - hit.cx) / half));
        var speed = cfg.speed * (0.4 + Math.random() * 0.8);
        var vx = away * speed + (Math.random() - 0.5) * cfg.speed * 0.6;
        var vy = -cfg.lift * (0.45 + Math.random() * 0.9);
        var x = pt.x + (Math.random() - 0.5) * 0.5;
        var y = pt.y - 0.08;
        if (i < cfg.chips) debris.push(newParticle('chip', x, y, vx, vy, color, cfg));
        else debris.push(newParticle('spark', x, y, vx * 1.3, vy * 1.4, color, { life: 0.4 }));
      }
    }

    // A line clear: when the flashing cells go out, each one breaks into a chip of rubble
    // from its own spot, and a Tetris adds an extra burst on top. `f` is the flash.
    function spawnClearBurst(f) {
      var cells = [];
      f.rows.forEach(function (vr, i) {
        var row = f.cells[i] || [];
        for (var c = 0; c < COLS; c++) {
          if (row[c]) cells.push({ x: c + 0.5, y: vr + 0.5, color: E.COLORS[row[c]] || '#ffffff' });
        }
      });
      if (!cells.length) return;
      var cfg = CLEAR_FX;
      cells.forEach(function (cell, i) {
        var away = (cell.x - COLS / 2) / (COLS / 2);
        var vx = away * cfg.speed * 0.5 + (Math.random() - 0.5) * cfg.speed * 0.6;
        var vy = -cfg.lift * (0.4 + Math.random() * 0.9);
        var x = cell.x + (Math.random() - 0.5) * 0.4;
        var y = cell.y + (Math.random() - 0.5) * 0.4;
        debris.push(newParticle('chip', x, y, vx, vy, cell.color, cfg, 0.2 + Math.random() * 0.12));
        if (i % 2 === 0) debris.push(newParticle('spark', x, y, vx * 1.3, vy * 1.4, cell.color, { life: 0.45 }));
      });
      if (!f.tetris) return;
      var tfx = TETRIS_FX;
      for (var k = 0; k < tfx.chips + tfx.sparks; k++) {
        var cell2 = cells[Math.floor(Math.random() * cells.length)];
        var away2 = (cell2.x - COLS / 2) / (COLS / 2);
        var vx2 = away2 * tfx.speed * 0.6 + (Math.random() - 0.5) * tfx.speed * 0.6;
        var vy2 = -tfx.lift * (0.4 + Math.random() * 0.9);
        var x2 = cell2.x + (Math.random() - 0.5) * 0.8;
        var y2 = cell2.y + (Math.random() - 0.5) * 0.8;
        if (k < tfx.chips) debris.push(newParticle('chip', x2, y2, vx2, vy2, cell2.color, tfx));
        else debris.push(newParticle('spark', x2, y2, vx2 * 1.3, vy2 * 1.4, cell2.color, { life: 0.5 }));
      }
    }

    // Moves the particles. Gravity pulls them down; a chip bounces a couple of times on
    // the floor and off the well walls, then comes to rest and fades.
    function stepDebris(dt) {
      debris = debris.filter(function (p) {
        p.age += dt;
        if (p.age >= p.life) return false;
        p.vy += GRAVITY * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.depth = Math.min(1, Math.max(0, p.depth + p.vz * dt));
        if (p.kind === 'spark') return p.y < VISIBLE + 1 && p.x > -1 && p.x < COLS + 1;
        p.rx += p.vrx * dt;
        p.ry += p.vry * dt;
        var floor = VISIBLE - p.size * 0.5;
        if (p.y >= floor) {
          p.y = floor;
          if (p.bounces < 2 && p.vy > 2.5) {
            p.vy = -p.vy * BOUNCE; p.vx *= 0.7; p.vrx *= 0.5; p.vry *= 0.5; p.bounces++;
          } else {
            p.vy = 0;
            p.vx *= Math.pow(0.02, dt);
            p.vrx *= Math.pow(0.1, dt);
            p.vry *= Math.pow(0.1, dt);
          }
        }
        var lo = p.size * 0.5, hi = COLS - p.size * 0.5;
        if (p.x < lo) { p.x = lo; p.vx = Math.abs(p.vx) * BOUNCE; }
        else if (p.x > hi) { p.x = hi; p.vx = -Math.abs(p.vx) * BOUNCE; }
        return true;
      });
    }

    // Fade: full strength for the first 60% of a particle's life, then it shrinks away.
    function particleAlpha(p) {
      var t = p.age / p.life;
      return t < 0.6 ? 1 : Math.max(0, (1 - t) / 0.4);
    }

    // Draws particles: floor shadows, then the chips far to near, then the sparks glowing.
    function drawDebris(ctx2, s) {
      debris.forEach(function (p) { if (p.kind === 'chip') drawShadow(ctx2, p, s, particleAlpha(p)); });
      debris.filter(function (p) { return p.kind === 'chip'; })
        .sort(function (a, b) { return a.depth - b.depth; })
        .forEach(function (p) { drawChip(ctx2, p, s, particleAlpha(p)); });
      ctx2.save();
      ctx2.globalCompositeOperation = 'lighter';
      ctx2.lineCap = 'round';
      debris.forEach(function (p) {
        if (p.kind !== 'spark') return;
        ctx2.globalAlpha = particleAlpha(p);
        ctx2.strokeStyle = rgba(p.rgb, 1, 1);
        ctx2.shadowColor = rgba(p.rgb, 1, 1);
        ctx2.shadowBlur = s * 0.35;
        ctx2.lineWidth = Math.max(1.5, s * 0.07);
        ctx2.beginPath();
        ctx2.moveTo(p.x * s, p.y * s);
        ctx2.lineTo((p.x - p.vx * 0.05) * s, (p.y - p.vy * 0.05) * s);
        ctx2.stroke();
      });
      ctx2.restore();
    }

    // The flash tail of a hard drop: a short bright column under each piece column
    // that jitters a little and fades quickly.
    function drawStreaks(ctx2, s, now) {
      streaks = streaks.filter(function (t) { return now - t.start < t.ms; });
      streaks.forEach(function (t) {
        var age = (now - t.start) / t.ms;
        var jitter = (Math.random() - 0.5) * 0.12;
        ctx2.save();
        ctx2.globalAlpha = 0.7 * (1 - age);
        ctx2.shadowColor = t.color;
        ctx2.shadowBlur = s * 0.6;
        ctx2.fillStyle = t.color;
        ctx2.fillRect((t.x + 0.2 + jitter) * s, t.y0 * s, s * 0.6, (t.y1 - t.y0) * s);
        ctx2.restore();
      });
    }

    return {
      // A hard drop lands: the board jolts, the piece leaves a flash tail, and a little
      // debris splashes up from the floor in the piece's colour. `info` is the engine's slam event.
      slam: function (info) {
        if (!info || !info.cells) return;
        var now = performance.now();
        shake = { until: now + SLAM.shakeMs, ms: SLAM.shakeMs, amp: SLAM.shakeAmp };
        for (var c = 0; c < info.cells[0].length; c++) {
          var minR = -1, maxR = -1;
          for (var r = 0; r < info.cells.length; r++) {
            if (info.cells[r][c]) { if (minR < 0) minR = r; maxR = r; }
          }
          if (minR < 0) continue;
          var y0 = Math.max(0, info.fromY + minR - SKYLINE);
          var y1 = Math.min(VISIBLE, info.toY + maxR - SKYLINE + 1);
          if (y1 > y0) streaks.push({ x: info.x + c, y0: y0, y1: y1, color: E.COLORS[info.type], start: now, ms: SLAM.streakMs });
        }
        spawnSlamBurst(info);
      },
      // Starts the flash for a line clear. `info` is the engine's clear event.
      flash: function (info) {
        if (!info || !info.rows || !info.rows.length) return;
        if (info.lines >= 4) {
          var now0 = performance.now();
          shake = { until: now0 + TETRIS_FX.shakeMs, ms: TETRIS_FX.shakeMs, amp: TETRIS_FX.shakeAmp };
        }
        flashes.push({
          rows: info.rows, cells: info.cells || [], start: performance.now(),
          ms: info.lines >= 4 ? TETRIS_FLASH_MS : FLASH_MS, tetris: info.lines >= 4
        });
        if (flashes.length > 6) flashes.shift();
      },
      draw: function (board, opts) {
        opts = opts || {};
        var showGhost = opts.ghost !== false;
        var showOnion = opts.onion !== false;
        var showEffects = opts.effects !== false;
        resize(canvas);
        var s = canvas.width / COLS;
        if (!board) {
          // No game yet (the versus lobby): an empty well.
          drawGrid(ctx, canvas.width, canvas.height, s);
          updateTrail(null);
          return;
        }
        drawStack(board);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(layer, 0, 0);
        var now = performance.now();
        var dt = lastFx ? Math.min(0.05, (now - lastFx) / 1000) : 0.016;
        lastFx = now;
        var shaking = showEffects && now < shake.until;
        if (shaking) {
          var k = (shake.until - now) / shake.ms;
          var amp = shake.amp * s * k;
          ctx.save();
          ctx.translate((Math.random() * 2 - 1) * amp, (Math.random() * 2 - 1) * amp);
        }
        if (showEffects) {
          stepDebris(dt);
          drawDebris(ctx, s);
          drawStreaks(ctx, s, now);
        }

        // Row flashes: each cleared row blinks in its place and vibrates, and a Tetris washes the board.
        if (showEffects && flashes.length) {
          flashes = flashes.filter(function (f) {
            if (now - f.start < f.ms) return true;
            if (!f.popped) { f.popped = true; spawnClearBurst(f); }
            return false;
          });
          flashes.forEach(function (f) {
            var elapsed = now - f.start;
            if (!blinkOn(elapsed)) return;
            ctx.save();
            ctx.translate((Math.random() - 0.5) * s * 0.12, (Math.random() - 0.5) * s * 0.12);
            f.rows.forEach(function (vr, i) {
              if (vr < 0 || vr >= VISIBLE) return;
              var cells = f.cells[i] || [];
              for (var c = 0; c < COLS; c++) {
                if (!cells[c]) continue;
                drawBlock(ctx, c * s, vr * s, s, cells[c], undefined, true);
              }
              ctx.save();
              ctx.globalAlpha = f.tetris ? 0.55 : 0.4;
              ctx.fillStyle = '#ffffff';
              ctx.shadowColor = f.tetris ? '#ffe9a8' : '#ffffff';
              ctx.shadowBlur = s * 0.9;   // a small radius glow around the flashing row
              ctx.fillRect(0, vr * s, canvas.width, s);
              ctx.restore();
            });
            ctx.restore();
            if (f.tetris) {
              ctx.save();
              ctx.globalAlpha = 0.12;
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.restore();
            }
          });
        }

        if (board.active && !board.over) {
          var a = board.active;
          if (showOnion) {
            updateTrail(a);
            // Older positions fade out: 0.22, 0.14, 0.08, 0.04.
            var fades = [0.22, 0.14, 0.08, 0.04];
            for (var t = trail.length - 1, k = 0; t >= 0 && k < fades.length; t--, k++) {
              var old = trail[t];
              drawShape(ctx, old.cells, old.x, old.y, s, old.type, fades[k], false);
            }
          } else {
            updateTrail(null);
          }
          if (showGhost) {
            var gy = board.ghostY();
            // The landing spot as stacked outlines: a faint outer layer and a brighter inner one.
            drawShape(ctx, a.cells, a.x, gy, s, a.type, 0.2, false);
            drawShape(ctx, a.cells, a.x, gy, s, a.type, 0.38, false);
          }
          drawShape(ctx, a.cells, a.x, a.y, s, a.type, undefined, true);
        } else {
          updateTrail(null);
        }
        if (shaking) ctx.restore();
      }
    };
  }

  // The opponent's well, from the 20 visible rows the server relays.
  function createRows(canvas) {
    var ctx = canvas.getContext('2d');
    return {
      draw: function (rows) {
        resize(canvas);
        var s = canvas.width / COLS;
        drawGrid(ctx, canvas.width, canvas.height, s);
        if (!rows) return;
        for (var r = 0; r < rows.length && r < VISIBLE; r++) {
          for (var c = 0; c < COLS; c++) {
            var ch = rows[r].charAt(c);
            if (ch && ch !== '.') drawBlock(ctx, c * s, r * s, s, ch, undefined, true);
          }
        }
      }
    };
  }

  // A small piece in a box (the hold box, or one slot of the next list).
  function createPreview(canvas) {
    var ctx = canvas.getContext('2d');
    return {
      draw: function (types) {
        resize(canvas);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (!types || !types.length) return;
        // Each entry gets its own slot, stacked top to bottom (the next list).
        var slotH = canvas.height / types.length;
        types.forEach(function (type, i) {
          var shape = E.SHAPES[type];
          var rows = shape.length, cols = shape[0].length;
          var s = Math.min(canvas.width / 4.6, slotH / 2.6);
          var ox = (canvas.width - cols * s) / 2;
          var oy = i * slotH + (slotH - rows * s) / 2;
          for (var r = 0; r < rows; r++) {
            for (var c = 0; c < cols; c++) {
              if (shape[r][c]) drawBlock(ctx, ox + c * s, oy + r * s, s, type, undefined, true);
            }
          }
        });
      }
    };
  }

  window.TetrisView = { resize: resize, createBoard: createBoard, createRows: createRows, createPreview: createPreview };
})();
