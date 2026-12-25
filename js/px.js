/* =====================================================================
   PIXEL ENGINE. Everything is drawn on one tiny canvas (about 190 pixels
   on its short side) and blown up by a whole number, so pixels stay square.
   ===================================================================== */
window.PX = (() => {
    // the whole game uses only these colours. One letter each, used in the sprites below.
    const P = {
        k: '#150a22',
        W: '#ffffff',
        w: '#cdd6f7',
        v: '#97a2dc',
        u: '#6672b5',
        R: '#cf2d50',
        r: '#8a1a3e',
        m: '#4f0e2c',
        P: '#ffb9d0',
        p: '#f27fa5',
        q: '#c4527f',
        E: '#23a36c',
        n: '#12694c',
        d: '#0a4038',
        l: '#6fd08c',
        N: '#2c3a78',
        M: '#1b2352',
        B: '#6b3b28',
        b: '#3d1f24',
        C: '#c0803f',
        c: '#8a5230',
        o: '#e5ab66',
        S: '#ffd3ab',
        s: '#e79d7a',
        H: '#33203a',
        h: '#5b3b55',
        e: '#1c1024',
        G: '#ffd75e',
        g: '#f29a38',
        Y: '#fff5c2',
        L: '#86dcff',
        x: '#777c9b',
        X: '#454966',
        F: '#f3ece1',
        f: '#d9c3b0'
    };
    const view = document.querySelector('#view'), vc = view.getContext('2d');
    let g = vc, W = 200, H = 200, S = 4, top = 14;
    const make = (w, h) => {
        const a = document.createElement('canvas');
        a.width = Math.max(1, w);
        a.height = Math.max(1, h);
        return a
    };
    const on = (cv, f) => {
        const o = g;
        g = cv.getContext('2d');
        f();
        g = o;
        return cv
    };
    const hash = (a, b = 0) => {
        const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
        return n - Math.floor(n)
    };
    const R = (x, y, w, h, c) => {
        g.fillStyle = P[c] || c;
        g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
    };
    const disc = (x, y, r, c) => {
        x = Math.round(x);
        y = Math.round(y);
        g.fillStyle = P[c] || c;
        for (let j = -r; j <= r; j++) {
            const w = Math.floor(Math.sqrt(Math.max(0, r * r - j * j + r * .8)));
            g.fillRect(x - w, y + j, w * 2 + 1, 1)
        }
    };
    const line = (x0, y0, x1, y1, c, f) => {
        x0 |= 0;
        y0 |= 0;
        x1 |= 0;
        y1 |= 0;
        const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
        let e = dx + dy, i = 0;
        g.fillStyle = P[c] || c;
        for (; ;) {
            f ? f(x0, y0, i) : g.fillRect(x0, y0, 1, 1);
            i++;
            if (x0 === x1 && y0 === y1) break;
            const q = 2 * e;
            if (q >= dy) {
                e += dy;
                x0 += sx
            }
            if (q <= dx) {
                e += dx;
                y0 += sy
            }
        }
    };
    const outline = (cv, col = 'k') => {
        const t = make(cv.width + 2, cv.height + 2), a = t.getContext('2d');
        for (const [i, j] of [[0, 1], [2, 1], [1, 0], [1, 2]]) a.drawImage(cv, i, j);
        a.globalCompositeOperation = 'source-in';
        a.fillStyle = P[col] || col;
        a.fillRect(0, 0, t.width, t.height);
        a.globalCompositeOperation = 'source-over';
        a.drawImage(cv, 1, 1);
        return t;
    };
    const spr = (rows, swap = {}, line = true) => {
        const cv = make(Math.max(...rows.map(r => r.length)), rows.length), a = cv.getContext('2d');
        rows.forEach((r, y) => [...r].forEach((ch, x) => {
            if (ch !== '.') {
                a.fillStyle = P[swap[ch] || ch];
                a.fillRect(x, y, 1, 1)
            }
        }));
        return line ? outline(cv) : cv;
    };
    // draw by top-left, or by feet (centre x, bottom y)
    const draw = (cv, x, y, flip, s = 1) => {
        x = Math.round(x);
        y = Math.round(y);
        g.imageSmoothingEnabled = false;
        if (flip) {
            g.save();
            g.translate(x + cv.width * s, y);
            g.scale(-1, 1);
            g.drawImage(cv, 0, 0, cv.width * s, cv.height * s);
            g.restore()
        } else g.drawImage(cv, x, y, cv.width * s, cv.height * s)
    };
    const put = (cv, x, y, flip, s = 1) => draw(cv, x - cv.width * s / 2, y - cv.height * s, flip, s);

    /* smooth gradients the old way: dithering between neighbouring colours */
    const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const rgb = c => {
        c = P[c] || c;
        return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
    };
    const gradient = (w, h, cols) => {
        const cv = make(w, h), a = cv.getContext('2d'), im = a.createImageData(w, h), cs = cols.map(rgb);
        for (let y = 0; y < h; y++) {
            const t = y / h * (cs.length - 1), i = t | 0, f = Math.max(0, Math.min(1, (t - i - .2) / .6));
            for (let x = 0; x < w; x++) {
                const c = cs[Math.min(cs.length - 1, i + (f > (B4[(y & 3) * 4 + (x & 3)] + .5) / 16 ? 1 : 0))],
                    k = (y * w + x) * 4;
                im.data[k] = c[0];
                im.data[k + 1] = c[1];
                im.data[k + 2] = c[2];
                im.data[k + 3] = 255
            }
        }
        a.putImageData(im, 0, 0);
        return cv;
    };
    const glow = (x, y, r, c = 'g', a = .1) => {
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = a;
        disc(x, y, r, c);
        disc(x, y, Math.round(r * .66), c);
        disc(x, y, Math.round(r * .36), c);
        g.restore()
    };

    /* text: an 8px pixel font, rasterised with no soft edges */
    let cache = new Map();
    const raw = (s, col) => {
        const id = s + col;
        if (cache.has(id)) return cache.get(id);
        const cv = make(s.length * 8, 9), a = cv.getContext('2d', {willReadFrequently: true});
        a.font = '8px "Press Start 2P",monospace';
        a.textBaseline = 'alphabetic';
        a.fillStyle = '#fff';
        [...s].forEach((ch, i) => a.fillText(ch, i * 8, 8, 8));
        const im = a.getImageData(0, 0, cv.width, 9), c = rgb(col);
        for (let i = 0; i < im.data.length; i += 4) {
            const o = im.data[i + 3] > 120;
            im.data[i] = c[0];
            im.data[i + 1] = c[1];
            im.data[i + 2] = c[2];
            im.data[i + 3] = o ? 255 : 0
        }
        a.putImageData(im, 0, 0);
        if (cache.size > 300) cache.clear();
        cache.set(id, cv);
        return cv;
    };
    const text = (s, x, y, c = 'W', o = {}) => {
        s = String(s);
        const id = 'o' + s + c + (o.line ?? 'k');
        let t = cache.get(id);
        if (!t) {
            t = o.line === null ? raw(s, c) : outline(raw(s, c), o.line ?? 'k');
            cache.set(id, t)
        }
        const w = t.width * (o.s || 1);
        x = o.left ? x : x - w / 2;
        if (o.keep) x = Math.max(1, Math.min(W - w - 1, x));
        draw(t, x, y, false, o.s || 1)
    };
    const logo = lines => {   // big letters with snow lying on them
        const w = Math.max(...lines.map(l => l.length)) * 16, cv = make(w, lines.length * 21 + 4),
            a = cv.getContext('2d', {willReadFrequently: true});
        a.imageSmoothingEnabled = false;
        lines.forEach((l, i) => a.drawImage(raw(l, 'W'), (w - l.length * 16) / 2, i * 21 + 2, l.length * 16, 18));
        const im = a.getImageData(0, 0, cv.width, cv.height), d = im.data, src = d.slice(),
            at = (x, y) => y >= 0 && src[(y * cv.width + x) * 4 + 3] > 0, set = (x, y, c) => {
                const q = rgb(c), k = (y * cv.width + x) * 4;
                d[k] = q[0];
                d[k + 1] = q[1];
                d[k + 2] = q[2];
                d[k + 3] = 255
            };
        for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (at(x, y)) {
            const j = (y - 2) % 21;
            set(x, y, j < 6 ? 'P' : j < 11 ? 'p' : 'R');
            let up = 0;
            while (up < 4 && at(x, y - up)) up++;
            if (up <= 2 + (hash(x >> 1, y >> 4) > .6 ? 1 : 0) && j < 9) set(x, y, 'W')
        }
        a.putImageData(im, 0, 0);
        const t = outline(outline(cv, 'm'), 'k'), out = make(t.width, t.height + 2), b = out.getContext('2d');
        b.drawImage(outline(outline(cv, 'k'), 'k'), 0, 2);
        b.drawImage(t, 0, 0);
        return out;
    };

    /* ---------------------------- SPRITES ---------------------------- */
    const legs = {
        a: ['...BB..BB...', '...BBB.BBB..'],
        b: ['..BB....BB..', '..BBB...BBB.'],
        c: ['....BBBB....', '....BBBBB...']
    };
    const girl = ['...RRRR.....', '..RRRRRRR...', '.WRRRRRRRR..', 'WWWWWWWWWWW.', '.HHHHHHHHHH.', '.HhHSSSSSSH.', 'HHhSSeSSeSS.', 'HHHSSeSSeSS.', 'HHHSpSSSSpS.', 'HhHHSSSSSS..', 'HHHEEEEEEE..', 'HhHEnEEEEE..', '.HHRRRREnR..', '.HRRRRREnRR.', '..RRRRRREnR.', '..RrRRRRrSS.', '..RRRRRRRR..', '.RRRRRRRRRR.', '.rrrrrrrrrr.'];
    const boy = ['...HHHHH....', '..HHHHHHHH..', '.HHhHHhHHHH.', '.HHHHHHHHHH.', '.HHHHSHHSHH.', '.HHSSSSSSSS.', '.HSSSeSSeSS.', '..SSSeSSeSS.', '..SpSSSSSpS.', '...SSSSSSS..', '..PPPPPPPP..', '..PPqPPPPP..', '.EEEEEPqEEE.', '.EEEEEPqEEE.', '.EnEEEEEEnE.', '.SnEEEEEEnS.', '..EEEEEEEE..', '..NNNNNNNN..', '..NNNMNNNN..'];
    const elf = ['.....GG.....', '....EEG.....', '...EEEEE....', '..EEEEEEEE..', '.WWWWWWWWWW.', '.ccSSSSSScc.', 'SSSSeSSeSSSS', '.SSSeSSeSSS.', '..SpSSSSpS..', '...SSRRSS...', '..RRRRRRRR..', '..EGEEEEGE..', '.EEEEGEEEEE.', '.SEEEGEEEES.', '..bbbGbbbb..', '..EEEEEEEE..'];
    const elfLeg = {
        a: ['..RR...RR...', '.WW...WW....', '.EEE..EEE...'],
        b: ['...RR.RR....', '...WW.WW....', '...EE.EEE...']
    };
    const three = (b, l) => ['a', 'b', 'a', 'c'].map(k => spr([...b, ...l[k]]));
    const cat = ['F.F.........', 'FFF........o', 'eFeF.......F', 'FpFFFooFFF.F', '.FFFFFooFFFF', '..FFFFFFFFF.'],
        sit = ['..F..F...', '..FFFF...', '..eFeF...', '..FpFF...', '..FFFFo..', '.FFFFoo..', '.FFFFFo.F', '.FFFFFFFF'];
    const SP = {
        girl: three(girl, legs),
        boy: three(boy, legs),
        elf: [spr([...elf, ...elfLeg.a]), spr([...elf, ...elfLeg.b])],
        tulipgirl: null,
        sick: spr(['......................', '.G....WcSSSSS..RRR....', 'GEEEEEWSeSeSpSREEEEEER', '.EEEEEWSSSSSSSREEGEEER', '..EEEEWcSssSS.REEEEEEW', '......W........EEEE.WE']),
        cat: [spr([...cat, '..FF....FF..', '..F......F..']), spr([...cat, '...FF..FF...', '...F....F...'])],
        sit: spr(sit),
        gift: (a = 'R', b = 'r', c = 'G', d = 'g') => spr(['..G....G..', '.GgG..GgG.', '..GGGGGG..', 'RRRRGgRRRR', 'RRRRGgRRRr', 'rrrrGgrrrr', 'RRRRGgRRRr', 'RRRRGgRRRr', 'RRRRGgRRRr', 'RRRRGgRRRr', 'rrrrggrrrr'], {
            R: a,
            r: b,
            G: c,
            g: d
        }),
        momo: spr(['.....FF.....', '...FFfFFF...', '..FfFFfFfF..', '.FfFFFFFfFF.', '.FFFFFFFFFF.', 'FFFeFFFFeFFF', 'FFpFFeeFFpFf', '.fFFFFFFFff.', '..ffffffff..']),
        chili: spr(['.......E..', '......E...', '....RRE...', '...RRRRR..', '..PRRRRR..', '.RPRRRR...', 'RRRRRR....', 'rRRRr.....', '.rr.......']),
        coal: spr(['...xxXX...', '.xxxXXXXX.', '.xXXXXxXXX', 'xXXkXXXXkX', 'XXXXXXkXXX', 'XkXXXXXXXk', '.XXXkXXXk.', '..kkkkkk..']),
        heart: spr(['.RR...RR.', 'RPPR.RRRR', 'RPRRRRRRR', 'RRRRRRRRr', '.RRRRRRr.', '..RRRRr..', '...RRr...', '....r....']),
        tulip: spr(['..P.P.P..', '..PpPpP..', '..PPpPp..', '..PPPPp..', '...Ppp...', '....E....', '.E..E..E.', '.EE.E.EE.', '..EEEEn..', '....n....', '....n....']),
        note: spr(['WWWWWWWWWW', 'WppppppWWW', 'WWWWWWWWWW', 'WNNNNWNNWW', 'WWWWWWWWWW', 'WNNWNNNNWW', 'WWWWWWWWWW', 'WNNNWWWRRW', 'WWWWWWWRRW', 'wwwwwwwwww']),
        star: spr(['......G......', '......G......', '.....GYG.....', '.....GYG.....', 'GGGGGYYYGGGGG', '.GYYYYYYYYYG.', '..gGYYYYYGg..', '...GYYYYYG...', '...GYYGYYG...', '..GYGg.gGYG..', '..Gg.....gG..']),
        rooster: spr(['.....RRR....', '....RRRR....', '....WWWW....', '....WeWWgg..', '....WWWWg...', 'E...WWWRR...', 'EE.CWWWWR...', 'EECCCWWWW...', '.ECCCCWWWW..', '..CCCCWWW...', '...CCCWW....', '....g.g.....', '...gg.gg....']),
        dog: spr(['.CC....CC...', '.cCCCCCCc...', '.cCeCCeCc...', '..CCCCCC....', '..CWkkWC...C', '..CWWWWCCCCC', '...RRRRCCCC.', '..CWWCCCCCC.', '..CWWCCCCCC.', '..CC.CC.CC..']),
        wifi: spr(['...LLLLLL...', '..LL....LL..', '.LL......LL.', '....LLLL....', '...LL..LL...', '............', '.....LL.....', '.....LL.....', '............', '..XXXXXXXX..', '..XGXRXXXX..', '..XXXXXXXX..']),
        snowman: (hat = 'm', band = 'R') => spr(['.....mmmmm.....', '.....mmmmm.....', '.....RRRRR.....', '...mmmmmmmmm...', '....WWWWWWW....', '...WWkWWWkWw...', '...WWeWWWeWw...', '...WWWgggWWw...', '...WWWWWWWww...', '....RRRRRRR....', '...WWWWWRRWw...', '..WWWWkWWRWWw..', '.WWWWWWWWWWWww.', '.WWWWWkWWWWWww.', '.WWWWWWWWWWwww.', '..wWWWkWWWwww..', '...wwwwwwwww...'], {
            m: hat,
            R: band
        }),
        sleigh: spr(['..........RRRR............', '.......W.RRRRRR...........', '........WWWWWWWW..........', '........SSSeSSeS..........', '....CCC.SSSeSSeS..........', '...CCoCC.WpWWWpW..........', '..CCoCCCCWWWWWWW......GG..', '..CCcCCCRRWWWWWRR....G..G.', 'GGCcCCCCRRRWWWRRR....G..G.', 'EGCCCCCRRRRRWRRRRSS..GGG..', 'EEGGCCCRRRRRRRRRR...GEE...', 'EEEEGGGGGGGGGGGGGGGGEEE...', 'nEEEEEEEEEEEEEEEEEEEEEE...', 'nEEEGEEEGEEEGEEEGEEEEE....', '.nEEEEEEEEEEEEEEEEEEn.....', '..nnnnnnnnnnnnnnnnnn......', '....G....G.....G....G.....', 'G...G....G.....G....G..GG.', '.GGGGGGGGGGGGGGGGGGGGGG...']),
        deer: ['a', 'b'].map(k => spr(['..............c..c..c', '..............cc.c.cc', '...............ccccc.', '................ccc..', '...............CCCCC.', '..............CCCCeCC', '..............CCCCCCRR', '..............CCCCCCRR', '..............CCCssss', '.............RRRRR...', 'W...CCCCCCCCCCCCCC...', 'WCCCCCCCCCCCCCCCC....', '.CCCCCCCCCCCCCCCC....', '.CcCCssssssCCcCC.....', ...(k === 'a' ? ['..cC.......cC........', '..c.C......c.C.......', '.b...b....b...b......'] : ['...cC.....cC.........', '...cC.....cC.........', '...bb.....bb.........'])]))
    };
    // outfits: hat, coat and scarf can each be any of these [light, dark] pairs
    const DYES = {
        red: ['R', 'r'],
        burgundy: ['r', 'm'],
        'lily pink': ['p', 'q'],
        emerald: ['E', 'n'],
        navy: ['N', 'M'],
        gold: ['G', 'g']
    };
    const dress = o => {
        const [h] = DYES[o.hat] || DYES.red, [c, cd] = DYES[o.coat] || DYES.red, [s, sd] = DYES[o.scarf] || DYES.emerald;
        const rows = girl.map((r, i) => [...r].map(ch => ch === 'R' ? i < 3 ? h : c : ch === 'r' ? cd : ch === 'E' ? s : ch === 'n' ? sd : ch).join(''));
        SP.girl.splice(0, 4, ...three(rows, legs))
    };
    SP.bouquet = spr(['...PpP.PP...', '.PpP.PpP.Pp.', '.PPpPPPpPPp.', 'PpP.PPp.PpPp', 'PPpE.pE.PPp.', '.pE.E.E.Ep..', '..FFEEEEFF..', '..FFFFFFFf..', '...FFFFFf...', '...RRRRRr...', '....FFFf....', '....FFFf....', '...FFFFff...']);
    // a little square portrait, for dialogue boxes and cards
    const face = pic => {
        const cv = make(18, 18),
            s = Array.isArray(SP[pic]) ? SP[pic][0] : typeof SP[pic] === 'function' ? SP[pic]() : SP[pic] || SP.gift();
        return on(cv, () => {
            draw(gradient(18, 18, ['N', 'q', 'P']), 0, 0);
            const head = /girl|boy|elf/.test(pic);
            draw(s, (18 - s.width) >> 1, head ? 3 : Math.max(0, (18 - s.height) >> 1))
        });
    };

    /* little words and sparks that fly off things */
    let bits = [];
    const fx = {
        pop: (x, y, s, c = 'Y') => bits.push({x, y, s, c, l: .9}),
        burst: (x, y, c = 'W', n = 12) => {
            for (let i = 0; i < n; i++) bits.push({
                x,
                y,
                vx: (hash(i, x) - .5) * 110,
                vy: -hash(x, i) * 110,
                c: Array.isArray(c) ? c[i % c.length] : c,
                l: .4 + hash(i) * .4,
                z: 1 + (i & 1)
            })
        },
        heart: (x, y) => bits.push({x, y, h: 1, l: 1.4, p: x}), clear: () => bits = [],
        update: dt => {
            bits = bits.filter(b => (b.l -= dt) > 0);
            for (const b of bits) if (b.s || b.h) b.y -= 20 * dt; else {
                b.vy += 260 * dt;
                b.x += b.vx * dt;
                b.y += b.vy * dt
            }
        },
        draw: (ox = 0) => {
            for (const b of bits) b.h ? put(SP.heart, b.x - ox + Math.sin(b.l * 6 + b.p) * 4, b.y) : b.s ? text(b.s, b.x - ox, b.y, b.c, {keep: 1}) : R(b.x - ox, b.y, b.z, b.z, b.c)
        }
    };
    /* falling snow, three depths */
    const flakes = Array.from({length: 110}, (_, i) => ({x: hash(i, 1), y: hash(i, 2), z: i % 3}));
    const snow = (t, ox = 0) => {
        for (const f of flakes) {
            const s = [9, 17, 30][f.z],
                x = ((f.x * 500 + Math.sin(t * .8 + f.y * 9) * 7 - ox * [.2, .5, 1][f.z]) % 500 + 500) % 500,
                y = (f.y * H + t * s) % (H + 4) - 2;
            if (x < W) R(x, y, f.z === 2 ? 2 : 1, f.z === 2 ? 2 : 1, ['v', 'w', 'W'][f.z])
        }
    };

    const resized = [];
    const size = () => {
        const d = devicePixelRatio || 1, cw = innerWidth, ch = innerHeight;
        S = Math.max(1, Math.floor(Math.min(cw, ch) * d / 185));
        W = Math.ceil(cw * d / S);
        H = Math.ceil(ch * d / S);
        view.width = W;
        view.height = H;
        view.style.width = W * S / d + 'px';
        view.style.height = H * S / d + 'px';
        top = Math.ceil(56 * d / S);
        document.documentElement.style.setProperty('--u', Math.max(2, Math.min(4, Math.round(S / d))) + 'px');
        resized.forEach(f => f());
    };
    addEventListener('resize', size);
    size();
    const refont = () => {
        cache.clear();
        resized.forEach(f => f())
    };
    try {
        document.fonts.load('8px "Press Start 2P"').then(refont)
    } catch {
    }
    return {
        P,
        SP,
        DYES,
        dress,
        view,
        make,
        on,
        R,
        disc,
        line,
        outline,
        spr,
        draw,
        put,
        gradient,
        glow,
        text,
        logo,
        face,
        fx,
        snow,
        hash,
        resized,
        get g() {
            return g
        },
        get W() {
            return W
        },
        get H() {
            return H
        },
        get S() {
            return S
        },
        get top() {
            return top
        }
    };
})();