/* Momo rush: catch the momos in the steamer, dodge the coal. */
NP.job('momo', {
  how: 'Catch the momos in your steamer. Drag, or use the arrow keys. Chillies are worth 3, and coal costs you 2.',
  time: 45, goals: [15, 28, 42], unit: 'momos caught',
  make(api) {
    const { R, disc, put, draw, glow, fx, hash, SP } = PX; let t = 0, x = PX.W / 2, goal = null, d = 1, step = 0, items = [], next = .3, elf = PX.W / 2, eg = 40, n = 0, hurt = 0, bg, bw, bh, got = 0;
    return {
      get items() { return items }, aim: v => goal = v,
      tap: a => goal = a, move: a => goal = a,
      update(dt) {
        const W = PX.W, H = PX.H; t += dt; hurt -= dt; let v = 0; if (api.keys.ArrowLeft || api.keys.KeyA) v = -1; if (api.keys.ArrowRight || api.keys.KeyD) v = 1; if (v) goal = null; else if (goal != null && Math.abs(goal - x) > 2) v = Math.sign(goal - x);
        if (v) { const m = 210 * dt; x += goal != null ? v * Math.min(m, Math.abs(goal - x)) : v * m; d = v; step += dt * 12 } else step = 0; x = Math.max(16, Math.min(W - 16, x));
        elf += Math.sign(eg - elf) * Math.min(Math.abs(eg - elf), (90 + t * 2) * dt); next -= dt;
        if (next < 0) { next = Math.max(.36, .72 - t * .009); const r = hash(++n, Math.random()); items.push({ x: elf, y: PX.top + 32, v: 20, k: r < .22 ? 'coal' : r < .31 ? 'chili' : 'momo' }); eg = 16 + Math.random() * (W - 32) }
        const cy = H - 48; for (const i of items) { const o = i.y; i.v = Math.min(i.v + 150 * dt, 95 + t * 1.6 + (H > 300 ? 60 : 0)); i.y += i.v * dt; if (o < cy + 2 && i.y >= cy - 3 && Math.abs(i.x - x) < 19) { i.dead = 1; if (i.k === 'coal') { api.score(-2); api.sfx.bad(); hurt = .4; fx.burst(x, cy, ['X', 'x', 'k']); fx.pop(x, cy - 16, '-2', 'p') } else { const p = i.k === 'chili' ? 3 : 1; api.score(p); got++; p > 1 ? api.sfx.great() : api.sfx.good(); fx.burst(x, cy, p > 1 ? ['R', 'g', 'G'] : ['W', 'F'], 7); fx.pop(x, cy - 16, '+' + p, p > 1 ? 'g' : 'W') } } else if (i.y > H - 14) { i.dead = 1; fx.burst(i.x, H - 14, i.k === 'coal' ? 'X' : 'F', 6) } } items = items.filter(i => !i.dead);
      },
      draw() {
        const { W, H, top } = PX, f = H - 14; if (bw !== W || bh !== H) { bw = W; bh = H; bg = PX.on(PX.make(W, H), () => {
          SCENE.plank(0, 0, W, H, 'c', 'B', 'C'); SCENE.brick(0, H - 60, W, 60, 'r', 'm', 'R'); R(0, H - 62, W, 3, 'o'); R(0, H - 59, W, 1, 'b'); const wy = Math.round(top + 32 + (H - top - 92) * .28), wh = Math.min(74, H - 72 - wy); for (const wx of W > 240 ? [W * .25 | 0, W * .75 | 0] : [W >> 1]) { R(wx - 41, wy - 3, 82, wh + 6, 'k'); R(wx - 39, wy - 1, 78, wh + 2, 'C'); draw(PX.gradient(74, wh - 4, ['#171a4d', '#6a4a93', '#ff9fbf']), wx - 37, wy + 1); draw(SCENE.mountains(74, wh * .6 | 0), wx - 37, wy + wh - 3 - (wh * .6 | 0)); R(wx - 1, wy, 2, wh, 'C'); R(wx - 39, wy + (wh >> 1), 78, 2, 'C'); R(wx - 41, wy + wh + 1, 82, 3, 'W') }
          R(0, top + 30, W, 6, 'k'); R(0, top + 31, W, 4, 'o'); R(0, top + 34, W, 1, 'c'); R(0, f, W, 14, 'b'); for (let i = 0; i < W; i += 16) { R(i, f + 1, 15, 6, 'B'); R(i - 8, f + 8, 15, 6, 'B') } }) }
        draw(bg, 0, 0); for (const lx of [W * .12, W * .88]) { const y = top + 50 + Math.sin(t * 2 + lx) * 1; R(lx, top + 36, 1, y - top - 40, 'k'); disc(lx, y, 6, 'k'); disc(lx, y, 5, 'R'); R(lx - 1, y - 3, 3, 7, 'G'); glow(lx, y, 20, 'g', .08) }
        put(SP.elf[t * 10 & 1], elf, top + 31, eg < elf); for (const i of items) put(SP[i.k], i.x, i.y + 5);
        const y = f + 1; if (!(hurt > 0 && (t * 20 & 1))) { put(step ? SP.girl[(step | 0) % 4] : SP.girl[0], x, y, d < 0); R(x - 8, y - 23, 3, 8, 'S'); R(x + 5, y - 23, 3, 8, 'S'); R(x - 18, y - 32, 36, 11, 'k'); R(x - 17, y - 31, 34, 9, 'o'); R(x - 17, y - 25, 34, 3, 'C'); for (let k = -15; k < 16; k += 5) R(x + k, y - 30, 1, 8, 'C'); R(x - 17, y - 31, 34, 1, 'Y'); for (let k = 0; k < Math.min(3, got); k++) { R(x - 13 + k * 9, y - 36, 8, 4, 'F'); R(x - 12 + k * 9, y - 37, 6, 1, 'F'); R(x - 10 + k * 9, y - 36, 1, 2, 'f') } for (let k = 0; k < 3; k++) { const a = (t * .8 + k / 3) % 1; PX.g.globalAlpha = .5 * (1 - a); disc(x - 9 + k * 9, y - 38 - a * 14, 2, 'W'); PX.g.globalAlpha = 1 } }
      }
    };
  }
});
