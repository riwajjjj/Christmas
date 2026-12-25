/* Sledge hill: the two of you and Mochi, one sledge, far too many trees. */
NP.job('sled', {
    how: 'You, {from} and the cat are sharing one sledge. Drag or use the arrow keys to steer. Follow the hearts, hit the ramps to fly over things, and dodge the trees. A crash costs 3 hearts.',
    time: 45, goals: [25, 45, 70], unit: 'hearts collected',
    make(api) {
        const { R, disc, put, draw, glow, fx, hash, SP, on, make, outline } = PX; const seed = Math.random() * 1e3;
        let t = 0, D = 0, v = 70, x = 0, vx = 0, goal = null, z = 0, vz = 0, hurt = 0, row = 0, path = 0, drift = 0, things = [], trail = [], run = 0;
        const half = () => Math.min(PX.W / 2 - 20, 105), sy = () => Math.round(PX.top + (PX.H - PX.top) * .3), rnd = k => hash(row + seed, k);
        const pine = [0, 1].map(k => outline(on(make(25, 34 - k * 6), () => { const h = 29 - k * 6; R(11, h, 4, 5, 'b'); for (let j = 0; j < h; j++) { const q = Math.round(1 + j / h * 11 * (.6 + (j % 8) / 18)), s = j % 8 < 3 && j < h - 2; R(12 - q, j, q * 2 + 1, 1, s ? 'W' : 'E'); R(13, j, q, 1, s ? 'w' : 'n'); if (!s && q > 5) R(12 + q - 2, j, 3, 1, 'd') } })));
        const rock = PX.spr(['....WWWWWW....', '..WWWWWWWWWW..', '.WWwxxWWwxxXW.', '.xxxxxxxxxXXX.', 'xxuxxxxxXXXXXX', 'xxxxxxXXXXXXXX', '.XXXXXXXXXXXX.']);
        const ramp = PX.spr(['..CCCCCCCCCCCCCCCCCC..', '.CoooooooooooooooooC..'.slice(0, 22), '.CoRRooRRooRRooRRooCC.', 'CCooRRooRRooRRooRRooCC', 'CCoRRooRRooRRooRRoooCC', 'CooooooooooooooooooooC', 'cccccccccccccccccccccc', 'bbbbbbbbbbbbbbbbbbbbbb']);
        const crew = outline(on(make(30, 36), () => { draw(SP.boy[0], 9, 0); draw(SP.girl[0], 5, 8); R(3, 26, 24, 7, 'R'); R(3, 26, 24, 1, 'p'); R(3, 31, 24, 2, 'r'); R(1, 33, 28, 2, 'G'); R(1, 24, 2, 9, 'G'); R(27, 24, 2, 9, 'G'); draw(SP.sit, 16, 20) }));
        const spawn = () => {
            while (row * 24 < D + PX.H + 60) {
                row++; const y = row * 24, h = half(); if (rnd(1) < .2) drift = (rnd(2) - .5) * 2; path += drift * 15; if (path > h - 22) { path = h - 22; drift = -.7 } if (path < 22 - h) { path = 22 - h; drift = .7 }
                if (row < 9) continue; const rampy = row % 23 === 0, after = row % 23 > 0 && row % 23 < 4;
                if (rampy) things.push({ k: 'ramp', x: path, y }); else if (after) { things.push({ k: 'heart', x: path, y, air: 1 }); if (row % 23 === 2) for (let i = -h + 10; i < h; i += 27) things.push({ k: 'snowman', x: i, y: y + 8 }) } else if (row % 9 < 6) things.push({ k: 'heart', x: path, y });
                if (!after && !rampy) for (let i = 0; i < 2 + (row > 80); i++) { const ox = (rnd(5 + i) - .5) * 2 * h; if (Math.abs(ox - path) > 27 - Math.min(5, row / 40) && rnd(9 + i) < .42 + row / 700) things.push({ k: ['tree', 'tree', 'tree2', 'rock', 'snowman', 'sick'][rnd(12 + i) * 6 | 0], x: ox, y: y + rnd(15 + i) * 10 }) }
                if (rnd(20) > .95) things.push({ k: 'gift', x: path + (path > 0 ? -22 : 22), y });
            }
        }; spawn();
        return {
            bot() { const n = things.filter(o => o.y > D + sy() - 4 && /heart|ramp/.test(o.k)).sort((a, b) => a.y - b.y)[0]; if (n) goal = n.x },
            tap: a => goal = a - PX.W / 2, move: a => goal = a - PX.W / 2,
            update(dt) {
                t += dt; hurt = Math.max(0, hurt - dt); const h = half(); v += ((hurt > .7 ? 25 : 78 + t * 1.5) - v) * Math.min(1, dt * 4); D += v * dt;
                let a = 0; if (api.keys.ArrowLeft || api.keys.KeyA) a = -1; if (api.keys.ArrowRight || api.keys.KeyD) a = 1; if (a) goal = null; else if (goal != null) a = Math.max(-1, Math.min(1, (goal - x) / 14));
                vx += (a * 150 - vx) * Math.min(1, dt * 10); x = Math.max(6 - h, Math.min(h - 6, x + vx * dt));
                if (z > 0 || vz > 0) { z += vz * dt; vz -= 190 * dt; if (z <= 0) { z = vz = 0; fx.burst(PX.W / 2 + x, sy() + 3, ['W', 'v'], 16); api.sfx.step() } }
                trail.push({ x, y: D + sy(), up: z > 0 }); if (trail.length > 90) trail.shift(); spawn(); const y = D + sy(), cx = PX.W / 2 + x;
                for (const o of things) {
                    const dx = Math.abs(o.x - x), dy = Math.abs(o.y - y); if (o.gone || dy > 9) continue;
                    if (o.k === 'heart' || o.k === 'gift') { if (dx < 15) { o.gone = 1; const p = o.k === 'gift' ? 5 : 1; api.score(p); run++; p > 1 ? api.sfx.great() : api.sfx.good(); fx.burst(PX.W / 2 + o.x, sy() - 8, ['R', 'P', 'W'], 6); if (p > 1) fx.pop(cx, sy() - 38, '+5', 'G'); else if (run % 15 === 0) fx.pop(cx, sy() - 38, run + ' IN A ROW', 'P') } }
                    else if (o.k === 'ramp') { if (dx < 17 && !z) { vz = 95; z = .1; api.sfx.throw(); fx.pop(cx, sy() - 40, ['WHEEE!', 'WOOO!', 'MRRP?!'][o.y / 24 / 23 % 3 | 0], 'Y') } }
                    else if (!z && !hurt && dx < 12 && dy < 6) { hurt = 1.5; run = 0; o.hit = 1; api.score(-3); api.sfx.bad(); fx.burst(cx, sy() - 8, ['W', 'w', 'E'], 22); fx.pop(cx, sy() - 40, { sick: 'SORRY! -3', snowman: 'SPLAT! -3', rock: 'OW! -3' }[o.k] || 'TREE! -3', 'p') }
                }
                things = things.filter(o => o.y > D - 40 && !o.gone && !(o.hit && o.k === 'snowman'));
            },
            draw() {
                const { W, H } = PX, m = W / 2, h = half(), d = Math.round(D); R(0, 0, W, H, 'W');
                for (let j = 0; j < H; j++) { const y = j + d, l = m - h - 10 + Math.sin(y * .03) * 4, r = m + h + 10 + Math.sin(y * .026 + 2) * 4; R(0, j, l, 1, 'v'); R(l, j, 4, 1, y & 1 ? 'v' : 'w'); R(l + 4, j, 5, 1, 'w'); R(r, j, W, 1, 'v'); R(r - 4, j, 4, 1, y & 1 ? 'v' : 'w'); R(r - 9, j, 5, 1, 'w') }
                for (let i = Math.floor(d / 11); i < (d + H) / 11; i++) { const y = i * 11 - d, a = m + (hash(i, 1) - .5) * h * 2; R(a, y, 4 + hash(i, 2) * 6, 1, 'w'); if (i % 3 === 0) { const b = m + (hash(i, 3) - .5) * h * 1.8; R(b, y, 14, 2, 'w'); R(b + 3, y + 2, 8, 1, 'w') } }
                for (const q of trail) if (!q.up) { const j = q.y - d; R(m + q.x - 11, j, 2, 3, 'v'); R(m + q.x + 9, j, 2, 3, 'v') }
                const S = sy(), list = things.filter(o => o.y - d < H + 40).map(o => ({ o, y: o.y - d }));
                for (let i = Math.floor(d / 17) - 1; i < (d + H) / 17 + 3; i++) for (const s of [-1, 1]) for (let k = 0; k * 21 < W / 2 - h + 10; k++) list.push({ e: 1, x: m + s * (h + 19 + k * 21 + hash(i, k + s) * 9), y: i * 17 - d + hash(i, k + 5 * s) * 8, k: hash(i, k) > .4 ? 0 : 1 });
                list.push({ me: 1, y: S + 1 }); list.sort((a, b) => (a.o?.k === 'ramp' ? -1 : 0) - (b.o?.k === 'ramp' ? -1 : 0) || a.y - b.y);
                for (const { o, e, me, x: ex, y, k } of list) {
                    if (e) { put(pine[k], ex, y + 4); continue }
                    if (me) { const c = m + x; if (z > 0) { R(c - 11, S + 1, 22, 3, 'u') } else R(c - 14, S + 1, 28, 3, 'v'); if (hurt && (t * 16 & 1)) continue; put(crew, c + (hurt > .7 ? Math.sin(t * 40) * 2 : 0), S + 4 - z - (z ? 0 : (t * 14 & 1)), vx < -20); if (!z && !hurt) for (let i = 0; i < 4; i++) R(c + (i & 1 ? 13 : -15) + hash(t * 30 | 0, i) * 5 - 2, S - hash(i, t * 30 | 0) * 8, 2, 2, i > 1 ? 'W' : 'v'); continue }
                    const c = m + o.x; if (o.k === 'heart') { const b = Math.sin(t * 6 + o.y) * 1.5; R(c - 3, y + 2, 7, 1, 'v'); put(SP.heart, c, y - (o.air ? 12 : 1) + b) } else if (o.k === 'gift') { glow(c, y - 5, 12, 'G', .1); put(SP.gift('G', 'g', 'R', 'r'), c, y + 2) } else if (o.k === 'ramp') { R(c - 13, y + 4, 26, 3, 'v'); put(ramp, c, y + 6) } else { R(c - 9, y + 2, 20, 2, 'v'); const s = { tree: pine[0], tree2: pine[1], rock, snowman: PX.sman ||= SP.snowman(), sick: SP.sick }[o.k]; put(s, c, y + 4) }
                }
                PX.snow(t, x * .2);
            }
        };
    }
});