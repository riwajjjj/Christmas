/* Lost parcels: a memory game against the clock. Clear a shelf and a new one arrives. */
NP.job('post', {
  how: 'Open two boxes at a time and find the pairs. Clear the shelf and another one arrives. On a keyboard, use arrows and space.',
  time: 75, goals: [6, 11, 16], unit: 'pairs found',
  make(api) {
    const { R, draw, put, fx, SP, hash } = PX, pics = ['momo', 'heart', 'tulip', 'sit', 'star', 'chili', 'coal', 'rooster', 'dog', 'note']; let t = 0, cards, open = [], wait = 0, cur = null, bg, bw, bh, sh = 0;
    const shape = () => PX.W > PX.H ? [4, 3] : [3, 4];
    const deal = () => { const p = [...pics].sort(() => Math.random() - .5).slice(0, 6); cards = [...p, ...p].sort(() => Math.random() - .5).map(k => ({ k, u: 0, up: 0 })); open = []; sh++ }; deal();
    const geo = i => { const [c, r] = shape(), y0 = PX.top + 6, h = (PX.H - y0 - 16) / r, w = Math.min(h * 1.15, (PX.W - 12) / c); return { x: Math.round(PX.W / 2 + (i % c - (c - 1) / 2) * w), y: Math.round(y0 + h * ((i / c | 0) + 1)), w: Math.round(w), h: Math.round(h) } };
    const flip = i => { const c = cards[i]; if (!c || c.up || c.gone || wait > 0 || open.length > 1) return; c.up = 1; open.push(i); api.sfx.tap(); if (open.length < 2) return; const [a, b] = open.map(q => cards[q]); if (a.k === b.k) { a.gone = b.gone = 1; open.forEach(q => { const g = geo(q); fx.burst(g.x, g.y - g.h / 2, ['G', 'P', 'W']) }); const g = geo(i); fx.pop(g.x, g.y - g.h + 4, 'PAIR!', 'G'); api.score(1); api.sfx.great(); open = []; if (cards.every(q => q.gone)) wait = .7 } else wait = .65 };
    return {
      get cards() { return cards }, flip, tap(x, y) { cur = null; for (let i = 0; i < 12; i++) { const g = geo(i); if (Math.abs(x - g.x) < g.w / 2 && y > g.y - g.h && y <= g.y) return flip(i) } },
      key(k) { if (k === 'Space') return flip(cur ??= 0); const [c] = shape(), m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -c, ArrowDown: c }[k]; if (m) { cur = cur == null ? 0 : cur + m >= 0 && cur + m < 12 && (Math.abs(m) === c || (cur / c | 0) === ((cur + m) / c | 0)) ? cur + m : cur } },
      update(dt) { t += dt; if (wait > 0 && (wait -= dt) <= 0) { if (cards.every(q => q.gone)) deal(); else { open.forEach(i => cards[i].up = 0); open = [] } } cards.forEach(c => c.u += Math.sign(c.up - c.u) * Math.min(Math.abs(c.up - c.u), dt * 7)) },
      draw() {
        const { W, H } = PX, [c, r] = shape(); if (bw !== W || bh !== H) { bw = W; bh = H; bg = PX.on(PX.make(W, H), () => { SCENE.brick(0, 0, W, H, 'r', 'm', 'R', 14, 7); const a = geo(0), b = geo(11), x0 = a.x - a.w / 2 - 4, x1 = b.x + b.w / 2 + 4; R(x0 - 2, a.y - a.h - 2, x1 - x0 + 4, H, 'k'); R(x0, a.y - a.h, x1 - x0, H, 'b'); for (let j = 0; j < r; j++) { const y = geo(j * c).y; R(x0, y, x1 - x0, 5, 'C'); R(x0, y, x1 - x0, 1, 'o'); R(x0, y + 4, x1 - x0, 1, 'c') } R(x0, a.y - a.h, 3, H, 'c'); R(x1 - 3, a.y - a.h, 3, H, 'c') }) }
        draw(bg, 0, 0); cards.forEach((q, i) => { const g = geo(i), bx = Math.min(g.w - 8, g.h - 14, 46), x = g.x - (bx >> 1), y = g.y - bx; if (q.gone && q.u >= 1) { PX.g.globalAlpha = .35; put(face(q.k), g.x, g.y - 3, false, bx > 34 ? 2 : 1); PX.g.globalAlpha = 1 } else {
          const o = Math.round(q.u * 7); if (q.u > .4) { const s = bx > 32 ? 2 : 1, f = face(q.k); R(x - 1, y - 1, bx + 2, bx + 1, 'k'); R(x, y, bx, bx, 'Y'); R(x, y, bx, 3, 'F'); put(f, g.x, g.y - (bx - f.height * s) / 2, false, s) }
          else { const k = ['R', 'E', 'p', 'u'][(i + sh) % 4], d = ['r', 'n', 'q', 'N'][(i + sh) % 4]; R(x - 1, y - 1 + o, bx + 2, bx + 1 - o, 'k'); R(x, y + o, bx, bx - o, k); R(x + bx - 3, y + o, 3, bx - o, d); R(x, g.y - 3, bx, 3, d); R(g.x - 2, y + o, 5, bx - o, 'G'); R(g.x + 2, y + o, 1, bx - o, 'g'); R(x, y + (bx >> 1), bx, 4, 'G'); R(x, y + (bx >> 1) + 3, bx, 1, 'g'); R(g.x - 7, y - 4 + o, 6, 4, 'k'); R(g.x + 2, y - 4 + o, 6, 4, 'k'); R(g.x - 6, y - 3 + o, 4, 3, 'G'); R(g.x + 3, y - 3 + o, 4, 3, 'G') } }
          if (cur === i) { R(x - 4, y - 7, bx + 8, 2, 'W'); R(x - 4, g.y - 1, bx + 8, 2, 'W'); R(x - 4, y - 7, 2, bx + 8, 'W'); R(x + bx + 2, y - 7, 2, bx + 8, 'W') } });
      }
    };
    function face(k) { return SP[k] }
  }
});
