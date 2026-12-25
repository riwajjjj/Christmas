/* Naughty or nice: judge everyone on the list. The cards live in config.js. */
NP.job('list', {
  how: 'Swipe left for naughty, right for nice, or use the buttons. {boss} has already made up his mind, so try to agree with him.',
  time: 0, goals: [5, 7, 9], unit: 'fair rulings',
  make(api) {
    const { R, disc, put, draw, glow, SP, hash } = PX, { esc, fill, sfx, stage, cfg } = api; let t = 0, i = 0, judged = false, from = null, mood = 0, bg, bw, bh;
    const mix = cfg.cards.map(c => [Math.random(), c]).sort((a, b) => a[0] - b[0]).slice(0, 9).map(c => c[1]).concat({ who: cfg.name, ...cfg.herCard, her: 1 });
    stage.innerHTML = '<div class="case"><div class="card"></div><div class="pair"></div></div>'; const card = stage.querySelector('.card'), pair = stage.querySelector('.pair');
    const face = () => { const c = card.querySelector('canvas'); c.width = c.height = 18; c.getContext('2d').drawImage(PX.face(c.dataset.pic), 0, 0) };
    const show = () => { const c = mix[i]; judged = false; mood = 0; card.style.transform = ''; card.innerHTML = `<header>${api.pic(c.pic)}<h2>${esc(c.who)}</h2></header><p>${esc(fill(c.did))}</p><div class="said" aria-live="polite">Case ${i + 1} of ${mix.length}</div>`; face(); pair.innerHTML = '<button class="btn" data-v="naughty">Naughty</button><button class="btn hot" data-v="nice">Nice</button>' };
    const judge = v => { if (!api.running()) return; const c = mix[i], ok = c.her || v === c.answer, a = c.her ? 'nice' : c.answer; judged = true; card.style.transform = ''; mood = ok ? 1 : -1; if (ok) { api.score(1); sfx.good() } else sfx.bad(); card.insertAdjacentHTML('beforeend', `<div class="stamp ${a}">${a.toUpperCase()}</div>`); card.querySelector('.said').textContent = `${ok ? 'Correct.' : 'Overruled.'} ${fill(c.reply)}`; pair.innerHTML = `<button class="btn hot" data-v="next">${i < mix.length - 1 ? 'Next case' : 'Hand in the list'}</button>`; pair.firstChild.focus({ preventScroll: true }) };
    pair.onclick = e => { const v = e.target.dataset.v; if (!v || !api.running()) return; judged ? ++i < mix.length ? show() : api.end() : judge(v) };
    card.onpointerdown = e => { if (!judged && api.running()) { from = e.clientX; try { card.setPointerCapture(e.pointerId) } catch { } } }; card.onpointermove = e => { if (from != null) card.style.transform = `translateX(${Math.round((e.clientX - from) / 4) * 4}px)` };
    card.onpointerup = card.onpointercancel = e => { if (from == null) return; const d = e.clientX - from; from = null; Math.abs(d) > 80 && e.type === 'pointerup' ? judge(d < 0 ? 'naughty' : 'nice') : card.style.transform = '' };
    show();
    return {
      key: k => { if (!judged) k === 'ArrowLeft' ? judge('naughty') : k === 'ArrowRight' && judge('nice') }, update(dt) { t += dt },
      draw() {
        const { W, H } = PX; if (bw !== W || bh !== H) { bw = W; bh = H; const f = H - 34; bg = PX.on(PX.make(W, H), () => {
          SCENE.brick(0, 0, W, f, 'N', 'M', 'u', 14, 7); for (let x = 6; x < W; x += 30) { R(x - 1, PX.top + 3, 26, 1e3, 'k'); R(x, PX.top + 4, 24, f, 'c'); for (let y = PX.top + 6; y < f; y += 13) { R(x + 2, y, 20, 10, 'b'); for (let k = 0; k < 18;) { const w = 2 + hash(x + k, y) * 3 | 0, h = 6 + hash(k, y) * 4 | 0; R(x + 3 + k, y + 10 - h, w, h, 'RENPGrnu'[hash(y, x + k) * 8 | 0]); k += w } } }
          SCENE.plank(0, f, W, 40, 'B', 'b', 'c'); R(0, f, W, 1, 'o') }) }
        draw(bg, 0, 0); const y = H - 14, hop = mood === 1 ? Math.abs(Math.sin(t * 9)) * 5 : 0; put(SP.elf[t * 3 & 1], 20, y - hop); if (mood) PX.text(mood > 0 ? 'YES!' : 'NO!', 22, y - 34 - hop, mood > 0 ? 'l' : 'p', { keep: 1 }); put(SP.girl[0], W - 20, y, true); put(SP.sit, W - 40, y, true); R(0, H - 8, W, 8, 'b');
      }
    };
  }
});
