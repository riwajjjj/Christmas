/* Rooftop drop: fly over the city and drop presents down the glowing chimneys. */
NP.job('drop', {
  how: 'Tap (or press space) to drop a present down a glowing chimney. Let go early: the city keeps moving while it falls.',
  time: 45, goals: [8, 14, 20], unit: 'presents delivered',
  make(api) {
    const { R, disc, put, draw, glow, snow, fx, hash, SP, gradient } = PX; let t = 0, roofs = [], gifts = [], wait = 0, dry = 0, run = 0, n = 0, bg, bw, bh;
    const cols = [['r', 'm', 'R'], ['n', 'd', 'E'], ['N', 'M', 'u'], ['C', 'c', 'o']], skins = [SP.gift(), SP.gift('P', 'p', 'R', 'r'), SP.gift('L', 'u', 'W', 'w')];
    const sx = () => Math.max(46, Math.round(PX.W * .24)), sy = () => PX.top + 26 + (api.calm ? 0 : Math.sin(t * 2.2) * 4), v = () => 62 + t, grav = () => 2 * (PX.H - 62 - PX.top - 40) / .72;
    const add = x => { const w = 38 + hash(++n) * 22 | 0, chim = ++dry >= 2 || hash(n, 2) < .5; if (chim) dry = 0; roofs.push({ x, w, h: 34 + hash(n, 3) * Math.min(64, PX.H * .2) | 0, chim, c: w * (.3 + hash(n, 4) * .4) | 0, k: hash(n, 5) * 4 | 0, kind: hash(n, 6) * 3 | 0, n }) };
    const fill = () => { while (!roofs.length || roofs.at(-1).x + roofs.at(-1).w < PX.W + 60) add(roofs.length ? roofs.at(-1).x + roofs.at(-1).w + 5 : 30) }; fill();
    const go = () => { if (wait > 0) return; wait = .26; gifts.push({ x: sx() - 6, y: sy() + 8, v: 10, s: skins[gifts.length % 3] }); api.sfx.throw() };
    return {
      tap: go, key: k => (k === 'Space' || k === 'ArrowDown') && go(),
      bot: () => roofs.some(r => { if (!r.chim || r.done || r.aim) return; const d = PX.H - r.h - 14 - sy() - 8, f = (-10 + Math.sqrt(100 + 2 * grav() * d)) / grav(); if (Math.abs(r.x + r.c - v() * f - sx() + 6) < 2.5) return r.aim = 1 }) && go(),
      update(dt) {
        t += dt; wait -= dt; const s = v() * dt; roofs.forEach(r => r.x -= s); roofs = roofs.filter(r => r.x + r.w > -20); fill();
        for (const g of gifts) {
          g.v += grav() * dt; g.y += g.v * dt;
          for (const r of roofs) {
            const top = PX.H - r.h, cx = r.x + r.c;
            if (r.chim && !r.done && Math.abs(g.x - cx) < 9 && g.y > top - 16) { r.done = g.dead = 1; run++; api.score(1); run > 2 ? api.sfx.great() : api.sfx.good(); fx.burst(cx, top - 16, ['G', 'R', 'W', 'P']); fx.pop(cx, top - 34, run > 2 ? run + ' IN A ROW' : ['YES!', 'MERRY!', 'NICE!'][r.n % 3], run > 2 ? 'G' : 'W'); break }
            if (g.x > r.x - 3 && g.x < r.x + r.w + 3 && g.y > top - 2) { g.dead = 1; run = 0; api.sfx.bad(); fx.burst(g.x, top - 2, ['W', 'w']); fx.pop(g.x, top - 20, ['OOPS', 'MY ROOF!', 'SPLAT'][r.n % 3], 'P'); break }
          }
          if (g.y > PX.H + 9) { g.dead = 1; run = 0 }
        }
        gifts = gifts.filter(g => !g.dead);
      },
      draw() {
        const { W, H } = PX; if (bw !== W || bh !== H) { bw = W; bh = H; bg = [gradient(W, H, ['#0b0b2b', '#1b1f58', '#3b3a86', '#a2559b', '#ff9fbf']), SCENE.mountains(W * 2, 90), SCENE.city(W * 2, 74)]; bg[1] = PX.on(PX.make(W * 4, 90), () => { draw(bg[1], 0, 0); draw(bg[1], W * 2, 0) }); bg[2] = PX.on(PX.make(W * 4, 74), () => { draw(bg[2], 0, 0); draw(bg[2], W * 2, 0) }) }
        draw(bg[0], 0, 0); for (let i = 0; i < 50; i++) R(hash(i, 1) * W, hash(i, 2) * H * .5, 1, 1, i % 3 ? 'v' : 'W'); glow(W * .78, PX.top + 26, 30, 'P', .07); disc(W * .78, PX.top + 26, 13, 'Y'); disc(W * .78 - 1, PX.top + 25, 11, 'W'); disc(W * .78 + 4, PX.top + 28, 2, 'Y');
        draw(bg[1], -(t * 5 % (W * 2)), H - 138); draw(bg[2], -(t * 16 % (W * 2)), H - 92); R(0, H - 20, W, 20, '#1f2f5e');
        for (const r of roofs) {
          const x = Math.round(r.x), y = H - r.h, [a, b, l] = cols[r.k];
          if (r.chim) { const cx = x + r.c; if (!r.done) glow(cx, y - 13, 14, 'G', .13); R(cx - 6, y - 13, 13, 15, 'k'); R(cx - 5, y - 12, 11, 14, 'r'); for (let j = 0; j < 12; j += 4) { R(cx - 5, y - 9 + j, 11, 1, 'm'); R(cx - 3 + j % 8, y - 12 + j, 1, 3, 'm') } R(cx - 8, y - 16, 17, 5, 'k'); R(cx - 7, y - 15, 15, 3, r.done ? 'x' : 'G'); if (!r.done) R(cx - 6, y - 15, 5, 1, 'W') }
          else if (r.kind === 0) { const m = x + (r.w >> 1); R(m - 8, y - 13, 16, 11, 'k'); R(m - 6, y - 15, 12, 2, 'k'); R(m - 7, y - 12, 3, 9, 'X'); R(m - 7, y - 3, 2, 4, 'k'); R(m + 5, y - 3, 2, 4, 'k'); R(m - 6, y - 16, 12, 2, 'W') }
          else if (r.kind === 1) for (let j = 0; j < 12; j++) { const q = (r.w / 2 + 3) * j / 12; R(x + r.w / 2 - q, y - 12 + j, q * 2, 1, j < 7 ? 'W' : j < 8 ? 'w' : 'b') }
          else { R(x + 5, y - 14, 1, 14, 'k'); for (let i = 0; i < 5; i++) R(x + 8 + i * 6, y - 12 + (t * 4 + i & 1), 5, 5, 'LWREG'[i]); R(x + 5, y - 13, r.w - 10, 1, 'k'); R(x + r.w - 5, y - 14, 1, 14, 'k') }
          R(x - 1, y, r.w + 2, H, 'k'); SCENE.brick(x, y, r.w, r.h, a, b, l); R(x + r.w - 5, y, 5, r.h, b);
          for (let i = 6; i < r.w - 11; i += 11) for (let j = 9; j < r.h; j += 14) { const lit = hash(r.n + i, j) > .35; R(x + i - 1, y + j - 1, 7, 9, 'k'); R(x + i, y + j, 5, 7, lit ? 'G' : 'M'); if (lit) R(x + i, y + j, 5, 2, 'Y'); R(x + i - 1, y + j + 8, 7, 1, 'W') }
          for (let i = -3; i < r.w + 3; i++) { const q = 3 + Math.round(hash(i >> 1, r.n) * 3); R(x + i, y - 2, 1, q, 'W'); R(x + i, y - 2 + q, 1, 1, 'w') }
        }
        for (const g of gifts) put(g.s, g.x, g.y + 6);
        const x = sx(), y = Math.round(sy()), f = t * 9 & 1; PX.line(x + 8, y + 1, x + 24, y + 3, 'G'); put(SP.deer[f], x + 30, y + 11 + f); put(SP.sleigh, x - 6, y + 10); for (let i = 0; i < 5; i++) R(x - 22 - (t * 40 + i * 9) % 30, y + 4 + hash(i) * 6, 2, 1, i & 1 ? 'G' : 'W'); snow(t, t * 40);
      }
    };
  }
});
