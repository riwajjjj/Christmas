/* The buildings, the big tree and the far-away Kathmandu skyline. All drawn pixel by pixel. */
window.SCENE = (() => {
  const { make, on, R, disc, line, outline, draw, put, text, hash, SP } = PX;
  const BW = 104, BH = 112;
  const brick = (x, y, w, h, a, b, l, bw = 7, bh = 4) => { R(x, y, w, h, a); for (let j = 0; j * bh < h; j++) { R(x, y + j * bh, w, 1, b); for (let i = -1; i * bw < w; i++) { const q = i * bw + (j & 1 ? bw >> 1 : 0); if (q >= 0 && q < w) R(x + q, y + j * bh, 1, Math.min(bh, h - j * bh), b); if (hash(i + x, j) > .78 && q > 0 && q + bw < w && j * bh + 2 < h) R(x + q + 1, y + j * bh + 1, bw - 2, 1, l) } } };
  const plank = (x, y, w, h, a, b, l) => { R(x, y, w, h, a); for (let i = 0; i < w; i += 6) { R(x + i, y, 1, h, b); R(x + i + 1, y, 1, h, l); for (let j = 0; j < 3; j++) R(x + i + 3, y + hash(i, j) * h, 1, 4, b) } };
  const shade = (x, y, w, h) => { const g = PX.g; g.fillStyle = 'rgba(21,10,34,.3)'; g.fillRect(x + w - 6, y, 6, h); g.fillRect(x, y, w, 3); for (let i = 0; i < w; i += 2) g.fillRect(x + i, y + 3, 1, 1); for (let j = 0; j < h; j += 2) g.fillRect(x + w - 7, y + j, 1, 1) };
  // a shingled roof with a thick, uneven blanket of snow and icicles
  const roof = (x, y, w, h, inset, a, b, deep = .5) => {
    for (let j = 0; j < h; j++) { const q = Math.round(inset * (1 - j / h)); R(x + q, y + j, w - q * 2, 1, j % 4 === 3 ? b : a); if (j % 4 !== 3) for (let i = (j >> 2 & 1) * 3; i < w; i += 6) if (i > q && i < w - q) R(x + i, y + j, 1, 1, b) }
    for (let i = 0; i < w; i++) {
      const e = Math.min(i, w - 1 - i), s = e < inset ? Math.floor(h * (1 - e / inset)) : 0, d = Math.min(h - s, Math.round(h * deep + Math.sin(i * .45 + x) * 2 + Math.sin(i * .17) * 2) - (s >> 1)); const dd = Math.max(3, d);
      R(x + i, y + s - 2, 1, dd, 'W'); R(x + i, y + s - 2 + dd, 1, 2, 'w'); if (i > w * .6) R(x + i, y + s - 2 + dd - 2, 1, 2, 'w');
      const ic = hash(i, x) > .72 ? 2 + hash(x, i) * 5 : 0; R(x + i, y + h - 1, 1, 3, 'W'); R(x + i, y + h + 2, 1, ic, 'w');
    }
  };
  const win = (x, y, w, h) => { R(x - 1, y - 1, w + 2, h + 2, 'b'); R(x, y, w, h, 'G'); R(x, y, w, h * .4, 'Y'); for (let i = 0; i < w; i += 2) R(x + i, y + h * .4, 1, 1, 'Y'); R(x, y + h - 2, w, 2, 'g'); R(x + (w >> 1), y, 1, h, 'b'); R(x, y + (h >> 1), w, 1, 'b'); R(x - 2, y + h + 1, w + 4, 2, 'W') };
  const door = (x, y, w, h, a, b) => { R(x - 2, y - 2, w + 4, h + 2, 'b'); R(x, y, w, h, a); for (let i = 3; i < w; i += 4) R(x + i, y, 1, h, b); R(x + w - 3, y + h * .55, 2, 2, 'G'); const cx = x + (w >> 1), cy = y + 7; disc(cx, cy, 4, 'E'); disc(cx, cy, 2, a); R(cx - 1, cy + 3, 3, 2, 'R'); R(cx - 3, cy - 3, 1, 1, 'l') };
  const sign = (s, cx, y) => { const w = s.length * 8 + 6; R(cx - w / 2 - 1, y - 1, w + 2, 14, 'k'); R(cx - w / 2, y, w, 12, 'C'); R(cx - w / 2, y, w, 1, 'o'); R(cx - w / 2, y + 10, w, 2, 'c'); text(s, cx, y + 1, 'Y', { line: 'b' }); R(cx - w / 2 - 1, y - 2, w + 2, 2, 'W') };
  const steamer = (x, y, n) => { for (let i = 0; i < n; i++) { R(x, y - i * 6, 20, 5, 'o'); R(x, y - i * 6 + 3, 20, 2, 'C'); R(x, y - i * 6, 20, 1, 'Y'); for (let k = 2; k < 20; k += 4) R(x + k, y - i * 6 + 1, 1, 3, 'C') } };
  const G = BH - 1;   // ground line
  const art = {
    drop(s) { plank(8, 50, 88, G - 50, 'R', 'r', '#e24a68'); shade(8, 50, 88, G - 50); R(24, 66, 56, G - 66, 'b'); R(26, 68, 52, G - 68, 'g'); R(26, 68, 52, 14, 'G'); for (let i = 0; i < 52; i += 2) R(26 + i, 82, 1, 1, 'G'); R(26, G - 5, 52, 5, 'c'); draw(SP.sleigh, 38, G - 24); roof(2, 14, 100, 34, 20, 'r', 'm'); sign(s, 52, 50); return { glow: [[52, 88, 26]], bulbs: [] } },
    sled(s) { R(68, 6, 10, 24, 'x'); R(67, 3, 12, 4, 'W'); R(14, 48, 76, G - 48, 'C'); for (let j = 0; j < G - 48; j += 6) { R(14, 48 + j, 76, 1, 'o'); R(14, 48 + j + 4, 76, 2, 'c'); R(14, 52 + j, 76, 1, 'b'); disc(14, 51 + j, 2, 'o'); disc(89, 51 + j, 2, 'c') } shade(14, 48, 76, G - 48); win(20, 74, 15, 15); door(44, 82, 16, G - 82, 'E', 'n'); roof(5, 12, 94, 34, 34, 'r', 'm'); disc(52, 34, 6, 'b'); disc(52, 34, 5, 'G'); R(52, 29, 1, 11, 'b'); R(47, 34, 11, 1, 'b'); sign(s, 52, 58);
      R(70, 76, 4, 34, 'R'); R(70, 76, 1, 34, 'p'); R(71, 73, 2, 3, 'R'); R(77, 76, 4, 34, 'L'); R(77, 76, 1, 34, 'W'); R(78, 73, 2, 3, 'L'); R(84, 86, 13, 21, 'c'); for (const x of [84, 89, 94]) R(x, 84, 3, 23, 'o'); R(83, 90, 15, 2, 'R'); R(83, 101, 15, 2, 'R'); return { glow: [[27, 82, 16], [52, 34, 12]], bulbs: [], smoke: [73, 2] } },
    momo(s) {
      plank(8, 44, 88, G - 44, 'C', 'c', 'o'); shade(8, 44, 88, G - 44); R(12, 54, 80, 34, 'b'); R(14, 56, 76, 32, 'g'); R(14, 56, 76, 18, 'G'); for (let i = 0; i < 76; i += 2) R(14 + i, 74, 1, 1, 'G'); R(20, 66, 18, 2, 'c'); for (let i = 0; i < 3; i++) R(22 + i * 5, 62, 4, 4, 'WPL'[i]);
      put(PX.spr(['...xxxx.....', '..xwxxxx....', '..xxxxxxxx..', '..xSSSSSxx..', '..SSeSSeSx..', '..SSeSSeS...', '..SpSSSpS...', '...SSRSS....', '..qqqqqqq...', '.qqFFFFFqq..', '.qqFFFFFqq..', '.SqFFFFFqS..']), 50, 89); steamer(66, 82, 3); steamer(16, 82, 2);
      R(8, 87, 88, 5, 'o'); R(8, 91, 88, 2, 'c'); R(8, 87, 88, 1, 'Y'); for (let i = 0; i < 12; i++) { const c = i & 1 ? 'F' : 'R', d = i & 1 ? 'w' : 'r'; R(4 + i * 8, 34, 8, 15, c); R(4 + i * 8, 46, 8, 3, d); R(5 + i * 8, 49, 6, 2, d) } roof(4, 14, 96, 20, 12, 'B', 'b', .7); sign(s, 52, 95);
      for (const x of [10, 93]) { R(x, 52, 1, 5, 'k'); disc(x, 60, 4, 'R'); R(x - 3, 59, 7, 1, 'r'); R(x - 1, 58, 2, 4, 'G') } return { glow: [[50, 68, 32], [10, 60, 10], [93, 60, 10]], bulbs: [], smoke: [76, 60] }
    },
    snow(s) { for (const x of [10, 34, 58, 82]) brick(x, 46, 12, 12, 'W', 'v', 'w', 12, 6); brick(8, 56, 88, G - 56, 'w', 'v', 'W', 12, 7); shade(8, 56, 88, G - 56); for (let i = 0; i < 88; i++) R(8 + i, 54, 1, 2 + hash(i) * 3, 'W'); disc(52, 90, 13, 'v'); R(39, 90, 27, G - 90, 'v'); disc(52, 90, 10, 'M'); R(42, 90, 21, G - 90, 'M'); put(SP.snowman(), 28, 56); put(SP.snowman('N', 'G'), 76, 56); R(51, 18, 2, 38, 'c'); R(53, 19, 20, 11, 'R'); R(53, 28, 20, 2, 'r'); R(59, 22, 5, 5, 'W'); sign(s, 52, 63); for (const [x, y] of [[84, 106], [92, 106], [88, 100]]) { disc(x, y, 4, 'v'); disc(x - 1, y - 1, 3, 'W') } return { glow: [], bulbs: [] } },
    wires(s) { R(20, 10, 10, 20, 'x'); R(19, 7, 12, 4, 'W'); plank(10, 48, 84, G - 48, 'E', 'n', 'l'); shade(10, 48, 84, G - 48); win(17, 70, 18, 17); win(72, 70, 16, 17); door(45, 82, 16, G - 82, 'N', 'M'); roof(3, 18, 98, 30, 16, 'n', 'd'); sign(s, 52, 66); const b = []; for (let i = 0; i < 12; i++) b.push([8 + i * 8, 54 + Math.round(Math.sin((i % 4) / 4 * Math.PI) * 4)]); return { glow: [[26, 78, 16], [80, 78, 16]], bulbs: b, smoke: [25, 6] } },
    post(s) { brick(12, 46, 80, G - 46, 'r', 'm', 'R'); shade(12, 46, 80, G - 46); win(18, 72, 14, 16); door(40, 80, 18, G - 80, 'N', 'M'); roof(5, 14, 94, 32, 30, 'M', 'k'); R(42, 26, 20, 14, 'k'); R(43, 27, 18, 12, 'W'); line(43, 27, 52, 34, 'R'); line(60, 27, 51, 34, 'R'); sign(s, 52, 58); draw(SP.gift('E', 'n'), 64, G - 13); draw(SP.gift('P', 'p', 'R', 'r'), 76, G - 13); draw(SP.gift('L', 'u', 'W', 'w'), 70, G - 24); R(8, G - 20, 3, 20, 'b'); R(3, G - 28, 13, 11, 'k'); R(4, G - 27, 11, 9, 'R'); R(6, G - 24, 7, 1, 'k'); R(3, G - 30, 13, 3, 'W'); return { glow: [[25, 80, 16]], bulbs: [] } }
  };
  const building = (id, s) => { let info; const cv = on(make(BW, BH), () => { info = (art[id] || art.post)(s) }); return { cv: outline(cv), ...info } };

  /* the big tree. bulbs are drawn live by the town, on top */
  const bulbs = [[-3, 27], [4, 33], [-9, 45], [1, 49], [9, 43], [-15, 63], [-5, 67], [6, 66], [15, 61], [-21, 80], [-8, 84], [7, 85], [21, 79], [-28, 97], [-14, 102], [0, 104], [15, 102], [28, 97]];
  const tree = () => outline(on(make(90, 126), () => {
    R(39, 106, 13, 18, 'B'); R(39, 106, 4, 18, 'c'); R(48, 106, 4, 18, 'b');
    for (let t = 4; t >= 0; t--) for (let j = 0; j < 32; j++) {
      const y = 12 + t * 18 + j, hw = Math.round(2 + (9 + t * 7.4) * (j / 31) + (j % 5 < 3 ? 1 : 0));
      for (let i = -hw; i <= hw; i++) {
        const q = i / hw + (hash(i, y) - .5) * .7, low = j > 27; if (j > 28 && hash(i + 50, t) > .75) continue;
        R(45 + i, y, 1, 1, low ? 'd' : q < -.55 ? 'l' : q < .15 ? 'E' : q < .7 ? 'n' : 'd');
        const s = Math.abs(i) > hw - 3 - 2 * hash(j >> 3, t) && j % 9 < 6 && j > 4; if (s) R(45 + i, y, 1, 1, i < 0 ? 'W' : 'w');
        if (j === 14 + Math.round(5 * Math.cos(i / hw * 1.5)) && !(i & 1)) R(45 + i, y, 1, 1, 'G');
      }
    }
  }));

  /* background strips, generated for the width they need */
  const mountains = (w, h) => on(make(w, h), () => {
    const pk = []; for (let x = -20, i = 0; x < w + 60; i++, x += 44 + hash(i, 9) * 40) pk.push([x, h * (.55 + hash(i, 3) * .42), .75 + hash(i, 5) * .5]);
    for (let x = 0; x < w; x++) { let b = 0, s = 0, pt = 0; for (const [px, ph, k] of pk) { const v = ph - Math.abs(x - px) * k * h / 90 - hash(x >> 1, px) * 3; if (v > b) { b = v; s = x < px - 2 + (hash(x) - .5) * 6; pt = ph } } const y0 = Math.round(h - b); for (let y = y0; y < h; y++) { const d = y - (h - pt), sn = pt * .42 + Math.sin(x * .7) * 4 + hash(x, 7) * 6, z = (y - y0 + x) & 1; R(x, y, 1, 1, d < sn ? (s ? 'P' : z ? 'v' : 'u') : s ? (d < sn + 4 && z ? 'P' : '#5a4a8c') : '#3c376f') } }
  });
  const city = (w, h) => on(make(w, h), () => {
    for (let x = 0; x < w; x++) { const y = h * .55 + Math.sin(x * .021) * h * .16 + Math.sin(x * .05 + 1) * 3; R(x, y, 1, h, '#1f2f5e') }
    for (let i = 0, x = 4; x < w; i++) { const bw = 9 + hash(i, 1) * 12 | 0, bh = 10 + hash(i, 2) * 20 | 0, y = h * .72 + Math.sin(x * .021) * h * .1 | 0; R(x, y - bh, bw, h, i & 1 ? '#252a5a' : '#2d2458'); R(x - 1, y - bh - 1, bw + 2, 2, 'v'); for (let a = 2; a < bw - 2; a += 4) for (let b = 3; b < bh + 8; b += 5) if (hash(i * 9 + a, b) > .5) R(x + a, y - bh + b, 2, 2, hash(a, b + i) > .4 ? 'G' : 'g'); if (hash(i, 8) > .7) { R(x + 3, y - bh - 6, 5, 5, 'k') } x += bw + 1 + hash(i, 4) * 6 | 0 }
    // the stupa on its hill, and a pagoda
    const sx = Math.round(w * .46), sy = Math.round(h * .42); disc(sx, sy + 10, 15, 'w'); disc(sx - 3, sy + 8, 11, 'W'); R(sx - 24, sy + 12, 49, h, '#1f2f5e'); R(sx - 6, sy - 9, 13, 7, 'G'); R(sx - 4, sy - 7, 3, 2, 'k'); R(sx + 2, sy - 7, 3, 2, 'k'); R(sx, sy - 5, 1, 2, 'R'); for (let j = 0; j < 12; j++) R(sx - (5 - j / 2.6 | 0), sy - 10 - j, (5 - j / 2.6 | 0) * 2 + 1, 1, j & 1 ? 'g' : 'G'); R(sx, sy - 26, 1, 5, 'Y');
    for (const k of [-1, 1]) line(sx, sy - 22, sx + k * 34, sy + 14, 'W', (x, y, i) => i % 3 === 0 && R(x, y, 2, 2, 'LWREG'[i / 3 % 5]));
    const qx = Math.round(w * .74), qy = Math.round(h * .5); for (let t = 0; t < 3; t++) { const hw = 8 + t * 5, y = qy + t * 10; R(qx - hw + 5, y + 4, hw * 2 - 9, 8, 'r'); R(qx - 1, y + 6, 3, 4, 'G'); for (let j = 0; j < 5; j++) R(qx - hw + 4 - j, y + j, hw * 2 - 7 + j * 2, 1, j < 3 ? 'W' : 'b') } R(qx, qy - 5, 1, 5, 'G');
  });
  const pines = (w, h) => on(make(w, h), () => { for (let i = 0; i * 11 < w + 20; i++) { const x = i * 11 + hash(i) * 8, ph = h * (.5 + hash(i, 6) * .5); for (let j = 0; j < ph; j++) { const q = 1 + (j / ph) * 8 * (.55 + (j % 8) / 14); R(x - q, h - ph + j, q * 2, 1, j % 8 < 2 && j < ph * .8 ? 'u' : '#143a4c'); R(x, h - ph + j, q, 1, '#0f2c40') } } });
  return { building, tree, bulbs, mountains, city, pines, steamer, brick, plank, win, sign, roof, BW, BH };
})();