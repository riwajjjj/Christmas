/* =====================================================================
   THE FRAMEWORK: one loop, input, dialogue, saving, chiptunes, and the
   job runner (intro, 3-2-1, timer, score, pause, results).

   To add a job, make js/games/<id>.js, list it in index.html and config.js:

     NP.job("momo", {
       how: "One line on how to play.", time: 45, goals: [8, 15, 22], unit: "momos caught",
       make(api) {                      // called fresh for every round
         return {
           update(dt) {},               // moves things. Not called while paused
           draw() {},                   // draws with PX.R, PX.put, PX.text ...
           tap(x, y) {}, move(x, y) {}, up(x, y) {}, key(code) {}   // all optional
         };
       }
     });
     api.score(n)  api.end()  api.sfx  api.keys (held keys)
   ===================================================================== */
window.NP = (() => {
    const C = window.CONFIG, $ = s => document.querySelector(s), KEY = 'np-shift-1', ui = $('#ui');
    const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
    const fill = s => s.replaceAll('{name}', C.name).replaceAll('{from}', C.from).replaceAll('{boss}', C.boss);
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, jobs = {}, keys = {};

    let save = {best: {}, lights: {}, called: false, tulip: false, mute: false};
    try {
        save = {...save, ...JSON.parse(localStorage.getItem(KEY) || '{}')}
    } catch {
    }
    const store = () => {
        try {
            localStorage.setItem(KEY, JSON.stringify(save))
        } catch {
        }
    };
    const reset = () => {
        save = {best: {}, lights: {}, called: false, tulip: false, mute: save.mute};
        store()
    };
    const total = () => C.jobs.reduce((a, j) => a + (jobs[j.id] && save.lights[j.id] || 0), 0);
    const max = () => C.jobs.filter(j => jobs[j.id]).length * 3, needed = () => Math.min(C.partyAt, max());

    /* ---- sound ---- */
    let ac, mus, songT = 0, songI = 0;
    const audio = () => {
        try {
            ac ||= new (window.AudioContext || window.webkitAudioContext)();
            if (ac.state === 'suspended') ac.resume()
        } catch {
        }
        return ac
    };
    const beep = (f, at = 0, len = .12, type = 'square', v = .05, slide) => {
        if (save.mute || !audio()) return;
        const o = ac.createOscillator(), g = ac.createGain(),
            t = Math.max(ac.currentTime, at > 1e3 ? at : ac.currentTime + at);
        o.type = type;
        o.frequency.setValueAtTime(f, t);
        if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
        g.gain.setValueAtTime(v, t);
        g.gain.exponentialRampToValueAtTime(.0008, t + len);
        o.connect(g).connect(ac.destination);
        o.start(t);
        o.stop(t + len)
    };
    const sfx = {
        tap: () => beep(660, 0, .06),
        good: () => {
            beep(784);
            beep(1175, .06, .16)
        },
        great: () => [784, 988, 1319].forEach((f, i) => beep(f, i * .06, .16)),
        bad: () => beep(220, 0, .25, 'sawtooth', .05, 70),
        tick: () => beep(523, 0, .09),
        go: () => beep(1047, 0, .3),
        talk: () => beep(380 + Math.random() * 120, 0, .03, 'square', .02),
        step: () => beep(140, 0, .03, 'triangle', .06),
        throw: () => beep(500, 0, .12, 'triangle', .08, 160),
        ring: () => [0, .08, .16, .24].forEach((a, i) => beep(i & 1 ? 1175 : 988, a, .07)),
        chime: i => {
            const f = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568][i % 9] * (i > 8 ? 2 : 1);
            beep(f, 0, .5, 'triangle', .09);
            beep(f * 2, 0, .25, 'sine', .04)
        },
        grand: () => {
            [262, 330, 392, 523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => beep(f, i * .055, .5, 'square', .035));
            [131, 262, 330, 392, 523, 659].forEach(f => beep(f, .6, 2.4, 'triangle', .07));
            [1047, 1319, 1568].forEach((f, i) => beep(f, .6 + i * .12, 1.6, 'square', .02))
        },
        win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => beep(f, i * .1, i === 5 ? .5 : .12))
    };
    // two old carols, long out of copyright. [midi note, beats], plus one bass note per bar
    const songs = [
        {
            bpm: 184,
            bar: 4,
            tune: [[76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1], [74, 1], [76, 4], [77, 1], [77, 1], [77, 1], [77, 1], [77, 1], [76, 1], [76, 1], [76, 1], [76, 1], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2], [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1], [74, 1], [76, 4], [77, 1], [77, 1], [77, 1], [77, 1], [77, 1], [76, 1], [76, 1], [76, 1], [79, 1], [79, 1], [77, 1], [74, 1], [72, 4]],
            bass: [48, 48, 48, 48, 53, 48, 50, 55, 48, 48, 48, 48, 53, 48, 55, 48]
        },
        {
            bpm: 168,
            bar: 3,
            tune: [[0, 2], [67, 1], [72, 1], [72, .5], [74, .5], [72, .5], [71, .5], [69, 1], [69, 1], [69, 1], [74, 1], [74, .5], [76, .5], [74, .5], [72, .5], [71, 1], [67, 1], [67, 1], [76, 1], [76, .5], [77, .5], [76, .5], [74, .5], [72, 1], [69, 1], [67, .5], [67, .5], [69, 1], [74, 1], [71, 1], [72, 3]],
            bass: [0, 48, 53, 50, 55, 52, 57, 55, 48]
        }
    ];
    // Silent Night (1818), played like a music box while she reads the letter
    const silent = [{
        bpm: 92,
        bar: 3,
        box: 1,
        tune: [[67, 1.5], [69, .5], [67, 1], [64, 3], [67, 1.5], [69, .5], [67, 1], [64, 3], [74, 2], [74, 1], [71, 3], [72, 2], [72, 1], [67, 3], [69, 2], [69, 1], [72, 1.5], [71, .5], [69, 1], [67, 1.5], [69, .5], [67, 1], [64, 3], [69, 2], [69, 1], [72, 1.5], [71, .5], [69, 1], [67, 1.5], [69, .5], [67, 1], [64, 3], [74, 2], [74, 1], [77, 1.5], [74, .5], [71, 1], [72, 3], [76, 3], [72, 1.5], [67, .5], [64, 1], [67, 1.5], [65, .5], [62, 1], [60, 6]],
        bass: [48, 48, 48, 48, 55, 55, 48, 48, 53, 53, 48, 48, 53, 53, 48, 48, 55, 55, 48, 48, 48, 55, 48, 48]
    }];
    let list = songs;
    // tune('silent'), tune('none') or tune() for the carols. Fades out whatever was playing
    const tune = n => {
        list = n === 'silent' ? silent : n === 'none' ? [] : songs;
        songT = songI = 0;
        if (bs) {
            const o = bs;
            bs = null;
            try {
                o.gain.setTargetAtTime(0, ac.currentTime, .15);
                setTimeout(() => o.disconnect(), 1200)
            } catch {
            }
        }
    };
    const hz = m => 440 * 2 ** ((m - 69) / 12);
    const music = () => {
        if (mus) return;
        mus = setInterval(() => {
            if (!ac || save.mute || document.hidden || !list.length) {
                songT = 0;
                return
            }
            if (songT < ac.currentTime + .4) {
                const s = list[songI++ % list.length], b = 60 / s.bpm;
                let t = Math.max(songT, ac.currentTime + .1);
                const t0 = t;
                const q = (f, at, len, ty, v) => {
                    const o = ac.createOscillator(), g = ac.createGain();
                    o.type = ty;
                    o.frequency.value = f;
                    g.gain.setValueAtTime(0, at);
                    g.gain.linearRampToValueAtTime(v, at + .01);
                    g.gain.exponentialRampToValueAtTime(.0006, at + len);
                    o.connect(g).connect(bus());
                    o.start(at);
                    o.stop(at + len)
                };
                for (const [m, l] of s.tune) {
                    if (m && s.box) {
                        q(hz(m + 12), t, l * b * 1.6 + .4, 'triangle', .06);
                        q(hz(m + 24), t, l * b * .6, 'sine', .018)
                    } else if (m) q(hz(m), t, l * b * .95, 'square', .016);
                    t += l * b
                }
                s.bass.forEach((m, i) => {
                    if (!m) return;
                    const a = t0 + i * s.bar * b;
                    q(hz(m - 12), a, b, 'triangle', .07);
                    for (let k = 1; k < s.bar; k++) q(hz(m + (k & 1 ? 7 : 4)), a + k * b, b * .5, 'triangle', .025)
                });
                songT = t + b * 2
            }
        }, 200)
    };
    let bs;
    const bus = () => {
        if (!bs) {
            bs = ac.createGain();
            bs.connect(ac.destination)
        }
        return bs
    };
    const mute = on => {
        save.mute = on;
        store();
        if (ac) bus().gain.value = on ? 0 : 1;
        if (!on) sfx.good()
    };
    const wake = () => {
        if (audio()) music();
        if (ac) bus().gain.value = save.mute ? 0 : 1
    };
    addEventListener('pointerdown', wake);
    addEventListener('keydown', wake);
    document.addEventListener('visibilitychange', () => {
        if (ac) document.hidden ? ac.suspend() : ac.resume()
    });

    /* ---- the loop and input ---- */
    let scene = {}, live = () => true, last = 0;
    const run = (s, l = () => true) => {
        scene = s;
        live = l;
        PX.fx.clear()
    };
    const frame = t => {
        requestAnimationFrame(frame);
        const dt = Math.min(.05, (t - last) / 1000);
        last = t;
        if (live()) {
            scene.update?.(dt);
            PX.fx.update(dt)
        }
        scene.draw?.()
    };
    requestAnimationFrame(frame);
    const at = e => {
        const r = PX.view.getBoundingClientRect();
        return [(e.clientX - r.left) / r.width * PX.W, (e.clientY - r.top) / r.height * PX.H]
    };
    PX.view.addEventListener('pointerdown', e => {
        try {
            PX.view.setPointerCapture(e.pointerId)
        } catch {
        }
        if (live()) scene.tap?.(...at(e))
    });
    PX.view.addEventListener('pointermove', e => live() && scene.move?.(...at(e)));
    for (const n of ['pointerup', 'pointercancel']) PX.view.addEventListener(n, e => scene.up?.(...at(e)));
    addEventListener('keydown', e => {
        if (e.target.closest?.('button,input') && (e.code === 'Space' || e.code === 'Enter')) return;
        keys[e.code] = true;
        if (/^(Arrow|Space)/.test(e.code) && !ui.querySelector('.panel')) e.preventDefault();
        if (live() && !e.repeat) scene.key?.(e.code)
    });
    addEventListener('keyup', e => keys[e.code] = false);
    addEventListener('blur', () => {
        for (const k in keys) keys[k] = false
    });

    const html = h => {
        ui.innerHTML = h;
        ui.querySelectorAll('canvas[data-pic]').forEach(c => {
            const f = PX.face(c.dataset.pic);
            c.width = c.height = 18;
            c.getContext('2d').drawImage(f, 0, 0)
        })
    };
    const pic = p => `<canvas class="face" data-pic="${esc(p)}" aria-hidden="true"></canvas>`;
    const lights = n => `<span class="lights" role="img" aria-label="${n} of 3 lights">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;

    /* ---- dialogue: lines are text, or { ask, options: [[button, reply], ...] } ---- */
    let talking = false;
    const say = (who, face, lines, done) => {
        lines = [...lines];
        talking = true;
        let i = -1, n = 0, tm, full = '', opts;
        html(`<div class="talk"><div class="box">${pic(face)}<div class="words"><b>${esc(who)}</b><p><span></span><span class="rest"></span></p><div class="opts"></div></div><button class="next" aria-label="Next">&#9660;</button></div></div>`);
        const a = ui.querySelector('p span'), b = ui.querySelector('.rest'), o = ui.querySelector('.opts'),
            nx = ui.querySelector('.next');
        const show = () => {
            a.textContent = full.slice(0, n);
            b.textContent = full.slice(n)
        };
        const fin = () => {
            clearInterval(tm);
            tm = 0;
            n = full.length;
            show();
            if (opts) {
                o.innerHTML = opts.map((q, k) => `<button class="btn" data-k="${k}">${esc(q[0])}</button>`).join('');
                nx.hidden = true;
                o.firstChild.focus()
            }
        };
        const next = () => {
            if (tm) return fin();
            if (opts) return;
            if (++i >= lines.length) {
                talking = false;
                html('');
                done?.();
                return
            }
            const l = lines[i];
            opts = l.options;
            full = fill(l.ask || l);
            n = 0;
            o.innerHTML = '';
            nx.hidden = false;
            if (calm) return fin();
            show();
            tm = setInterval(() => {
                n++;
                if (n % 2) sfx.talk();
                show();
                if (n >= full.length) fin()
            }, 24)
        };
        ui.querySelector('.talk').onclick = e => {
            const k = e.target.dataset?.k;
            if (k != null) {
                sfx.good();
                const q = opts[k];
                opts = null;
                lines.splice(i + 1, 0, ...[q[1]].flat());
                q[2]?.();
                if (PX.fx && q[2] !== null) NP.onChoice?.()
            }
            next()
        };
        next();
        nx.focus({preventScroll: true});
    };

    /* ---- playing a job ---- */
    function play(id) {
        const J = jobs[id], name = C.jobs.find(j => j.id === id).name;
        let pts = 0, left = J.time, state = 'intro';
        const hud = () => html(`<div class="hud"><button class="btn" id="leave">Leave</button><b class="t" id="clock">${J.time ? left : ''}</b><b class="t" id="pts" aria-label="Score">0</b><button class="btn" id="pause" hidden>Pause</button></div><div id="stage"></div><div id="over"></div>`);
        hud();
        const over = h => {
            $('#over').innerHTML = h ? `<div class="mid">${h}</div>` : '';
            $('#over button')?.focus()
        };
        const api = {
            calm,
            sfx,
            keys,
            cfg: C,
            esc,
            fill,
            pic,
            stage: $('#stage'),
            left: () => left,
            running: () => state === 'run',
            score(n) {
                if (state !== 'run') return;
                pts = Math.max(0, pts + n);
                $('#pts').textContent = pts
            },
            end() {
                if (state === 'run') {
                    state = 'done';
                    result()
                }
            }
        };
        const G = J.make(api);
        NP.current = G;
        run({
            ...G, update(dt) {
                G.update?.(dt);
                if (J.time && state === 'run') {
                    const o = Math.ceil(left);
                    left -= dt;
                    const n = Math.max(0, Math.ceil(left));
                    if (n !== o) {
                        $('#clock').textContent = n;
                        $('#clock').classList.toggle('hot', n <= 5);
                        if (n <= 5 && n) sfx.tick()
                    }
                    if (left <= 0) api.end()
                }
            }, draw() {
                G.draw();
                PX.fx.draw()
            }
        }, () => state === 'run');
        const leave = () => {
            state = 'gone';
            document.removeEventListener('visibilitychange', hide);
            removeEventListener('keydown', esck);
            NP.town(id)
        };
        const pause = on => {
            if (on && state === 'run') {
                state = 'pause';
                over(`<div class="panel"><h2>Tea break</h2><p>${esc(C.boss)} pretends not to notice.</p><button class="btn hot">Back to work</button></div>`);
                $('#over .btn').onclick = () => pause(false)
            } else if (!on && state === 'pause') {
                over();
                state = 'run'
            }
        };
        const hide = () => document.hidden && pause(true), esck = e => e.code === 'Escape' && pause(state === 'run');
        document.addEventListener('visibilitychange', hide);
        addEventListener('keydown', esck);
        $('#leave').onclick = leave;
        $('#pause').onclick = () => pause(true);
        const result = () => {
            const n = J.goals.filter(g => pts >= g).length, old = save.best[id], next = J.goals[n];
            save.best[id] = Math.max(pts, old ?? 0);
            save.lights[id] = Math.max(n, save.lights[id] ?? 0);
            store();
            n ? sfx.win() : sfx.bad();
            $('#pause').hidden = true;
            over(`<div class="panel"><h2>${[`${esc(C.boss)} is weeping`, 'It counts!', 'Great work!', 'Elf of the year!'][n]}</h2>${lights(n)}<p><b>${pts} ${esc(J.unit)}</b><br>${old != null && old >= pts ? `Your best is ${old}. ` : 'New best! '}${next ? `Get ${next} for another light.` : 'Nothing left to prove here.'}</p><div class="pair"><button class="btn" id="again">Again</button><button class="btn hot" id="home">Back to town</button></div></div>`);
            $('#home').focus();
            $('#again').onclick = () => {
                leave();
                play(id)
            };
            $('#home').onclick = leave;
        };
        over(`<div class="panel"><h2>${esc(name)}</h2><p>${esc(fill(J.how))}</p><button class="btn hot">Clock in</button></div>`);
        $('#over .btn').onclick = () => {
            let n = J.time ? 3 : 0;
            state = 'count';
            const go = () => {
                if (state !== 'count') return;
                if (!n) {
                    over();
                    sfx.go();
                    state = 'run';
                    $('#pause').hidden = false;
                    document.activeElement?.blur?.();
                    return
                }
                over(`<div class="count">${n--}</div>`);
                sfx.tick();
                setTimeout(go, 620)
            };
            go()
        };
    }

    return {
        $,
        C,
        ui,
        html,
        pic,
        esc,
        fill,
        calm,
        keys,
        jobs,
        sfx,
        say,
        lights,
        play,
        run,
        total,
        max,
        needed,
        reset,
        store,
        mute,
        tune,
        get talking() {
            return talking
        },
        get save() {
            return save
        },
        job: (id, d) => jobs[id] = d
    };
})();