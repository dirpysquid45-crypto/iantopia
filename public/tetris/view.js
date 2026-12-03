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

  // Hard drop ("slam") and Tetris effects. Positions are in cells and time in seconds.
  var SLAM = { shakeMs: 180, shakeAmp: 0.12, debris: 22, speedX: 3, speedY: 9, pile: 0.15, fade: 0.25, streakMs: 160 };
  var TETRIS_FX = { shakeMs: 420, shakeAmp: 0.4, debris: 90, speedX: 5, speedY: 15, pile: 2.2, fade: 0.8 };
  var GRAVITY = 22;          // cells per second squared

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
    var debris = [];        // pixel chunks: { x, y, vx, vy, color, landed, pile, fade }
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

    // Spawns debris along the bottom of the well, between xFrom and xTo (cells).
    function spawnDebris(xFrom, xTo, colorOf, count, speed, pile, fade) {
      for (var i = 0; i < count; i++) {
        debris.push({
          x: xFrom + Math.random() * (xTo - xFrom), y: VISIBLE - 0.05,
          vx: (Math.random() - 0.5) * 2 * speed.x,
          vy: -speed.y * (0.6 + Math.random() * 0.8),
          color: colorOf(i), landed: 0, pile: pile, fade: fade
        });
      }
    }

    // Moves the debris. A chunk that lands stays on the floor, stacks on the chunks
    // already there, and fades after `pile` seconds (its own timing).
    function stepDebris(dt) {
      debris = debris.filter(function (p) {
        if (!p.landed) {
          p.vy += GRAVITY * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.x < -0.5 || p.x > COLS + 0.5) return false;
          if (p.y >= VISIBLE - 0.05) {
            var stack = debris.filter(function (q) { return q.landed && Math.abs(q.x - p.x) < 0.4; }).length;
            p.y = VISIBLE - 0.05 - stack * 0.05;
            p.landed = 1e-6;
            p.vy = 0;
            p.vx *= 0.3;
          }
          return true;
        }
        p.landed += dt;
        p.x += p.vx * dt;
        p.vx *= Math.pow(0.2, dt);
        return p.landed < p.pile + p.fade;
      });
    }

    function drawDebris(ctx2, s, now) {
      var size = Math.max(2, Math.round(s * 0.16));
      debris.forEach(function (p) {
        var alpha = p.landed && p.landed > p.pile ? 1 - (p.landed - p.pile) / p.fade : 1;
        ctx2.globalAlpha = Math.max(0, alpha);
        ctx2.fillStyle = p.color;
        ctx2.fillRect(Math.round(p.x * s), Math.round((p.y * s) - size), size, size);
      });
      ctx2.globalAlpha = 1;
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

    // A color from the cleared rows, for the Tetris debris.
    function colorFromCells(cells) {
      var all = [];
      (cells || []).forEach(function (row) { row.forEach(function (ch) { if (ch && ch !== '.') all.push(ch); }); });
      return function () { return E.COLORS[all.length ? all[Math.floor(Math.random() * all.length)] : 'G']; };
    }

    return {
      // A hard drop lands: the board jolts, the piece leaves a flash tail, and a little
      // debris splashes up from the floor in the piece's colour. `info` is the engine's slam event.
      slam: function (info) {
        if (!info || !info.cells) return;
        var now = performance.now();
        shake = { until: now + SLAM.shakeMs, ms: SLAM.shakeMs, amp: SLAM.shakeAmp };
        var width = info.cells[0] ? info.cells[0].length : 1;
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
        var colorOf = function () { return E.COLORS[info.type]; };
        spawnDebris(info.x, info.x + width, colorOf, SLAM.debris, { x: SLAM.speedX, y: SLAM.speedY }, SLAM.pile, SLAM.fade);
      },
      // Starts the flash for a line clear. `info` is the engine's clear event.
      flash: function (info) {
        if (!info || !info.rows || !info.rows.length) return;
        if (info.lines >= 4) {
          var now0 = performance.now();
          shake = { until: now0 + TETRIS_FX.shakeMs, ms: TETRIS_FX.shakeMs, amp: TETRIS_FX.shakeAmp };
          spawnDebris(0, COLS, colorFromCells(info.cells), TETRIS_FX.debris,
            { x: TETRIS_FX.speedX, y: TETRIS_FX.speedY }, TETRIS_FX.pile, TETRIS_FX.fade);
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
          drawDebris(ctx, s, now);
          drawStreaks(ctx, s, now);
        }

        // Row flashes: each cleared row blinks in its place and vibrates, and a Tetris washes the board.
        if (showEffects && flashes.length) {
          flashes = flashes.filter(function (f) { return now - f.start < f.ms; });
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
