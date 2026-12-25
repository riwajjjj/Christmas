/* The walkable town, the title screen, the phone call and the staff party. */
{
    const {$, C, html, esc, fill, sfx, save: _s, jobs, keys} = NP, {
        R,
        disc,
        line,
        put,
        draw,
        text,
        glow,
        snow,
        fx,
        hash,
        SP
    } = PX;
    const X = [90, 210, 330, 590, 710, 830], TREE = 460, WORLD = 920, BC = ['G', 'p', 'L', 'R'];
    const spots = C.jobs.slice(0, 6).map((j, i) => ({...j, x: X[i], kind: 'job'}));
    const lamps = [150, 270, 396, 524, 650, 770];
    const TULIPS = C.tulips ?? ["21 september. our first hangout. \"strictly friends\".", "12 october. our comfort place, visit number 2. still felt like home.", "12:55 am. one multiple choice question. u picked the right answer.", "1 november. ur first flowers from me. they weren't tulips. i'm fixing that now.", "the first time u said i love u. i acted calm. i was not calm."];
    const ALARM = C.alarm ?? ["{name}!! IT'S {boss}! WE HAVE ENOUGH LIGHTS!", "THE TREE! GET TO THE BIG TREE! Follow the arrow! I'm crying, but the GOOD kind!"];
    const FIGHT = C.fight ?? {
        win: ["ok ok. u win.", "there's snow in my ear."],
        lose: ["5. i win.", "loser buys momo. i don't make the rules."]
    };
    const beds = [30, 162, 284, 535, 895], RX = 418;
    const sick = [[252, 0], [556, 1], [768, 2]];
    let W, H, GY, sky, mts, city, pines, tree, logo, ready = 0, T = 0;
    let px = 446, dir = 1, walk = 0, goal = null, act = null, cat = 470, catD = 1, cam = 0, oy = 0, near = null,
        mode = 'title', talkN = 0, catN = 0, hold = null, stepT = 0;
    const HB = () => ({hx: Math.round(TREE), base: GY});

    const build = () => {
        W = PX.W;
        H = PX.H;
        GY = H - Math.max(42, Math.round(H * .2));
        const mh = Math.round(Math.min(GY * .5, 130)), ch = 74;
        sky = PX.gradient(W, GY + 52, ['#0b0b2b', '#171a4d', '#2a2f74', '#6a4a93', '#c4609a', '#ff9fbf', '#ffd0c8']);
        mts = SCENE.mountains(W + 90, mh);
        city = SCENE.city(Math.round(W + WORLD * .28), ch);
        pines = SCENE.pines(Math.round(W + WORLD * .6), 34);
        tree = SCENE.tree();
        logo = PX.logo(C.logo);
        spots.forEach(s => s.b = SCENE.building(s.id, s.sign));
        ready = 1;
    };
    PX.resized.push(build);
    build();

    /* ---- drawing ---- */
    const lamp = x => {
        R(x - 1, GY - 42, 3, 43, 'k');
        R(x, GY - 42, 1, 42, 'x');
        R(x - 3, GY - 3, 7, 4, 'k');
        R(x - 5, GY - 54, 11, 13, 'k');
        R(x - 4, GY - 53, 9, 11, 'G');
        R(x - 2, GY - 51, 5, 7, 'Y');
        R(x - 5, GY - 57, 11, 3, 'W');
        R(x - 3, GY - 58, 7, 1, 'W')
    };
    const back = (dy = 0) => {
        draw(sky, 0, 0);
        for (let i = 0; i < 60; i++) {
            const y = hash(i, 5) * GY * .55, tw = Math.sin(T * 2 + i * 7);
            R(hash(i, 4) * W, y, 1, 1, tw > .3 ? 'W' : 'v');
            if (i % 13 === 0 && tw > .6) {
                const x = Math.round(hash(i, 4) * W);
                R(x - 1, y, 3, 1, 'w');
                R(x, y - 1, 1, 3, 'w')
            }
        }
        const mx = Math.round(W * (mode === 'title' && W > H ? .92 : .8)),
            my = mode === 'title' && W < H ? Math.round(GY * .47) : Math.max(PX.top + 16, Math.round(GY * .2));
        glow(mx, my, 26, 'P', .07);
        disc(mx, my, 11, 'Y');
        disc(mx - 1, my - 1, 9, 'W');
        disc(mx + 3, my + 2, 2, 'Y');
        disc(mx - 4, my - 3, 1, 'Y');
        R(mx - 3, my + 5, 3, 1, 'Y');
        draw(mts, -cam * .08, GY - 30 - mts.height + dy);
        R(0, GY - 32 + dy, W, 60, '#3c376f');
        draw(city, -cam * .28, GY + 4 - city.height + dy);
        draw(pines, -cam * .6, GY - 30 + dy);
    };
    const ground = () => {
        R(0, GY, W, H - GY, 'W');
        for (let x = 0; x < W; x++) {
            const w = x + Math.round(cam);
            R(x, GY - 1 - (Math.sin(w * .06) + Math.sin(w * .023) > .4 ? 1 : 0), 1, 2, 'W');
            const y = GY + 13 + Math.round(Math.sin(w * .03) * 2);
            R(x, y, 1, 7, 'w');
            if ((w + y) & 1) {
                R(x, y - 1, 1, 1, 'w');
                R(x, y + 7, 1, 1, 'w')
            }
            R(x, GY + 27 + Math.round(Math.sin(w * .02 + 2) * 3), 1, H, 'w');
            const v = GY + 38 + Math.round(Math.sin(w * .017) * 4);
            R(x, v, 1, H, 'v');
            if (w & 1) R(x, v - 1, 1, 1, 'v');
            R(x, v + 26, 1, H, 'u')
        }
        for (let i = 0; i < 90; i++) {
            const x = (hash(i, 11) * WORLD - cam);
            if (x > -4 && x < W) R(x, GY + 4 + hash(i, 12) * 44, 2, 1, i % 3 ? 'v' : 'W')
        }
    };
    const strings = () => {
        for (let i = 0; i < lamps.length - 1; i++) {
            if (i === 2) continue;
            const a = lamps[i] - cam, b = lamps[i + 1] - cam;
            if (b < 0 || a > W) continue;
            const n = b - a;
            for (let k = 0; k <= n; k++) {
                const y = GY - 86 - Math.round(20 * (1 - Math.abs(k / n - .5) * 2) - 9 * Math.sin((1 - Math.abs(k / n - .5) * 2) * Math.PI));
                R(a + k, y, 1, 1, 'k');
                if (k % 7 === 3) {
                    const c = 'LWREG'[(k / 7 | 0) % 5];
                    if (i & 1) {
                        const s = Math.sin(T * 3 + k) > 0 ? 1 : 0;
                        R(a + k - 1, y + 1, 5, 5, c);
                        R(a + k + s, y + 6, 3, 1, c)
                    } else {
                        const l = (T * 2 + k / 7 | 0) % 3;
                        R(a + k, y + 1, 2, 3, l ? BC[(k / 7 | 0) % 4] : 'm');
                        if (l) glow(a + k + 1, y + 2, 4, BC[(k / 7 | 0) % 4], .08)
                    }
                }
            }
            for (const x of [a, b]) R(x, GY - 86, 1, 32, 'k')
        }
    };
    const bigTree = (x, base, n) => {
        disc(x, base - 1, 5, 'v');
        R(x - 36, base - 2, 72, 5, 'v');
        put(tree, x, base + 2);
        const y0 = base + 2 - tree.height;
        const on = Math.round(n / (NP.max() || 1) * SCENE.bulbs.length);
        SCENE.bulbs.forEach(([bx, by], i) => {
            const lit = i < on, c = BC[i % 4], tw = lit && Math.sin(T * 3 + i * 2) > -.4;
            if (lit) glow(x + bx, y0 + by, 8, c, .1);
            R(x + bx - 1, y0 + by - 2, 3, 1, 'k');
            disc(x + bx, y0 + by, 2, lit ? tw ? c : 'g' : 'M');
            if (tw) R(x + bx - 1, y0 + by - 1, 1, 1, 'W')
        });
        const full = on >= SCENE.bulbs.length;
        if (full) glow(x, y0 + 7, 24, 'G', .12);
        full ? put(SP.star, x, y0 + 14) : put(PX.star2 ||= PX.spr(['......u......', '......u......', '.....uvu.....', '.....uvu.....', 'uuuuuvvvuuuuu', '.uvvvvvvvvvu.', '..NuvvvvvuN..', '...uvvvvvu...', '...uvvuvvu...', '..uvuN.Nuvu..', '..uN.....Nu..']), x, y0 + 14);
        draw(SP.gift(), x - 34, base - 10);
        draw(SP.gift('L', 'u', 'W', 'w'), x - 22, base - 8);
        draw(SP.gift('P', 'p', 'R', 'r'), x + 12, base - 9);
        draw(SP.gift('G', 'g', 'R', 'r'), x + 24, base - 11);
    };
    SP.gift = (f => {
        const m = {};
        return (...a) => m[a] ||= f(...a)
    })(SP.gift);
    const smoke = (x, y) => {
        for (let i = 0; i < 4; i++) {
            const a = (T * .35 + i / 4) % 1;
            PX.g.globalAlpha = .55 * (1 - a);
            disc(x + Math.sin(a * 6 + i) * 3, y - a * 22, 1 + a * 3 | 0, 'w');
            PX.g.globalAlpha = 1
        }
    };
    const shadow = (x, w) => R(x - w / 2, GY + 9, w, 2, 'v');

    const scene = {
        update(dt) {
            T += dt;
            if (mode === 'title') {
                oy += ((H < 270 ? 46 : 0) - oy) * Math.min(1, dt * 4);
                cam = TREE - W / 2 + Math.sin(T * .2) * 26;
                return
            }
            oy += (0 - oy) * Math.min(1, dt * 3);
            if (!NP.talking && mode === 'walk') {
                let v = 0;
                if (keys.ArrowLeft || keys.KeyA) v = -1;
                if (keys.ArrowRight || keys.KeyD) v = 1;
                if (v) {
                    goal = act = null
                }
                if (hold != null && Math.abs(hold - W / 2) > 8 && hold2 > .25) goal = hold + cam;
                if (hold != null) hold2 += dt;
                if (!v && goal != null) {
                    if (Math.abs(goal - px) < 2) {
                        goal = null;
                        const a = act;
                        act = null;
                        if (a) return doIt(a)
                    } else v = Math.sign(goal - px)
                }
                if (v) {
                    dir = v;
                    px = Math.max(20, Math.min(WORLD - 20, px + v * 78 * dt));
                    walk += dt * 9;
                    stepT -= dt;
                    if (stepT < 0) {
                        stepT = .24;
                        sfx.step()
                    }
                } else walk = 0;
            }
            const cg = px - dir * 20;
            if (Math.abs(cg - cat) > 5) {
                catD = Math.sign(cg - cat);
                cat += catD * Math.min(74 * dt, Math.abs(cg - cat));
                catW = T * 9 | 1
            } else catW = 0;
            if (mode === 'walk') fight(dt);
            const c = Math.max(0, Math.min(WORLD - W, px - W / 2));
            cam += (c - cam) * Math.min(1, dt * 6);
            let best = null, bd = 34;
            for (const s of things()) {
                const d = Math.abs(s.x - px) * (s.kind === 'job' || s.kind === 'tree' ? 1 : 1.6) * (s.kind === 'bed' ? 1.4 : 1) + (s.kind === 'cat' ? 30 : 0);
                if (d < bd) {
                    bd = d;
                    best = s
                }
            }
            if (best?.id !== near?.id || !$('#act')) {
                near = best;
                hud()
            }
        },
        draw() {
            const c0 = cam;
            cam = Math.round(cam);
            back(Math.round(oy));
            PX.g.save();
            PX.g.translate(0, Math.round(oy));
            ground();
            strings();
            bigTree(TREE - cam, GY + 2, NP.total());
            for (const s of spots) {
                const x = s.x - cam;
                if (x < -70 || x > W + 70) continue;
                R(x - 48, GY, 98, 5, 'v');
                put(s.b.cv, x, GY + 3);
                const ox = x - 52, y0 = GY + 2 - SCENE.BH;
                s.b.glow.forEach(([a, b, r]) => glow(ox + a, y0 + b, r + (Math.sin(T * 5 + a) > .8 ? 1 : 0), 'g', .05));
                s.b.bulbs.forEach(([a, b], i) => {
                    const l = (T * 3 + i | 0) % 4, q = BC[i % 4];
                    R(ox + a, y0 + b, 3, 4, l ? q : 'm');
                    if (l) glow(ox + a + 1, y0 + b + 2, 5, q, .09)
                });
                if (s.b.smoke) smoke(ox + s.b.smoke[0], y0 + s.b.smoke[1]);
                if (mode !== 'title') {
                    const n = NP.save.lights[s.id] || 0;
                    for (let i = 0; i < 3; i++) {
                        const bx = x - 9 + i * 9, by = GY + 8 - SCENE.BH;
                        R(bx - 2, by - 5, 5, 7, 'k');
                        R(bx - 1, by - 4, 3, 5, i < n ? 'G' : 'M');
                        if (i < n) {
                            glow(bx, by - 2, 6, 'G', .12);
                            R(bx - 1, by - 4, 1, 2, 'W')
                        }
                    }
                }
            }
            for (const l of lamps) {
                const x = l - cam;
                if (x > -40 && x < W + 40) {
                    lamp(x);
                    glow(x, GY - 47, 22, 'g', .09);
                    PX.g.globalAlpha = .25;
                    R(x - 17, GY + 5, 35, 3, 'G');
                    R(x - 11, GY + 8, 23, 2, 'G');
                    PX.g.globalAlpha = 1
                }
            }
            for (const [x, i] of sick) {
                shadow(x - cam, 22);
                put(SP.sick, x - cam, GY + 10);
                if ((T + i * 2.3) % 7 < 1.6) text(['ugh', 'cookie..', 'never again'][i], x - cam, GY - 9 - (T + i * 2.3) % 7 * 3, 'P')
            }
            const b = Math.sin(T * 3) > 0 ? 0 : 1;
            shadow(418 - cam, 12);
            put(SP.boy[0], 418 - cam, GY + 10 + 0, px < 418);
            if (snowed) {
                const y = GY - 14, x = 418 - cam;
                R(x - 6, y - 1, 12, 5, 'k');
                R(x - 5, y, 10, 3, 'W');
                R(x - 4, y - 1, 7, 1, 'W');
                R(x + 3, y + 3, 2, 2, 'w')
            }
            shadow(500 - cam, 12);
            put(SP.elf[b], 500 - cam, GY + 10, px < 500);
            if (mode !== 'title' && talkN === 0) {
                const y = GY - 27 + (T * 3 & 1);
                text('!', 418 - cam, y, 'G')
            }
            shadow(cat - cam, 12);
            catW ? put(SP.cat[catW >> 0 & 1 ? (T * 8 & 1) : 0], cat - cam, GY + 12, catD > 0) : put(SP.sit, cat - cam, GY + 12, dir > 0);
            const f = walk ? SP.girl[(walk | 0) % 4] : SP.girl[0];
            shadow(px - cam, 12);
            put(f, px - cam, GY + 12 + (walk && (walk | 0) % 2 ? -1 : 0), dir < 0);
            if (found().length >= beds.length) draw(SP.bouquet, px - cam + (dir > 0 ? 2 : -16), GY - 7, dir < 0); else if (NP.save.tulip) draw(SP.tulip, px - cam + (dir > 0 ? 4 : -14), GY - 5, dir < 0);
            if (ouch) {
                const x = px - cam;
                R(x - 5, GY - 14, 10, 3, 'W');
                R(x - 3, GY - 6, 5, 3, 'W');
                R(x - 3, GY - 3, 5, 1, 'w')
            }
            flowerBed();
            for (const b of balls) {
                const x = b.a + (b.b - b.a) * b.t - cam, y = GY - 4 - Math.sin(b.t * Math.PI) * 26;
                disc(x, y, 3, 'u');
                disc(x, y, 2, 'W')
            }
            arrow();
            fx.draw(cam);
            PX.g.restore();
            snow(T, cam);
            if (mode === 'title') {
                const by = Math.max(6, Math.round(H < 270 ? 12 : GY * .2));
                draw(logo, (W - logo.width) / 2, by + Math.round(Math.sin(T * 1.5) * 1.4))
            }
            cam = c0;
        },
        tap(x, y) {
            if (mode !== 'walk' || NP.talking) return;
            hold = x;
            hold2 = 0;
            const w = x + cam;
            let hit = things().filter(s => Math.abs(s.x - w) < s.r && y > GY - s.h && y < GY + (s.kind === 'bed' ? 36 : 16)).sort((a, b) => a.r - b.r)[0];
            if (hit) {
                sfx.tap();
                act = hit;
                goal = hit.kind === 'job' || hit.kind === 'bed' || hit.kind === 'cat' ? hit.x : hit.kind === 'tree' ? hit.x : hit.x + (px < hit.x ? -15 : 15);
                if (hit.kind === 'cat') goal = px
            } else {
                act = null;
                goal = Math.max(20, Math.min(WORLD - 20, w))
            }
        },
        move(x) {
            if (hold != null) hold = x
        }, up() {
            hold = null
        },
        key(k) {
            if (k === 'KeyF') throwBall();
            if (mode === 'walk' && !NP.talking && /^(Enter|Space|ArrowUp|KeyW|KeyE)$/.test(k) && near) doIt(near)
        }
    };
    let hold2 = 0, catW = 0, balls = [], reply = 0, snowed = 0, ouch = 0, score = [0, 0], canThrow = false;
    const found = () => NP.save.flowers || [];
    const throwBall = () => {
        if (mode !== 'walk' || NP.talking || !canThrow || balls.some(b => b.me)) return;
        dir = RX > px ? 1 : -1;
        balls.push({me: 1, a: px + dir * 6, b: RX, t: 0});
        sfx.throw()
    };
    const fight = dt => {
        snowed = Math.max(0, snowed - dt);
        ouch = Math.max(0, ouch - dt);
        if (reply > 0 && (reply -= dt) <= 0 && mode === 'walk' && !NP.talking && Math.abs(px - RX) < 190) {
            balls.push({a: RX, b: px + (Math.random() < .25 ? 26 : 0) * (px > RX ? 1 : -1), t: 0});
            sfx.throw()
        }
        for (const b of balls) {
            b.t += dt / .5;
            if (b.t < 1) continue;
            b.dead = 1;
            fx.burst(b.b, GY - 4, ['W', 'w', 'v'], 16);
            if (b.me) {
                score[0]++;
                snowed = 2.4;
                reply = .55 + Math.random() * .5;
                sfx.good();
                fx.pop(RX, GY - 30, ['HEY!', 'RUDE', 'COLD!!', 'MY HAIR', 'STOP'][score[0] % 5], 'W')
            } else if (Math.abs(px - b.b) < 11) {
                score[1]++;
                ouch = 1.6;
                sfx.bad();
                fx.pop(px, GY - 30, 'SPLAT', 'P')
            } else fx.pop(px, GY - 30, 'DODGED!', 'l');
            fx.pop((px + RX) / 2, GY - 46, `${score[0]} - ${score[1]}`, 'G');
            const w = score[0] >= 5 ? 'win' : score[1] >= 5 ? 'lose' : 0;
            if (w && mode === 'walk' && !NP.talking) {
                score = [0, 0];
                reply = 0;
                goal = act = hold = null;
                walk = 0;
                if (w === 'win') {
                    sfx.win();
                    love(RX, 3)
                }
                NP.say(C.from, 'boy', FIGHT[w], () => {
                    near = null;
                    hud()
                })
            }
        }
        balls = balls.filter(b => !b.dead);
        const c = Math.abs(px - RX) < 125 && Math.abs(px - RX) > 12;
        if (c !== canThrow) {
            canThrow = c;
            hud()
        }
    };
    /* rings her the moment there are enough lights */
    const alarm = () => {
        if (NP.save.told || NP.total() < NP.needed()) return;
        setTimeout(() => {
            if (mode !== 'walk' || NP.talking || NP.save.told) return;
            NP.save.told = true;
            NP.store();
            goal = act = hold = null;
            walk = 0;
            sfx.ring();
            setTimeout(sfx.ring, 450);
            NP.say(C.boss, 'elf', ALARM, () => {
                near = null;
                hud()
            })
        }, 700)
    };
    const arrow = () => {
        if (!NP.save.told || NP.save.partied || mode !== 'walk') return;
        const x = TREE - cam, b = Math.round(Math.abs(Math.sin(T * 5)) * 5), y = GY - 150 - b;
        if (x > 24 && x < W - 24) {
            const yy = Math.max(PX.top + 12, y);
            for (let j = 0; j < 9; j++) {
                R(x - 9 + j, yy + j, 19 - j * 2, 1, 'k')
            }
            R(x - 4, yy - 9, 9, 10, 'k');
            R(x - 3, yy - 8, 7, 9, 'G');
            for (let j = 0; j < 7; j++) R(x - 7 + j, yy + 1 + j, 15 - j * 2, 1, 'G');
            return
        }
        const d = x < 0 ? -1 : 1, ex = d > 0 ? W - 14 - b : 14 + b, ey = GY - 70;
        for (let j = 0; j < 10; j++) R(ex + d * j - (d < 0 ? 0 : 0), ey - 10 + j, 1, 21 - j * 2, 'k');
        for (let j = 0; j < 8; j++) R(ex + d * j, ey - 8 + j, 1, 17 - j * 2, 'G');
        R(d > 0 ? ex - 10 : ex + 1, ey - 5, 10, 11, 'k');
        R(d > 0 ? ex - 9 : ex, ey - 3, 10, 7, 'G');
        text('TREE', ex - d * 6, ey - 24, 'G', {keep: 1});
    };
    const flowerBed = () => beds.forEach((bx, i) => {
        const x = bx - cam, y = GY + 25;
        if (x < -20 || x > W + 20 || mode === 'title') return;
        R(x - 8, y - 2, 17, 4, 'v');
        disc(x, y - 1, 4, 'W');
        R(x - 7, y, 15, 2, 'W');
        if (found().includes(i)) put(SP.tulip, x, y); else {
            R(x - 1, y - 7, 3, 3, 'p');
            R(x, y - 8, 1, 1, 'P');
            R(x, y - 4, 1, 1, 'E');
            const k = (T * 1.2 + i * .37) % 2;
            if (k < .5) {
                R(x - 5 + i, y - 12, 1, 3, 'Y');
                R(x - 6 + i, y - 11, 3, 1, 'Y')
            }
        }
    });
    const things = () => [...spots.map(s => ({...s, r: 46, h: 112, label: s.name})), {
        id: 'rii',
        kind: 'rii',
        x: 418,
        r: 9,
        h: 14,
        label: `Talk to ${C.from}`
    }, {id: 'boss', kind: 'boss', x: 500, r: 9, h: 14, label: `Talk to ${C.boss}`}, {
        id: 'tree',
        kind: 'tree',
        x: TREE,
        r: 34,
        h: 124,
        label: NP.total() >= NP.needed() ? 'Go to the staff party' : 'Look at the tree'
    }, ...beds.map((x, i) => ({
        id: 'bed' + i,
        kind: 'bed',
        i,
        x,
        r: 11,
        h: 0,
        label: found().includes(i) ? 'Read it again' : 'Something in the snow'
    })), ...sick.map(([x, i]) => ({
        id: 'sick' + i,
        kind: 'sick',
        i,
        x,
        r: 12,
        h: 4,
        label: 'Check on this elf'
    })), {id: 'cat', kind: 'cat', x: cat, r: 8, h: 0, label: `Pet ${C.cat.name}`}];

    const doIt = s => {
        goal = act = hold = null;
        walk = 0;
        if (s.x !== px && s.kind !== 'cat') dir = s.x > px ? 1 : -1;
        const back = () => hud();
        if (s.kind === 'job') {
            if (!jobs[s.id]) return NP.say(C.boss, 'elf', ['That one is still being built.'], back);
            sfx.go();
            NP.ui.innerHTML = '';
            return wipe(() => NP.play(s.id))
        }
        if (s.kind === 'rii') {
            const L = C.rii[talkN++ % C.rii.length];
            NP.onChoice = () => love(418);
            return NP.say(C.from, 'boy', L.lines, () => {
                NP.onChoice = null;
                if (L.gives === 'tulip') {
                    NP.save.tulip = true;
                    NP.store();
                    sfx.great();
                    love(px)
                }
                if (L.hug) {
                    sfx.great();
                    love(418);
                    love(px)
                }
                back()
            })
        }
        if (s.kind === 'boss') {
            const n = NP.total(), need = NP.needed();
            return NP.say(C.boss, 'elf', n >= need ? ['The tree! Look at it! Go stand under it. There is a party. I made a speech and everything.'] : [`${n} lights so far. ${need - n} more and we can throw the staff party under the tree.`, C.bossTips[catN++ % C.bossTips.length]], back)
        }
        if (s.kind === 'sick') return NP.say('Unwell elf', 'elf', [C.sick[s.i % C.sick.length]], back);
        if (s.kind === 'bed') {
            const f = found(), fresh = !f.includes(s.i);
            if (fresh) {
                NP.save.flowers = [...f, s.i];
                NP.store();
                fx.burst(s.x, GY + 18, ['W', 'P', 'p', 'w'], 20);
                sfx.great()
            }
            const all = NP.save.flowers.length >= beds.length;
            return NP.say(`Tulip ${NP.save.flowers.indexOf(s.i) + 1} of ${beds.length}`, 'tulip', [TULIPS[NP.save.flowers.indexOf(s.i) % TULIPS.length], ...(fresh && all ? ["that's all five. hold on, let me tie them together. there. a whole bouquet."] : [])], () => {
                near = null;
                if (fresh && all) {
                    sfx.win();
                    love(px, 10)
                }
                hud()
            })
        }
        if (s.kind === 'cat') {
            sfx.good();
            love(cat, 2);
            return NP.say(C.cat.name, 'sit', [C.cat.lines[catN++ % C.cat.lines.length]], back)
        }
        if (s.kind === 'tree') {
            if (NP.total() >= NP.needed()) return wipe(() => party());
            return NP.say('The big tree', 'star', [`It's dark. ${NP.needed() - NP.total()} more lights and somebody can throw a party under it.`], back)
        }
    };
    const love = (x, n = 5) => {
        for (let i = 0; i < n; i++) setTimeout(() => fx.heart(x + (hash(i, T) - .5) * 26, GY - 12), i * 130)
    };

    /* a chunky pixel wipe between places */
    let wiping = false;
    const wipe = f => {
        if (wiping) return;
        const w = $('#wipe');
        if (NP.calm) return f();
        wiping = true;
        w.className = 'in';
        setTimeout(() => {
            wiping = false;
            f();
            w.className = 'out';
            setTimeout(() => w.className = '', 380)
        }, 360)
    };

    const hud = () => {
        if (mode !== 'walk' || NP.talking) return;
        html(`<div class="hud"><button class="btn" id="map">Jobs</button><b class="t"><i class="bulb"></i>${NP.total()}/${NP.needed()}</b><button class="btn" id="mute" aria-pressed="${NP.save.mute}">${NP.save.mute ? 'Sound off' : 'Sound on'}</button></div><div class="acts">${canThrow ? '<button class="btn" id="ball">Throw a snowball</button>' : ''}<button class="btn hot" id="act" ${near ? '' : 'hidden'}>${esc(near?.label || '')}</button></div>`);
        $('#map').onclick = map;
        $('#mute').onclick = () => {
            NP.mute(!NP.save.mute);
            hud()
        };
        $('#act').onclick = () => near && doIt(near);
        if (canThrow) $('#ball').onclick = throwBall;
    };
    const map = () => {
        mode = 'map';
        html(`<div class="mid"><div class="panel wide"><h2>Tonight's jobs</h2><div class="rows">${spots.map(s => `<button class="btn row" data-id="${esc(s.id)}"><span>${esc(s.name)}</span>${NP.lights(NP.save.lights[s.id] || 0)}</button>`).join('')}</div><p>Walk with the arrow keys or by tapping where you want to go. The staff party opens at ${NP.needed()} lights.</p><p>Tulips found: ${found().length} of ${beds.length}</p><button class="btn" id="wear">Change outfit</button><div class="pair"><button class="btn" id="again">Start over</button><button class="btn hot" id="shut">Back to town</button></div></div></div>`);
        const shut = () => {
            mode = 'walk';
            hud()
        };
        $('#shut').onclick = shut;
        $('#wear').onclick = () => dressUp(enter);
        $('#shut').focus();
        NP.ui.querySelectorAll('.row').forEach(b => b.onclick = () => {
            mode = 'walk';
            const s = spots.find(q => q.id === b.dataset.id);
            px = s.x;
            cat = px - 20;
            doIt(s)
        });
        let sure;
        $('#again').onclick = e => {
            if (!sure) {
                sure = 1;
                e.target.textContent = 'Erase my lights?';
                return
            }
            NP.reset();
            PX.dress({});
            px = 446;
            talkN = 0;
            score = [0, 0];
            title()
        };
    };

    /* ---- title, phone call ---- */
    const title = () => {
        mode = 'title';
        NP.tune();
        NP.run(scene);
        html(`<h1 class="sr">${esc(C.logo.join(' '))}</h1><div class="start"><button class="btn hot" id="go">Press start</button><p>${esc(fill(C.tagline))}</p></div>`);
        $('#go').onclick = () => {
            sfx.win();
            NP.save.called ? enter() : call()
        };
        $('#go').focus()
    };
    const enter = () => {
        mode = 'walk';
        near = null;
        hud();
        alarm()
    };
    /* the locker room */
    const dressUp = done => {
        mode = 'dress';
        const look = {hat: 'red', coat: 'red', scarf: 'emerald', ...NP.save.look}, names = Object.keys(PX.DYES);
        html(`<div class="mid"><div class="panel wide locker"><h2>Pick your uniform</h2><canvas id="me" width="18" height="26" aria-hidden="true"></canvas>${['hat', 'coat', 'scarf'].map(k => `<div class="dye" role="group" aria-label="${k}"><b>${k[0].toUpperCase() + k.slice(1)}</b>${names.map(n => `<button data-k="${k}" data-n="${n}" aria-label="${n}" title="${n}" style="background:${PX.P[PX.DYES[n][0]]}"></button>`).join('')}</div>`).join('')}<div class="pair"><button class="btn" id="mix">Surprise me</button><button class="btn hot" id="worn">Looks good</button></div></div></div>`);
        const g = $('#me').getContext('2d');
        let n = 0;
        const paint = () => {
            g.clearRect(0, 0, 18, 26);
            const c = SP.girl[n % 4];
            g.drawImage(c, (18 - c.width) >> 1, 26 - c.height)
        };
        const apply = () => {
            NP.save.look = look;
            NP.store();
            PX.dress(look);
            paint();
            NP.ui.querySelectorAll('.dye button').forEach(b => b.setAttribute('aria-pressed', look[b.dataset.k] === b.dataset.n))
        };
        apply();
        const tm = setInterval(() => {
            if (!$('#me')) return clearInterval(tm);
            n++;
            if (!NP.calm) paint()
        }, 170);
        $('.locker').onclick = e => {
            const b = e.target.closest('.dye button');
            if (b) {
                look[b.dataset.k] = b.dataset.n;
                sfx.tap();
                apply()
            }
        };
        $('#mix').onclick = () => {
            for (const k in look) look[k] = names[Math.random() * names.length | 0];
            sfx.good();
            apply()
        };
        $('#worn').onclick = () => {
            clearInterval(tm);
            sfx.great();
            done()
        };
    };
    PX.dress(NP.save.look || {});
    const call = () => {
        mode = 'call';
        let no = 0;
        html(`<div class="mid"><div class="panel ring">${NP.pic('elf')}<h2>${esc(C.boss)}</h2><p>Incoming call from the North Pole</p><div class="pair"><button class="btn hot" id="yes">Answer</button><button class="btn" id="no">${esc(C.decline[0])}</button></div></div></div>`);
        sfx.ring();
        const tm = setInterval(sfx.ring, 1500), yes = () => {
            clearInterval(tm);
            NP.say(C.boss, 'elf', C.call, () => {
                NP.save.called = true;
                NP.store();
                dressUp(enter)
            })
        };
        $('#yes').onclick = yes;
        $('#yes').focus();
        $('#no').onclick = e => {
            const b = e.currentTarget;
            if (++no >= C.decline.length - 1) {
                b.textContent = fill(C.decline.at(-1));
                b.style.translate = '';
                b.onclick = yes;
                return
            }
            sfx.bad();
            b.textContent = fill(C.decline[no]);
            b.style.translate = `${no % 2 ? -40 : 10}px ${[0, -110, 60, -70][no % 4]}px`
        };
    };
    NP.town = id => {
        const s = spots.find(q => q.id === id);
        if (s) {
            px = s.x;
            cat = px - 20;
            cam = Math.max(0, Math.min(WORLD - W, px - W / 2))
        }
        hold = goal = act = null;
        near = null;
        NP.run(scene);
        mode = 'walk';
        balls = [];
        reply = 0;
        hud();
        alarm()
    };

    /* ---- the finale: countdown, the tree lights up, a letter arrives by sleigh, she opens it ---- */
    let showId = 0;
    const envelope = open => PX.outline(PX.on(PX.make(64, 62), () => {
        const y = 22;
        if (open > 1) {
            for (let j = 0; j < 20; j++) R(1 + j * 1.5, y - j, 62 - j * 3, 1, j > 17 ? 'q' : 'r');
            for (let j = 0; j < 15; j++) R(5 + j * 1.6, y - j, 54 - j * 3.2, 1, 'm');
            R(8, y - (open > 2 ? 17 : 6), 48, 30, 'F');
            R(8, y - (open > 2 ? 17 : 6), 48, 1, 'W');
            for (let k = 0; k < 4; k++) R(13, y - (open > 2 ? 12 : 1) + k * 4, 38 - k * 5, 1, 'q')
        }
        R(0, y, 64, 40, 'P');
        for (let j = 0; j < 20; j++) {
            R(0, y + j, j * 1.6, 1, 'p');
            R(64 - j * 1.6, y + j, j * 1.6, 1, 'p')
        }
        for (let j = 0; j < 20; j++) {
            const q = (20 - j) * 1.6;
            R(q, y + 39 - (19 - j) + 0, 64 - q * 2, 1, j < 1 ? 'q' : 'P')
        }
        for (let k = 0; k < 64; k += 8) {
            R(k, y + 38, 4, 2, 'R');
            R(k + 4, y + 38, 4, 2, 'E')
        }
        if (open < 2) {
            for (let j = 0; j < 24; j++) {
                const q = j * 1.34;
                R(q, y + j, 64 - q * 2, 1, j > 21 ? 'q' : '#ffcfde');
                R(q, y + j, 2, 1, 'q');
                R(62 - q, y + j, 2, 1, 'q')
            }
            disc(32, y + 21, 9, 'm');
            disc(32, y + 21, 8, 'r');
            disc(31, y + 20, 6, 'R');
            draw(SP.heart, 26, y + 16);
            if (open) {
                line(26, y + 13, 33, y + 21, 'k');
                line(33, y + 21, 30, y + 29, 'k');
                line(33, y + 21, 39, y + 18, 'k')
            }
        }
    }));
    const party = () => {
        mode = 'party';
        const id = ++showId, alive = () => id === showId;
        let t = 0, f = 0, step = 'show', lit = 0, flash = 0, said = 0, envShown = 0;
        const boom = [], merry = PX.logo(['MERRY', 'CHRISTMAS']), mini = envelope(0), cx = Math.round(W / 2),
            full = NP.max() || 18;
        const fire = (x, y, c) => boom.push({x, y, t: 0, c, r: 15 + Math.random() * 14});
        NP.tune('none');
        let photo = null;
        for (const f of [].concat(C.party.photo ?? ['us.jpg', 'us.png', 'us.jpeg', 'us.JPG'])) if (f) {
            const im = new Image();
            im.onload = () => photo ||= im;
            im.src = f
        }
        const star = () => {
            lit = SCENE.bulbs.length;
            flash = 1;
            NP.tune();
            sfx.grand();
            f = 0;
            for (let i = 0; i < 6; i++) fire(W * (.1 + i * .16), GY * (.12 + hash(i) * .3), ['G', 'p', 'L', 'R', 'l', 'Y'][i]);
            love(cx, 8)
        };
        NP.run({
            update(dt) {
                t += dt;
                T += dt;
                f -= dt;
                flash = Math.max(0, flash - dt * 1.3);
                boom.forEach(b => b.t += dt);
                while (boom[0]?.t > 1.4) boom.shift();
                if (step === 'show') {
                    const n = Math.floor((t - .9) / .8);
                    if (n >= 0 && n < 3 && n + 1 > said) {
                        said = n + 1;
                        sfx.tick()
                    }
                    if (t > 3.4 && lit < 18) {
                        const k = Math.min(18, Math.floor((t - 3.4) / .125));
                        if (k > lit) {
                            lit = k;
                            sfx.chime(k % 14);
                            const [bx, by] = SCENE.bulbs[18 - lit];
                            fx.burst(cx + bx, GY + 4 - tree.height + by, ['Y', BC[lit % 4]], 5)
                        }
                        if (t > 5.75) star()
                    }
                    if (t > 5.75 && lit < 18) star();
                    if (t > 12.3) arrive();
                }
                if (lit >= 18 && f < 0) {
                    f = step === 'letter' ? 1.1 : .34;
                    fire(W * (.06 + Math.random() * .88), GY * (.06 + Math.random() * .42), ['G', 'p', 'L', 'R', 'l'][Math.random() * 5 | 0]);
                    if (step === 'letter' || hash(t) > .6) fx.heart(cx + (hash(t, 2) - .5) * 40, GY - 8)
                }
            },
            draw() {
                cam = TREE - cx;
                back();
                const on = lit >= 18, y0 = GY - 112;
                if (on) {
                    PX.g.save();
                    PX.g.globalAlpha = .07;
                    PX.g.globalCompositeOperation = 'lighter';
                    PX.g.fillStyle = PX.P.G;
                    for (let i = 0; i < 12; i++) {
                        const a = i * Math.PI / 6 + T * .12;
                        PX.g.beginPath();
                        PX.g.moveTo(cx, y0);
                        PX.g.lineTo(cx + Math.cos(a) * 500, y0 + Math.sin(a) * 500);
                        PX.g.lineTo(cx + Math.cos(a + .24) * 500, y0 + Math.sin(a + .24) * 500);
                        PX.g.fill()
                    }
                    PX.g.restore()
                }
                for (const b of boom) for (let i = 0; i < 24; i++) {
                    const a = i * Math.PI / 12, r = (i & 1 ? b.r : b.r * .6) * (1 - (1 - Math.min(1, b.t * 1.5)) ** 3),
                        s = b.t < .6 ? 2 : 1;
                    if (b.t < .8 || (i + (b.t * 20 | 0)) % 3) R(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r + b.t * b.t * 11, s, s, b.t < .2 ? 'W' : b.c)
                }
                ground();
                bigTree(cx, GY + 2, lit / 18 * full);
                for (let i = 0; i < 8; i++) {
                    const d = (i < 4 ? -1 : 1) * (46 + (i % 4) * 17), j = on ? Math.abs(Math.sin(T * 6 + i)) * 7 : 0;
                    if (Math.abs(d) > W / 2 + 8) continue;
                    shadow(cx + d, 12);
                    put(SP.elf[T * 5 + i & 1], cx + d, GY + 9 + (i % 4 & 1) * 5 - j, d > 0)
                }
                const hop = on && step === 'show' && t < 8 ? Math.abs(Math.sin(T * 8)) * 5 : 0;
                shadow(cx - 8, 12);
                shadow(cx + 8, 12);
                put(SP.boy[0], cx - 7, GY + 15 - hop);
                put(SP.girl[0], cx + 7, GY + 15 - hop, true);
                if (found().length >= beds.length) draw(SP.bouquet, cx - 7, GY - 1 - hop);
                put(SP.sit, cx + 26, GY + 16, true);
                if (!on) {
                    PX.g.fillStyle = `rgba(11,8,34,${.55 - lit * .025})`;
                    PX.g.fillRect(0, 0, W, H)
                }
                fx.draw();
                snow(T);
                if (step === 'show') {
                    const n = Math.floor((t - .9) / .8);
                    if (n >= 0 && n < 3) {
                        const k = (t - .9) / .8 % 1;
                        text(3 - n, cx + 3, GY * .3 - 14, 'G', {s: k < .12 ? 7 : 5})
                    }
                    if (on && t < 9) {
                        const e = t - 5.8, out = Math.max(0, t - 8.3), y = PX.top + 4;
                        let q = Math.min(0, -90 + e * 260);
                        if (q === 0 && e < 1) q = -Math.abs(Math.sin((e - .35) * 9)) * 14 * (1 - e);
                        draw(merry, cx - merry.width / 2, y + q - out * out * 400)
                    }
                    if (t > 8.7) {
                        const x = -50 + (t - 8.7) * 105 * Math.max(1, W / 200), y = PX.top + 26 + Math.sin(t * 5) * 3;
                        put(SP.deer[t * 9 & 1], x + 36, y + 1);
                        line(x + 14, y - 9, x + 30, y - 7, 'G');
                        put(SP.sleigh, x, y);
                        for (let i = 0; i < 16; i++) R(x - 16 - i * 4, y - 4 + hash(i, t * 12 | 0) * 9 - i * .2, 1 + (i & 1), 1, 'GYWP'[i & 3])
                    }
                    const dt0 = 8.7 + (cx + 50) / (105 * Math.max(1, W / 200));
                    if (t > dt0) {
                        const k = Math.min(1, (t - dt0) / (12.3 - dt0)), y = PX.top + 30 + k * (H * .42 - PX.top - 30),
                            x = cx + Math.sin(k * 9) * 22 * (1 - k);
                        glow(x, y, 16 + k * 20, 'G', .1);
                        put(mini, x, y + 16 * (.5 + k * .5));
                        for (let i = 0; i < 4; i++) R(x + (hash(i, t * 9 | 0) - .5) * 60, y - 20 + hash(t * 9 | 0, i) * 40, 1, 1, 'Y')
                    }
                }
                if (step === 'letter') {
                    PX.g.fillStyle = 'rgba(21,10,34,.28)';
                    PX.g.fillRect(0, 0, W, GY - 18)
                }
                if (flash > 0) {
                    PX.g.globalAlpha = Math.ceil(flash * 6) / 6;
                    R(0, 0, W, H, 'Y');
                    PX.g.globalAlpha = 1
                }
            }
        });
        const arrive = () => {
            if (step !== 'show' || !alive()) return;
            step = 'envelope';
            if (lit < 18) star();
            sfx.great();
            html(`<div class="mid clear"><button class="env" id="open"><canvas width="66" height="64"></canvas><span class="btn hot">Open your letter</span></button></div>`);
            const g = $('#open canvas').getContext('2d'), put1 = k => {
                g.clearRect(0, 0, 66, 64);
                g.drawImage(envelope(k), 0, 0)
            };
            put1(0);
            $('#open').focus({preventScroll: true});
            $('#open').onclick = () => {
                if (envShown++) return;
                NP.tune('none');
                const b = $('#open');
                b.classList.add('opening');
                b.querySelector('.btn').style.visibility = 'hidden';
                const s = (ms, fn) => setTimeout(() => alive() && fn(), NP.calm ? 0 : ms);
                put1(1);
                sfx.bad();
                fx.burst(cx, H * .45, ['R', 'r', 'G'], 20);
                s(520, () => {
                    put1(2);
                    sfx.chime(4);
                    fx.burst(cx, H * .4, ['Y', 'G', 'P', 'W'], 40)
                });
                s(900, () => {
                    put1(3);
                    sfx.chime(7)
                });
                s(1450, () => {
                    flash = 1;
                    sfx.grand();
                    letter()
                });
            };
        };
        const letter = () => {
            step = 'letter';
            NP.save.partied = true;
            NP.store();
            NP.tune('silent');
            const msg = fill(C.party.message), days = Math.max(0, Math.floor((Date.now() - new Date(C.since)) / 864e5));
            const rows = [...C.jobs.filter(j => jobs[j.id] && NP.save.best[j.id] != null).map(j => [jobs[j.id].unit, NP.save.best[j.id]]), ['Elves still unwell', 412], ['Days with ' + C.from, days]];
            html(`<div class="reading"><article class="letter" tabindex="0"><div class="trim"></div><canvas class="wax" width="21" height="21" aria-hidden="true"></canvas><h2>${esc(C.party.title)}</h2><p class="msg"><span></span><span class="rest"></span></p><p class="sig" hidden>${esc(C.from)} ${esc(C.party.sign)}</p><figure hidden><canvas></canvas><figcaption>${esc(fill(C.party.caption ?? 'us'))}</figcaption></figure><dl hidden>${rows.map(q => `<dt>${esc(q[0][0].toUpperCase() + q[0].slice(1))}</dt><dd>${q[1]}</dd>`).join('')}</dl></article><div class="pair"><button class="btn" id="slip" hidden>My payslip</button><button class="btn hot" id="bye" hidden>Back to town</button></div></div>`);
            const w = $('.wax').getContext('2d'), wax = PX.on(PX.make(21, 21), () => {
                disc(10, 10, 9, 'm');
                disc(10, 10, 8, 'r');
                disc(9, 9, 6, 'R');
                draw(SP.heart, 5, 6)
            });
            w.drawImage(wax, 0, 0);
            const el = $('.letter'), a = $('.msg span'), b = $('.msg .rest');
            let n = 0, hands = 0, wd = 0, done = 0;
            a.textContent = '';
            b.textContent = msg;
            for (const ev of ['wheel', 'touchmove', 'keydown']) el.addEventListener(ev, () => hands = 1, {passive: true});
            const end = () => {
                if (done) return;
                done = 1;
                a.textContent = msg;
                b.textContent = '';
                $('.sig').hidden = $('#slip').hidden = $('#bye').hidden = false;
                for (let i = 0; i < 3; i++) setTimeout(() => alive() && love(cx, 8), i * 500);
                fx.pop(cx, GY - 24, '<3', 'P');
                sfx.great();
                if (!hands) el.scrollTop = 1e5;
                $('#bye').focus({preventScroll: true});
                if (photo) setTimeout(() => alive() && develop(), NP.calm ? 0 : 1100)
            };
            const develop = () => {   // the photo arrives as a few big pixels and sharpens into the real thing
                const fig = $('.letter figure'), cv = fig.querySelector('canvas'),
                    k = Math.min(1, 720 / Math.max(photo.naturalWidth, photo.naturalHeight)),
                    w = cv.width = Math.round(photo.naturalWidth * k),
                    h = cv.height = Math.round(photo.naturalHeight * k), g = cv.getContext('2d');
                fig.hidden = false;
                const see = () => {
                    if (!hands) el.scrollTop = 1e5
                };
                const steps = NP.calm ? [0] : [5, 8, 12, 18, 28, 44, 70, 120, 0];
                let i = 0;
                const go = () => {
                    if (!alive() || !cv.isConnected) return;
                    const n = steps[i];
                    if (!n) {
                        g.imageSmoothingEnabled = true;
                        g.drawImage(photo, 0, 0, w, h);
                        fig.classList.add('done');
                        sfx.great();
                        see();
                        return
                    }
                    const t = PX.make(n, Math.max(1, Math.round(n * h / w))), a = t.getContext('2d');
                    a.imageSmoothingQuality = 'high';
                    a.drawImage(photo, 0, 0, t.width, t.height);
                    g.imageSmoothingEnabled = false;
                    g.drawImage(t, 0, 0, w, h);
                    sfx.chime(i);
                    see();
                    i++;
                    setTimeout(go, 480)
                };
                go();
            };
            const type = () => {
                if (!alive() || done) return;
                if (++n >= msg.length) return end();
                a.textContent = msg.slice(0, n);
                b.textContent = msg.slice(n);
                const c = msg[n - 1];
                if (c === ' ') sfx.talk();
                if (!hands) {
                    const y = a.getClientRects(), l = y[y.length - 1];
                    if (l) {
                        const r = el.getBoundingClientRect();
                        if (l.bottom > r.bottom - 60) el.scrollTop += l.bottom - r.bottom + 90
                    }
                }
                setTimeout(type, c === '\n' ? 420 : /[.!?]/.test(c) ? 260 : c === ',' ? 150 : 38)
            };
            NP.calm ? end() : setTimeout(type, 1500);
            el.onclick = end;
            $('#slip').onclick = () => {
                const d = $('.letter dl');
                d.hidden = !d.hidden;
                $('#slip').textContent = d.hidden ? 'My payslip' : 'Hide payslip';
                if (!d.hidden) d.scrollIntoView({block: 'nearest'})
            };
            $('#bye').onclick = () => wipe(() => {
                showId++;
                NP.tune();
                px = 446;
                NP.town()
            });
        };
        html('<button class="btn skip" id="skip">Skip</button>');
        $('#skip').onclick = () => {
            t = Math.max(t, 12.4);
            arrive()
        };
        if (NP.calm) {
            lit = 18;
            arrive()
        }
    };
    // add #ending to the address to jump straight to the party (a preview: it changes no scores)
    const start = () => location.hash === '#ending' ? party() : (showId++, title());
    addEventListener('hashchange', start);
    start();
}