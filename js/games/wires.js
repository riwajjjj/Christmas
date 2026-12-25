/* Untangle the lights: drag the bulbs until no wires cross. Always solvable: it starts solved, then gets shuffled. */
NP.job('wires', {
  how: 'Drag the bulbs until no wires cross. Red wires are crossing something. Undo as many knots as you can. On a keyboard, space picks the next bulb and arrows move it.',
  time: 100, goals: [2, 4, 6], unit: 'knots undone',
  make(api) {
    const { R, disc, draw, glow, line, fx, hash } = PX, col = ['G', 'p', 'L', 'l', 'R']; let t = 0, N, E, lvl = 0, held = -1, off, cur = -1, won = 0, bad, bg, bw, bh;
    const box = () => { const w = Math.min(PX.W - 28, 300), y = PX.top + 14; return { x: (PX.W - w) / 2, y, w, h: PX.H - y - 34 } };
    const px = p => { const b = box(); return [b.x + p.x * b.w, b.y + p.y * b.h] };
    const cross = (a, b) => { if (a.some(q => b.includes(q))) return false; const [p, q, r, s] = [...a, ...b].map(i => px(N[i])), o = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])); return o(p, q, r) !== o(p, q, s) && o(r, s, p) !== o(r, s, q) };
    const check = () => { bad = E.map(() => 0); let n = 0; for (let i = 0; i < E.length; i++) for (let j = 0; j < i; j++) if (cross(E[i], E[j])) { bad[i] = bad[j] = 1; n++ } return n };
    const make = () => {
      const n = Math.min(10, 5 + lvl); E = []; for (let i = 0; i < n; i++) E.push([i, (i + 1) % n]); const ch = []; for (let k = 0; k < 60 && ch.length < Math.ceil(n / 2.4); k++) { const a = Math.random() * n | 0, b = Math.random() * n | 0, [p, q] = a < b ? [a, b] : [b, a]; if (q - p < 2 || (p === 0 && q === n - 1) || ch.some(([r, s]) => (r === p && s === q) || (p < r && r < q && q < s) || (r < p && p < s && s < q))) continue; ch.push([p, q]) } E.push(...ch);
      let tries = 0; do { const o = [...Array(n).keys()].sort(() => Math.random() - .5); N = []; o.forEach((v, i) => { const a = i / n * 6.283 + .3; N[v] = { x: .5 + Math.cos(a) * .44, y: .5 + Math.sin(a) * .44 } }) } while (check() < Math.min(6, n - 3) && ++tries < 80); won = 0; held = cur = -1;
    }; make();
    const drop = () => { held = -1; if (!won && check() === 0) { won = 1.1; api.score(1); api.sfx.win(); N.forEach((p, i) => { const [x, y] = px(p); fx.burst(x, y, ['Y', col[i % 5]], 8) }); fx.pop(PX.W / 2, PX.H / 2 - 10, 'UNTANGLED!', 'G') } };
    const set = (i, x, y) => { const b = box(); N[i].x = Math.max(0, Math.min(1, (x - b.x) / b.w)); N[i].y = Math.max(0, Math.min(1, (y - b.y) / b.h)); check() };
    return {
      solve() { N.forEach((p, i) => { const a = i / N.length * 6.283; p.x = .5 + Math.cos(a) * .44; p.y = .5 + Math.sin(a) * .44 }); drop() },
      tap(x, y) { if (won) return; let b = 18; N.forEach((p, i) => { const [a, c] = px(p), d = Math.hypot(a - x, c - y); if (d < b) { b = d; held = i; off = [a - x, c - y] } }); if (held >= 0) { cur = -1; api.sfx.tap() } },
      move(x, y) { if (held >= 0 && !won) set(held, x + off[0], y + off[1]) }, up() { if (held >= 0) drop() },
      key(k) { if (k === 'Space') { cur = (cur + 1) % N.length; api.sfx.tap() } },
      update(dt) { t += dt; if (won > 0 && (won -= dt) <= 0) { lvl++; make() } if (cur >= 0 && !won) { const k = api.keys, a = (k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0), b = (k.ArrowDown ? 1 : 0) - (k.ArrowUp ? 1 : 0); if (a || b) { const [x, y] = px(N[cur]); set(cur, x + a * 95 * dt, y + b * 95 * dt); this.was = 1 } else if (this.was) { this.was = 0; drop() } } },
      draw() {
        const { W, H, top } = PX; if (bw !== W || bh !== H) { bw = W; bh = H; bg = PX.on(PX.make(W, H), () => { SCENE.plank(0, 0, W, H, 'n', 'd', '#177a58'); const b = box(); R(b.x - 11, b.y - 9, b.w + 22, b.h + 20, 'k'); R(b.x - 9, b.y - 7, b.w + 18, b.h + 16, 'C'); R(b.x - 9, b.y - 7, b.w + 18, 1, 'o'); R(b.x - 7, b.y - 5, b.w + 14, b.h + 12, 'M'); for (let y = 0; y < b.h + 10; y += 8) for (let x = 0; x < b.w + 12; x += 8) R(b.x - 5 + x, b.y - 3 + y, 1, 1, 'N'); R(0, H - 13, W, 13, 'k'); R(0, H - 12, W, 12, 'c'); R(0, H - 12, W, 1, 'o') }) }
        draw(bg, 0, 0); E.forEach(([a, b], i) => { const p = px(N[a]), q = px(N[b]), c = won ? 'G' : bad[i] ? 'R' : 'E'; for (const [dx, dy, cc] of [[0, 1, 'k'], [1, 0, 'k'], [0, 0, c]]) line(p[0] + dx, p[1] + dy, q[0] + dx, q[1] + dy, cc) });
        N.forEach((p, i) => { const [x, y] = px(p).map(Math.round), ok = won || !E.some((e, k) => bad[k] && e.includes(i)), c = col[i % 5], big = held === i || cur === i; if (ok) glow(x, y, 13, c, .13); if (big) disc(x, y, 9, 'W'); disc(x, y, 7, 'k'); disc(x, y, 6, ok ? c : 'X'); disc(x + 1, y + 1, 4, ok ? c : 'X'); R(x - 3, y - 4, 3, 2, ok ? 'W' : 'x'); R(x - 4, y - 3, 1, 3, ok ? 'W' : 'x'); R(x - 2, y - 10, 5, 3, 'k'); R(x - 1, y - 9, 3, 2, 'x') });
        PX.put(PX.SP.sit, W - 16, H - 11, true); PX.text('KNOT ' + (lvl + 1), 6, H - 24, 'Y', { left: 1 });
      }
    };
  }
});
