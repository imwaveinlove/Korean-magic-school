/* 대화할 때 나오는 상반신 그림 (140×160). 선과 면을 점 단위로 찍어 만든다. 그림 파일은 없다.
   생김새는 사람 도트와 같은 값(머리 모양 · 길이 · 묶음 · 눈 · 안경 …)에서 나온다. */
(function (H) {
  'use strict';
  var W = 140, HT = 160, mix = H.mix, INK = '#0b0812';

  // ── 점 찍는 판 ──
  function Sheet() { this.cv = document.createElement('canvas'); this.cv.width = W; this.cv.height = HT; this.c = this.cv.getContext('2d'); this.im = this.c.createImageData(W, HT); this.b = new Uint32Array(this.im.data.buffer); }
  var hexMemo = {}; function hex(h) { return hexMemo[h] || (hexMemo[h] = (255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0); }
  /* 점들을 부드럽게 잇는다. 셋째 값이 1 이면 뾰족한 모서리 */
  function curve(p, closed) {
    var n = p.length, out = [], i, k; function at(i) { return closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]; }
    for (i = 0; i < (closed ? n : n - 1); i++) { var a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), L = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 1.6) + 1, t1 = b[2] ? [0, 0] : [(c[0] - a[0]) * .5, (c[1] - a[1]) * .5], t2 = c[2] ? [0, 0] : [(d[0] - b[0]) * .5, (d[1] - b[1]) * .5]; for (k = 0; k < L; k++) { var t = k / L, u = t * t, v = u * t, h1 = 2 * v - 3 * u + 1, h2 = v - 2 * u + t, h3 = 3 * u - 2 * v, h4 = v - u; out.push([h1 * b[0] + h2 * t1[0] + h3 * c[0] + h4 * t2[0], h1 * b[1] + h2 * t1[1] + h3 * c[1] + h4 * t2[1]]); } }
    if (!closed) out.push(p[n - 1]); return out;
  }
  function scan(pts, f) { for (var y = 0; y < HT; y++) { var xs = [], yy = y + .5; for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yy) !== (b[1] <= yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort(function (q, r) { return q - r; }); for (i = 0; i + 1 < xs.length; i += 2) for (var x = Math.max(0, Math.round(xs[i])); x < Math.min(W, Math.round(xs[i + 1])); x++) f(x, y); } }
  Sheet.prototype.mask = function (p) { var m = new Uint8Array(W * HT); scan(curve(p, 1), function (x, y) { m[y * W + x] = 1; }); return m; };
  Sheet.prototype.fill = function (p, col, clip, dith) { var b = this.b, c = hex(col); scan(p.raw ? p : curve(p, 1), function (x, y) { if ((!clip || clip[y * W + x]) && (!dith || (x + y) % 2 === 0)) b[y * W + x] = c; }); return this; };
  Sheet.prototype.px = function (x, y, col, clip) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < HT && (!clip || clip[y * W + x])) this.b[y * W + x] = hex(col); };
  /* 굵기가 w0 에서 w1 로 변하는 선 */
  Sheet.prototype.line = function (p, col, w0, w1, clip) {
    var q = p.raw ? p : curve(p), S = this, seen = [], i; w0 = w0 || 1; w1 = w1 === undefined ? w0 : w1;
    q.forEach(function (a, k) { var w = w0 + (w1 - w0) * k / q.length, x = Math.floor(a[0]), y = Math.floor(a[1]); if (w <= 1.25) { if (w < .35 && k % 2) return; var l = seen[seen.length - 1]; if (!l || l[0] !== x || l[1] !== y) seen.push([x, y]); } else for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= w * w / 4 + .1) S.px(x + dx, y + dy, col, clip); });
    for (i = 0; i < seen.length; i++) { var a = seen[i - 1], b = seen[i], c = seen[i + 1]; if (a && c && Math.abs(a[0] - c[0]) === 1 && Math.abs(a[1] - c[1]) === 1 && (b[0] === a[0] || b[1] === a[1]) && (b[0] === c[0] || b[1] === c[1])) { seen.splice(i, 1); i--; continue; } S.px(b[0], b[1], col, clip); } return this;
  };
  Sheet.prototype.done = function () { this.c.putImageData(this.im, 0, 0); return this.cv; };
  function bez(a, c, b, n) { var o = []; for (var i = 0; i <= n; i++) { var t = i / n, s = 1 - t; o.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]); } return o; }

  // ── 머리카락 한 가닥 ── [뿌리 x,y, 휘는 점 x,y, 끝 x,y, 굵기]
  function lock(S, C, k, o) {
    o = o || {}; var n = 110, m = bez([k[0], k[1]], [k[2], k[3]], [k[4], k[5]], n), A = [], B = [], M = [], w = k[6], i;
    for (i = 0; i <= n; i++) { var t = i / n, p = m[i], q = m[Math.min(n, i + 1)], r = m[Math.max(0, i - 1)], dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1, h = w / 2 * (t < .45 ? .75 + t * .55 : Math.pow(1 - (t - .45) / .55, .8)); A.push([p[0] - dy / l * h, p[1] + dx / l * h]); B.push([p[0] + dy / l * h, p[1] - dx / l * h]); M.push([p[0] + dy / l * h * .58, p[1] - dx / l * h * .58]); }
    var all = A.concat(B.slice().reverse()), sh = M.slice(18).concat(B.slice(18).reverse()); all.raw = sh.raw = true; S.fill(all, o.dark ? C[1] : C[2]); S.fill(sh, o.dark ? C[0] : C[1]);
    var s0 = (o.open === undefined ? 8 : o.open) * 4, la = A.slice(s0), lb = B.slice(s0), lm = bez([k[0], k[1]], [k[2], k[3]], [k[4], k[5]], n).slice(s0 + 10, n - 22).map(function (p, j) { return [p[0] - w * .16, p[1]]; }); la.raw = lb.raw = lm.raw = true;
    if (w > 8) S.line(lm, C[1], .8);
    [la, lb].forEach(function (l) { var c = Math.max(0, Math.round(n * (o.ink === undefined ? .42 : o.ink)) - s0), u = l.slice(0, c + 1), v = l.slice(c); u.raw = v.raw = true; if (u.length > 1) S.line(u, C[0], .8); S.line(v, C[4], 1); }); S.px(k[4], k[5], C[4]);
  }
  var FRINGE = {
    trident: [[46, 30, 32, 46, 41, 78, 11], [90, 29, 103, 48, 92, 78, 12], [54, 22, 30, 34, 43, 67, 19], [84, 22, 100, 36, 87, 68, 17], [78, 20, 90, 36, 78, 62, 15], [62, 19, 42, 34, 54, 68, 19], [68, 20, 60, 40, 58, 60, 10], [74, 19, 73, 40, 65, 70, 17], [72, 19, 82, 38, 73, 58, 6]],
    part55: [[56, 22, 28, 40, 43, 80, 15], [80, 21, 110, 38, 92, 82, 16], [68, 19, 34, 16, 42, 69, 23], [70, 19, 102, 16, 91, 70, 23], [67, 20, 46, 26, 51, 59, 9], [71, 20, 88, 26, 84, 57, 8], [68, 20, 58, 34, 61, 60, 4]],
    part28: [[50, 24, 29, 44, 41, 80, 14], [84, 22, 109, 36, 92, 82, 15], [81, 20, 104, 24, 90, 66, 15], [80, 20, 90, 32, 83, 54, 5], [78, 19, 66, 44, 74, 62, 9], [77, 19, 54, 36, 65, 69, 19], [75, 18, 38, 26, 50, 69, 22], [72, 17, 28, 24, 41, 66, 18]],
    twoblock: [[84, 21, 104, 30, 93, 57, 13], [52, 21, 32, 32, 42, 55, 14], [60, 19, 36, 30, 48, 62, 17], [78, 19, 96, 34, 83, 58, 15], [72, 19, 84, 38, 72, 56, 13], [66, 19, 50, 36, 61, 63, 17]],
    slick: [[72, 24, 54, 32, 57, 60, 3]]
  };

  function bust(ch, face, o) {
    var S = new Sheet(), F = (ch.bust || (ch.gender === 'm' ? 'm' : 'f')) === 'f', T = ch.hairTie || '', len = ch.hairLen || 'short', st = FRINGE[ch.hairStyle] ? ch.hairStyle : 'trident', hb = ch.hair === '#2b2321' ? '#33303c' : ch.hair, i;
    var C = [mix(hb, '#0e0a1c', .6), mix(hb, '#1a1230', .34), hb, mix(hb, '#ffffff', .22), mix(hb, INK, .9)], sk = mix(ch.skin, '#fff8f5', .5), K = [mix(sk, '#8a3f58', .55), mix(sk, '#d08a92', .42), mix(sk, '#eeb0ae', .3), sk, '#ffffff'], LN = mix(sk, '#4a1c30', .8);
    var hs = H.HOUSES[ch.house], robe = ch.uniform ? [mix(ch.uniform, '#0c0818', .6), mix(ch.uniform, '#0c0818', .3), ch.uniform, mix(ch.uniform, '#fff', .18)] : ['#14111f', '#211d30', '#302b42', '#474060'], g = !hs || ch.accent === 'norigae' ? '#7a748c' : hs.id === 'baek' ? '#dfe4ec' : hs.color, G = [mix(g, '#120a24', .55), mix(g, '#1a1030', .25), g, mix(g, '#ffffff', .4)], m = F ? 0 : 1;
    if (!o.bare) scene(S, hs);

    // ── 뒷머리와 묶은 머리 ──
    var back = { dark: 1 };
    function ribbon(x, y, a) { S.fill([[x - 6, y - 3, 1], [x + 5, y - 4, 1], [x + 6, y + 3, 1], [x - 5, y + 4, 1]], G[2]); S.line([[x - 6, y - 3, 1], [x + 5, y - 4, 1], [x + 6, y + 3, 1], [x - 5, y + 4, 1], [x - 6, y - 3, 1]], INK, 1); S.line([[x - 4, y], [x + 4, y - 1]], G[1], 1); }
    function tailB(x, y, d, L, w) { [[-.3, .8], [.35, .9], [0, 1]].forEach(function (k, j) { lock(S, C, [x, y, x + d * (1.7 + k[0]), y + L * .2, x + d * (1 + k[0]), y + L * k[1], w * (j === 2 ? 1.1 : .8)], { dark: j < 2, open: 0, ink: 0 }); }); S.line([[x + d * .4, y + 8], [x + d * 1.1, y + L * .35], [x + d * .9, y + L * .8]], C[0], 1); S.line([[x + d * .2, y + 10], [x + d * .9, y + L * .4], [x + d * .85, y + L * .7]], C[3], 1); S.line([[x + d * 1.2, y + L * .3], [x + d * 1.5, y + L * .6], [x + d * 1.3, y + L * .9]], C[4], 1); }
    var tl = len === 'long' ? 128 : len === 'bob' ? 92 : 58;
    if (T === 'ponyHi') { tailB(91, 24, 22, tl, 24); } if (T === 'tailUp') { tailB(42, 28, -22, tl, 21); tailB(95, 28, 22, tl, 22); } if (T === 'side') tailB(97, 44, 18, tl, 20); if (T === 'sideMini') tailB(96, 34, 15, 36, 14); if (T === 'tailDown') { tailB(42, 82, -14, tl * .8, 18); tailB(95, 82, 14, tl * .8, 19); }
    if (len === 'long' && !T) { S.fill([[34, 46], [30, 84], [20, 128], [16, 164, 1], [122, 164, 1], [116, 124], [106, 84], [101, 46]], C[1]); [[40, 52, 16, 104, 20, 166, 20], [46, 70, 34, 120, 38, 172, 18], [98, 52, 124, 104, 118, 166, 22], [94, 70, 106, 116, 100, 172, 18]].forEach(function (k) { lock(S, C, k, { open: 3, ink: 0 }); }); [[40, 80, 32, 130, 28, 160], [98, 80, 108, 124, 112, 160], [92, 90, 96, 130, 94, 160], [48, 96, 46, 130, 46, 160]].forEach(function (k) { S.line([[k[0], k[1]], [k[2], k[3]], [k[4], k[5]]], C[0], 1); }); }
    else if (len === 'bob' && !T) { S.fill([[35, 46], [31, 76], [34, 104], [52, 109], [88, 109], [104, 104], [107, 76], [101, 46]], C[1]); [[42, 50, 20, 84, 42, 109, 19], [48, 70, 38, 94, 54, 110, 12], [97, 50, 120, 84, 96, 111, 20], [92, 70, 104, 94, 86, 112, 13]].forEach(function (k) { lock(S, C, k, { open: 4, ink: .15 }); }); }
    else if (st === 'twoblock' || st === 'slick') S.fill([[41, 44], [42, 72], [52, 86], [90, 90], [97, 70], [98, 44]], C[0]);
    else if (F) { S.fill([[38, 46], [40, 78], [50, 90], [90, 94], [100, 76], [100, 46]], C[1]); [[44, 52, 30, 74, 43, 93, 12], [97, 50, 109, 74, 99, 95, 13], [91, 68, 102, 88, 90, 103, 11]].forEach(function (k) { lock(S, C, k, { open: 4, ink: .2 }); }); }
    else { S.fill([[38, 46], [41, 72], [52, 84], [88, 88], [98, 72], [100, 46]], C[1]); [[44, 46, 33, 62, 40, 76, 11], [98, 46, 108, 62, 100, 79, 12], [92, 64, 101, 80, 93, 95, 11], [84, 74, 94, 88, 86, 99, 8]].forEach(function (k) { lock(S, C, k, { open: 4, ink: .2 }); }); }

    // ── 목과 한복 ──
    var ny = F ? 104 : 109, nl = F ? 59 : 54, nr = F ? 80 : 85, neck = [[nl + 1, 82, 1], [nl + 1, ny - 8], [nl - 7, ny + 4], [nl - 4, 150, 1], [nr + 2, 150, 1], [nr + 9, ny + 3], [nr, ny - 8], [nr + 1, 76, 1]], nm = S.mask(neck);
    S.fill(neck, K[3]); S.fill([[nl - 2, 80, 1], [nl + 2, 96], [66, F ? 102 : 107], [nr - 3, F ? 107 : 112], [nr + 8, 100, 1], [nr + 8, 76, 1]], K[2], nm); S.fill([[nl - 2, 80, 1], [nl + 3, 93], [66, F ? 97 : 102], [nr + 8, 92, 1], [nr + 8, 76, 1]], K[1], nm);
    S.line([[nl + 1, 88], [nl + 1, ny - 8], [nl - 6, ny + 3]], LN, 1); S.line([[nr, 88], [nr, ny - 8], [nr + 7, ny + 2]], LN, 1); S.line([[nl + 5, ny + 9], [66, ny + 12], [68, ny + 15]], K[1], 1); S.line([[nr + 1, ny + 7], [75, ny + 11], [72, ny + 15]], K[1], 1); if (!F) S.line([[nr - 5, 94], [nr - 9, ny], [72, ny + 9]], K[1], 1);
    var sw = F ? 0 : 1, body = F ? [[nl - 8, ny + 1, 1], [36, ny + 8], [20, ny + 17], [11, 142], [6, 164, 1], [136, 164, 1], [131, 142], [121, ny + 16], [104, ny + 7], [nr + 9, ny - 1, 1], [nr + 2, ny + 16], [72, 142, 1], [nl, ny + 14]] : [[nl - 8, ny - 1, 1], [30, ny + 6], [9, ny + 14], [1, 138], [-4, 164, 1], [144, 164, 1], [141, 138], [131, ny + 13], [110, ny + 4], [nr + 9, ny - 3, 1], [nr + 3, ny + 16], [73, 146, 1], [nl, ny + 14]], bm = S.mask(body);
    S.fill(body, robe[2]); S.fill([[128 + sw * 6, ny + 14], [112, ny + 24], [104, 150], [102, 164, 1], [144, 164, 1], [142, 130]], robe[1], bm); S.fill([[22 - sw * 8, ny + 20], [30, ny + 30], [32, 164, 1], [-2, 164, 1], [6, 140]], robe[1], bm); S.fill([[46, ny + 8], [56, ny + 26], [70, 148], [60, 164, 1], [52, 148], [44, ny + 22]], robe[1], bm);
    [[[28, ny + 15], [33, ny + 30], [30, 164]], [[38, ny + 14], [45, ny + 32], [47, 164]], [[112, ny + 12], [106, ny + 30], [109, 164]], [[122, ny + 18], [118, ny + 34], [121, 164]], [[98, ny + 18], [93, ny + 34], [95, 164]]].forEach(function (k, j) { S.line(k, robe[0], 2, .6, bm); if (j < 4) S.line(k.map(function (p) { return [p[0] - 2, p[1] + 4]; }), robe[3], .9, .5, bm); });
    S.line([[body[0][0], body[0][1]]].concat(body.slice(1, 5)), INK, 1); S.line(body.slice(5, 10).reverse(), INK, 1);
    // 깃과 동정 (왼쪽 자락이 위로)
    function band(a, b, c, w, col, sh) { var q = curve([a, b, c]), l = [], r = []; q.forEach(function (p, j) { var d = q[Math.min(q.length - 1, j + 1)], e = q[Math.max(0, j - 1)], dx = d[0] - e[0], dy = d[1] - e[1], h = Math.hypot(dx, dy) || 1; l.push(p); r.push([p[0] - dy / h * w, p[1] + dx / h * w]); }); var z = l.concat(r.slice().reverse()); z.raw = l.raw = r.raw = true; S.fill(z, col); var hf = l.map(function (p, j) { return [p[0] * .35 + r[j][0] * .65, p[1] * .35 + r[j][1] * .65]; }), y = hf.concat(r.slice().reverse()); y.raw = true; S.fill(y, sh); S.line(l, INK, 1); S.line(r, INK, 1); }
    var ry = ny - (F ? 1 : 3); band([nr + 9, ry], [nr + 3, ny + 16], [64, 156], -9, G[2], G[1]); band([nr + 9, ry], [nr + 3, ny + 15], [66, 150], -3.5, '#fbf8f4', '#cdc6d8'); band([nl - 8, ny], [nl, ny + 15], [92, 166], 10, G[2], G[1]); band([nl - 8, ny], [nl, ny + 14], [80, 152], 4, '#fffdf8', '#d3cbdc');
    if (ch.bottom !== 'dopo') { S.fill([[85, 150], [97, 146], [104, 150], [98, 156], [88, 156]], G[2]); S.line([[85, 150], [97, 146], [104, 150], [98, 156], [88, 156], [85, 150]], INK, 1); S.fill([[86, 153, 1], [93, 153, 1], [94, 164, 1], [84, 164, 1]], G[1]); S.line([[93, 153], [94, 164]], INK, 1); S.line([[86, 153], [84, 164]], INK, 1); S.line([[89, 151], [100, 149]], G[3], 1); }

    // ── 얼굴 ──
    var ear = [[88, 60], [93, 56], [96, 61], [94, 70], [90, 76], [87, 74]]; S.fill(ear, K[3]); S.fill([[90, 61], [93, 60], [92, 69], [89, 72]], K[1]); S.line(ear, LN, 1);
    var fc = F ? [[46, 40], [42, 54], [42, 65], [44, 74], [49, 83], [57, 91], [62, 93], [67, 91], [78, 84], [87, 73], [90, 58], [88, 38], [66, 28]] : [[45, 40], [41, 54], [41, 64], [43, 74], [46, 84], [54, 95], [59, 99], [65, 98], [79, 89], [86, 76], [90, 58], [88, 38], [66, 28]], fm = S.mask(fc);
    S.fill(fc, K[3]); S.fill(F ? [[92, 56], [87, 66], [82, 77], [72, 86], [64, 94], [80, 92], [96, 74]] : [[92, 50], [86, 64], [83, 76], [75, 86], [62, 98], [80, 96], [96, 74]], K[2], fm); if (!F) S.fill([[46, 77], [49, 86], [56, 93], [48, 92], [42, 80]], K[2], fm);
    S.line(fc.slice(1, 11), LN, 1); S.line(fc.slice(4, 9), INK, 1);
    [[49, 76, 4], [73, 76, 6]].forEach(function (k) { for (var y = -2; y <= 2; y++) for (var x = -k[2]; x <= k[2]; x++) if ((x + y) % 2 === 0 && x * x / (k[2] * k[2]) + y * y / 5 < 1 || face === 'happy' && Math.abs(y) < 2 && x * x / (k[2] * k[2]) + y * y / 5 < .6) S.px(k[0] + x, k[1] + y, mix(sk, '#f2687c', F ? .28 : .16), fm); });
    // 코와 입
    S.line([[54, 75], [53.5, 77], [55, 79]], K[1], 1); S.px(55, 79, K[0]); S.px(56, 79, K[1]); S.px(54, 73, K[4]);
    var my = F ? 84 : 87, mc = '#7c2f42';
    if (face === 'happy') { S.fill([[55, my - 1, 1], [60, my], [65, my - 1, 1], [63, my + 3], [60, my + 4], [57, my + 3]], '#b8485c'); S.line([[57, my + 3], [60, my + 3.4], [62, my + 3]], '#ee9a9c', 1); S.line([[54, my - 2], [56, my], [60, my + .5], [64, my], [66, my - 2]], mc, 1); }
    else if (face === 'm') { S.fill([[56, my], [60, my - 1], [64, my], [60, my + 4]], '#9a3a4c'); S.line([[55, my], [60, my - 1], [65, my]], mc, 1); }
    else if (face === 'hot') { S.fill([[54, my], [60, my - 2], [67, my - 1], [65, my + 3], [56, my + 3]], '#ffffff'); S.line([[54, my], [60, my - 2], [67, my - 1], [65, my + 3], [56, my + 3], [54, my]], mc, 1); }
    else if (face === 'sad') S.line([[55, my + 1], [60, my], [65, my + 1.6]], mc, 1);
    else if (face === 'flat') S.line([[56, my], [60, my], [64, my]], mc, 1);
    else { S.line([[56, my], [60, my + .5], [64, my - .2]], mix(mc, sk, .2), 1); S.px(55, my - 1, K[0]); S.px(65, my - 1, K[0]); }
    if (face !== 'happy' && face !== 'hot') { S.line([[58, my + 3], [62, my + 3]], mix(sk, '#d8707c', .45), 1); S.px(59, my + 2, mix(sk, '#e8808a', .3)); S.px(61, my + 2, mix(sk, '#e8808a', .3)); } S.line([[58, my + 6], [61, my + 6]], K[2], 1);
    if (ch.scar) { S.line([[72, 74], [80, 80]], mix(sk, '#b0505c', .6), 1); S.line([[73, 77], [78, 76]], mix(sk, '#b0505c', .4), 1); }
    if (ch.beard) for (var bx = 46; bx < 84; bx++) for (i = 82; i < 100; i++) if ((bx * 3 + i * 5) % 7 === 0 && !(bx > 53 && bx < 67 && i < 90)) S.px(bx, i, mix(sk, hb, .5), fm);
    eye(51, 66, .8, -1, ch.eyeL); if (!ch.eyepatch) eye(75, 66, 1, 1, ch.eyeR || ch.eyeL);
    function eye(x, y, k, d, col) {   // d: 눈꼬리 쪽
      var h = (F ? 5 : 3.6) * (face === 'flat' ? .6 : face === 'hot' ? .8 : 1), E = [mix(col, '#0c0818', .72), mix(col, '#1a1030', .3), mix(col, '#ffffff', .1), mix(col, '#ffffff', .58)], X = function (v) { return x + v * k * d; }, slope = F ? 0 : -1, top = [[X(-7), y + 1], [X(-4), y - h + 1], [X(1), y - h], [X(5), y - h + 1.5], [X(8), y + slope]], low = [[X(7), y + 1], [X(3), y + (F ? 4 : 3)], [X(-3), y + (F ? 4 : 3)], [X(-6), y + 2]], sc = S.mask(top.concat(low));
      if (face === 'blink') { S.line([[X(-7), y + 1], [X(0), y + 3], [X(8), y + 1]], INK, 2, 1); return; }
      S.fill(top.concat(low), '#fbf8fb'); var ix = X(0) - .8, r = F ? 4.2 * Math.sqrt(k) : 3.5 * Math.sqrt(k), rh = F ? 5 : 4.2;
      for (var yy = -6; yy <= 6; yy++) for (var xx = -5; xx <= 5; xx++) { var e = xx * xx / (r * r) + yy * yy / (rh * rh); if (e < 1) S.px(ix + xx, y + yy, e > .66 || yy < -rh * .35 ? E[0] : Math.abs(xx) < 1.2 && yy < 2 ? E[0] : yy > rh * .3 ? E[3] : yy > -1 ? E[2] : E[1], sc); }
      S.px(ix - 2, y - h + 2.6, '#ffffff'); S.px(ix - 1, y - h + 2.6, '#ffffff'); S.px(ix - 2, y - h + 3.6, '#ffffff'); S.px(ix + 2, y + 2, '#ffffff', sc);
      S.line(top.map(function (p) { return [p[0], p[1] + 1]; }), mix('#9a86a8', sk, .3), 1, 1, sc); S.line(top, INK, F ? 1.2 : 1, F ? 2.6 : 2.1); if (F) { S.line([[X(7), y - 1], [X(9.5), y - 2.5]], INK, 1); } else S.line([[X(7), y - 1], [X(9), y - 2]], INK, 1);
      S.line([[X(6), y + 2], [X(2), y + (F ? 4.6 : 3.6)], [X(-2), y + (F ? 4.6 : 3.6)]], K[0], 1); S.line([[X(-5), y - h - 1], [X(0), y - h - 2.6], [X(6), y - h - 1]], K[0], 1);
      var by = y - (F ? 13 : 10), a = face === 'hot' ? 3 : face === 'm' ? 1.5 : face === 'sad' ? -3 : face === 'happy' ? -1 : F ? 0 : 1; S.line([[X(-7), by + a + 1], [X(0), by - 1], [X(8), by + 1 - a * .6]], mix(C[1], INK, .35), F ? 1.3 : 2.2, .8);
    }
    if (ch.glasses) { var gl = ch.glassColor, gd = mix(gl, INK, .45); [[50.5, 67, 9, 9], [75, 67, 12, 10]].forEach(function (e, j) { if (j && ch.eyepatch) return; var p = ch.glasses === 'round' ? [] : [[e[0] - e[2], 61, 1], [e[0] + e[2], 61, 1], [e[0] + e[2] - 1, 73, 1], [e[0] - e[2] + 1, 73, 1]]; if (!p.length) for (i = 0; i < 24; i++) p.push([e[0] + Math.cos(i * .2618) * e[2], e[1] + Math.sin(i * .2618) * e[3]]); if (ch.glasses === 'sun') { S.fill(p, '#1b1726'); S.line([[e[0] - 5, 70], [e[0] + 1, 63]], '#6a6484', 2); } else S.line([[e[0] + e[2] - 6, 64], [e[0] + e[2] - 3, 67]], '#ffffff', 1); S.line(p.concat([p[0]]).map(function (q) { return [q[0], q[1] + 1, q[2]]; }), gd, 1); S.line(p.concat([p[0]]), gl, 1); }); S.line([[59, 66], [61, 65], [63, 66]], gl, 1); S.line([[87, 65], [94, 62]], gd, 1); }
    if (ch.eyepatch) { var pc = ch.eyepatch === 'white' ? ['#f5f2f6', '#cfc8d8'] : ['#2b2738', '#171422'], pp = [[65, 60], [75, 57], [86, 60], [86, 70], [78, 78], [68, 74]]; S.line([[66, 60], [54, 48], [44, 38]], INK, 3); S.line([[66, 60], [54, 48], [44, 38]], pc[1], 1.2); S.line([[85, 62], [96, 56]], INK, 3); S.line([[85, 62], [96, 56]], pc[1], 1.2); S.fill(pp, pc[0]); S.fill([[78, 58], [86, 60], [86, 70], [78, 78], [72, 75], [80, 69]], pc[1]); S.line(pp.concat([pp[0]]), INK, 1); S.line([[69, 62], [75, 60]], ch.eyepatch === 'white' ? '#ffffff' : '#57506f', 1); }

    // ── 앞머리 ──
    var slick = st === 'slick', dome = slick ? [[42, 62], [38, 46], [41, 30], [52, 19], [67, 15], [84, 18], [96, 30], [99, 46], [96, 64], [91, 56], [90, 48], [81, 40], [66, 37], [52, 41], [45, 50]] : [[38, 62], [32, 47], [35, 30], [47, 17], [67, 11], [88, 16], [102, 30], [105, 48], [99, 64], [91, 54], [85, 38], [66, 31], [49, 38], [44, 52]], F2 = FRINGE[st].map(function (k) { return !F || st === 'slick' ? k : k; });
    if (!slick) { F2.forEach(function (k) { var c = k.slice(); c[3] += 2; c[5] += 3; var n = 14, q = bez([c[0], c[1]], [c[2], c[3]], [c[4], c[5]], n), a = [], b = []; q.forEach(function (p, j) { var h = c[6] / 2 * (1 - Math.pow(j / n, 3)); a.push([p[0] - h, p[1]]); b.push([p[0] + h, p[1]]); }); var z = a.concat(b.reverse()); z.raw = true; if (k[5] < 62 || k[6] < 9) S.fill(z, K[2], fm); }); S.fill([[40, 30], [44, 48], [56, 47], [68, 42], [80, 46], [92, 52], [94, 30]], K[1], fm); eyeTop(); }
    function eyeTop() {}
    S.fill(dome, C[2]); var dm = S.mask(dome); S.fill([[96, 18], [95, 36], [97, 60], [110, 60], [110, 24]], C[1], dm); S.fill([[34, 40], [41, 48], [42, 66], [32, 66]], C[1], dm);
    S.line(dome.slice(0, 9), C[4], 1); if (slick) S.line(dome.slice(8).concat([dome[0]]), C[4], 1);
    var hub = { trident: [70, 15], part55: [68, 15], part28: [79, 16], twoblock: [70, 15], slick: [72, 15] }[st];
    F2.forEach(function (k, j) { lock(S, C, k); if (ch.hairBridge && j === (st === 'slick' ? 0 : 3)) { var q = [mix(ch.hairBridge, '#1a1030', .5), mix(ch.hairBridge, '#1a1030', .25), ch.hairBridge, '#ffffff', C[4]], bk = k.slice(); bk[6] *= .62; lock(S, q, bk); } });
    if (slick) [[50, 36, 54, 22], [57, 33, 62, 19], [65, 31, 70, 17], [73, 32, 80, 19], [80, 34, 89, 23], [86, 38, 95, 32], [46, 44, 46, 28]].forEach(function (k, j) { S.line([[k[0], k[1]], [(k[0] + k[2]) / 2 - 2, (k[1] + k[3]) / 2], [k[2], k[3]]], j % 2 ? C[0] : C[4], 1); S.line([[k[0] + 3, k[1] - 1], [(k[0] + k[2]) / 2 + 1, (k[1] + k[3]) / 2], [k[2] + 3, k[3] + 2]], C[3], 1); });
    else {
      [[-22, 9, -30, 30], [-14, 7, -23, 24], [-6, 8, -9, 22], [5, 8, 7, 22], [13, 7, 20, 22], [20, 10, 28, 30]].forEach(function (k, j) { var x = hub[0], y = hub[1]; S.line([[x + k[0] * .15, y], [x + k[0] * .8, y + k[1]], [Math.max(38, Math.min(99, x + k[2])), y + k[3]]], C[j % 3 ? 1 : 0], 1, .8, dm); });
      // 머릿결 윤기: 가닥을 따라 끊어진 띠
      for (i = 0; i < 9; i++) { var ang = -1.25 + i * .3, sx = hub[0] + Math.sin(ang) * 27, sy = hub[1] + 23 - Math.cos(ang) * 6 - Math.abs(ang) * 3, dx = Math.sin(ang) * 1.1; if (sx < 40 || sx > 97) continue; for (var g2 = 0; g2 < (i % 3 === 1 ? 7 : 4); g2++) { S.px(sx + dx * g2, sy + g2, C[3], dm); S.px(sx + 1 + dx * g2, sy + g2, C[3], dm); if (i % 2) S.px(sx + 2 + dx * g2, sy + g2 + 1, C[3], dm); } }
      if (st === 'part55') S.line([[hub[0], hub[1] - 2], [hub[0], hub[1] + 6]], C[0], 1);
    }
    // 앞으로 내린 머리
    if (len === 'long' && !T) { lock(S, C, [41, 52, 28, 96, 44, 142, 12], { open: 2, ink: .1 }); lock(S, C, [97, 52, 112, 100, 97, 152, 14], { open: 2, ink: .1 }); S.line([[38, 84], [34, 108], [48, 146]], C[4], 1); } else if (len === 'bob' && !T) { lock(S, C, [41, 52, 25, 82, 45, 104, 11], { open: 2, ink: .1 }); lock(S, C, [97, 52, 113, 84, 93, 107, 12], { open: 2, ink: .1 }); }
    if (T === 'ponyLo') { tailB(97, 88, 6, 62, 17); ribbon(97, 90); } if (T === 'braid') braid(); if (T === 'ponyHi') ribbon(92, 22); if (T === 'tailUp') { ribbon(42, 27); ribbon(95, 27); } if (T === 'side') ribbon(97, 44); if (T === 'sideMini') ribbon(96, 33); if (T === 'tailDown') { ribbon(42, 84); ribbon(96, 84); }
    function braid() { var n = tl > 100 ? 8 : tl > 60 ? 6 : 4; lock(S, C, [95, 62, 102, 78, 98, 94, 13], { open: 2 }); for (var j = 0; j < n; j++) { var y = 86 + j * 9, x = 99 + Math.sin(j * .5) * 3, w = 8.5 - j * .45; [[1, C[1]], [-1, C[2]]].forEach(function (d) { var p = [[x - d[0] * 2, y - 3], [x + d[0] * w, y - 1], [x + d[0] * (w - 1), y + 6], [x - d[0] * 3, y + 11]]; S.fill(p, d[1]); S.line(p.concat([p[0]]), C[4], 1); S.line([[x + d[0] * 2, y + 1], [x + d[0] * (w - 3), y + 3]], d[0] < 0 ? C[3] : C[0], 1); }); } ribbon(99 + Math.sin(n * .5) * 3, 86 + n * 9 + 2); }
    // 흩날리는 잔머리
    (slick ? [[88, 20, 96, 20, 102, 27]] : [[74, 13, 86, 7, 101, 17], [97, 32, 106, 38, 107, 52], [99, 54, 106, 66, 102, 80], [40, 32, 32, 40, 31, 52], [37, 60, 32, 72, 36, 84], [60, 14, 50, 14, 42, 21]]).forEach(function (k) { S.line([[k[0], k[1]], [k[2], k[3]], [k[4], k[5]]], C[4], 1, .6); });
    if (ch.extra === 'horn') { var hn = [[49, 22], [47, 10], [51, 0], [57, 8], [60, 18]]; S.fill(hn, '#e3b344'); S.fill([[54, 4], [57, 9], [60, 18], [55, 20], [55, 10]], '#a9721f'); S.line(hn, INK, 1); S.line([[48, 14], [53, 15], [58, 13]], '#8a5a18', 1); S.line([[48, 9], [52, 10], [56, 8]], '#8a5a18', 1); }
    return S.done();
  }
  /* 액자 안의 밤 풍경. 진영마다 대나무 · 매화 · 솔가지 · 눈 */
  function scene(S, hs) {
    var c = hs ? hs.color : '#8a84a0', id = hs ? hs.id : '', a = mix(c, '#171228', .74), b = mix(c, '#2a2244', .5), d = mix(c, '#0f0b1c', .84), l = mix(c, '#fff6e8', .62), x, y, i; if (id === 'baek') { a = '#3d4358'; b = '#5f6a84'; d = '#2b2f42'; l = '#e9edf4'; }
    for (y = 0; y < HT; y++) for (x = 0; x < W; x++) { var t = y / HT * 4, f = t - Math.floor(t), k = Math.floor(t) + (f > [[.2, .7], [.95, .45]][y & 1][x & 1] ? 1 : 0); S.px(x, y, mix(a, b, Math.min(4, k) / 4)); }
    for (y = -24; y <= 24; y++) for (x = -24; x <= 24; x++) { var r = Math.hypot(x, y); if (r < 20 || r < 24 && (x + y) % 2 === 0) S.px(112 + x, 32 + y, mix(b, l, .55)); }
    for (x = 0; x < W; x++) { var e = 104 + Math.round(Math.pow(Math.abs(x - 20) / 20, 1.6) * -2.2); for (y = Math.max(70, e); y < Math.max(70, e) + 14; y++) S.px(x, y, (x % 5 === 0) ? a : d); } for (y = 96; y < HT; y++) for (x = 0; x < W; x++) if (x % 34 < 4 && y > 112) S.px(x, y, d);
    if (id === 'cheong' || !id) [[8, .05], [20, -.04], [131, -.05]].forEach(function (p, j) { S.line([[p[0], 160], [p[0] + 160 * p[1], 0]], d, 3); for (i = 0; i < 6; i++) { y = 14 + i * 25 + j * 8; x = p[0] + (160 - y) * p[1]; S.line([[x - 2, y], [x + 2, y]], b, 1); [[-13, 9], [-9, 14], [12, 8], [8, 14]].forEach(function (q, n) { if ((n + i + j) % 3) S.fill([[x, y, 1], [x + q[0] * .6, y + q[1] * .3], [x + q[0], y + q[1], 1], [x + q[0] * .4, y + q[1] * .7]], d); }); } });
    if (id === 'ju') { S.line([[-2, 52], [14, 34], [34, 22], [52, 4]], d, 4, 1); S.line([[142, 84], [126, 66], [122, 52]], d, 3, 1); S.line([[14, 34], [10, 16]], d, 2, 1); [[10, 20], [22, 30], [34, 20], [6, 44], [44, 12], [124, 64], [133, 76], [120, 52], [18, 74], [130, 14]].forEach(function (p) { [[0, -2], [2, 0], [1, 2], [-1, 2], [-2, 0]].forEach(function (q) { S.px(p[0] + q[0], p[1] + q[1], l); S.px(p[0] + q[0] * .5, p[1] + q[1] * .5, l); }); S.px(p[0], p[1], c); }); }
    if (id === 'baek') [[-4, 30, 34, 20], [-4, 66, 24, 60], [144, 70, 116, 62]].forEach(function (p) { S.line([[p[0], p[1]], [p[2], p[3]]], d, 3, 1); for (i = 0; i < 12; i++) { x = p[0] + (p[2] - p[0]) * i / 11; y = p[1] + (p[3] - p[1]) * i / 11; S.line([[x, y], [x + (i % 2 ? 5 : -2), y - 8]], d, 1); S.line([[x, y], [x + (i % 2 ? 2 : 6), y - 6]], d, 1); S.px(x, y - 6, l); } });
    if (id === 'hyeon') for (i = 0; i < 46; i++) { x = (i * 53 + 17) % W; y = (i * 37 + 5) % HT; S.px(x, y, l); if (i % 3 === 0) { S.px(x + 1, y, l); S.px(x, y + 1, l); S.px(x + 1, y + 1, l); } }
  }

  H.portrait = function (ch, face, o) { o = o || {}; var k = 'bust' + (face || 'o') + (o.bare ? 1 : 0); return ch.hb[k] || (ch.hb[k] = bust(ch, face || 'o', o)); };
  H.portraitBack = function (house) { var S = new Sheet(); scene(S, H.HOUSES[house]); return S.done(); };
})(window.HD);
