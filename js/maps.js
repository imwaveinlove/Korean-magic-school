/* 지도: 바닥 그림(paint) · 소품(props) · 막힌 곳(solids) · 나가는 곳(exits) */
(function (H) {
  'use strict';
  var A = H.art, M = H.maps = {}, cache = {};
  var G = A.GRASS, F = A.field;
  function px(c, x, y, w, h, k) { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), w, h); }
  /* 박석 길: 가장자리는 풀이 파고들어 들쭉날쭉하다 */
  function stone(c, x, y, w, h, seed) {
    var T = ['#cfc5b0', '#c0b59e', '#d9d0bd', '#b5a992'], M = '#8d826e';
    F(c, x - 3, y - 3, w + 6, h + 6, function (X, Y) {
      var e = Math.min(X - x, x + w - 1 - X, Y - y, y + h - 1 - Y) + A.noise(X / 7, Y / 7, seed) * 7 - 3.5; if (e < 0) return null; if (e < 1.2) return '#6f7355';
      var row = Math.floor((Y - y + 40) / 9), wob = A.hash(row, seed, 1) * 13 | 0, k = X - x + wob, col = Math.floor(k / 13), fy = (Y - y + 40) % 9, fx = ((k % 13) + 13) % 13;
      if (fy === 0 || fx === 0) return M; var t = T[A.hash(col, row, seed) * 4 | 0]; if (fy === 1 || fx === 1) return '#e8e0cf'; if (fy === 8 || fx === 12) return '#a3977f'; return A.hash(X, Y, 3) > .95 ? '#a99d87' : t;
    });
  }
  function sand(c, x, y, w, h) { F(c, x - 3, y - 3, w + 6, h + 6, function (X, Y) { var e = Math.min(X - x, x + w - 1 - X, Y - y, y + h - 1 - Y) + A.noise(X / 8, Y / 8, 6) * 6 - 3; if (e < 0) return null; if (e < 1.5) return '#a08457'; return A.tone(['#cfb27c', '#dbc391', '#e6d3a4'], X, Y, 8, 14); }); px(c, x + 10, y + h / 2, w - 20, 1, '#f7ecd0'); for (var i = 0; i < 26; i++) { var k = A.hash(i, 1, 2), q = A.hash(i, 2, 2); px(c, x + 8 + k * (w - 20), y + 8 + q * (h - 16), 4, 1, '#b99a66'); } }
  function water(c, cx, cy, rx, ry, seed) {   // 물가 돌 · 얕은 물 · 깊은 물
    F(c, cx - rx - 8, cy - ry - 7, rx * 2 + 16, ry * 2 + 15, function (X, Y) { var dx = (X - cx) / rx, dy = (Y - cy) / ry, d = Math.sqrt(dx * dx + dy * dy) + (A.noise(X / 12, Y / 12, seed) - .5) * .22; if (d > 1.1) return null; if (d > .97) { var k = A.hash(X >> 2, Y >> 2, seed); return (X & 3) === 0 || (Y & 3) === 3 ? '#4c4a55' : k > .5 ? '#a9a6ad' : '#8a8791'; } if (d > .9) return '#1f4c63'; return A.tone(d > .68 ? ['#3f94a8', '#4fa9b8'] : ['#256c8c', '#2f7f9c', '#3a8fa9'], X, Y, seed, 12); });
  }
  function lily(c, x, y, f) { A.blob(function (X, Y, w, h, k) { px(c, X, Y, w, h, k); }, x, y, 5, 3, '#1f5a44'); A.blob(function (X, Y, w, h, k) { px(c, X, Y, w, h, k); }, x, y - 1, 4, 2, '#5fae62'); px(c, x, y - 1, 5, 1, '#2f7f9c'); if (f) { px(c, x - 3, y - 5, 6, 3, '#e85f92'); px(c, x - 2, y - 7, 4, 3, '#ffb3cd'); px(c, x - 1, y - 5, 2, 1, '#ffe08a'); } }
  function floor(c, w, h, a, b, line, y0) {   // 마루널: 널마다 빛깔과 나뭇결이 다르다
    var m = H.mix, T = [a, b, m(a, line, .22), m(a, '#fff2d0', .14)];
    F(c, 0, y0 || 0, w, h - (y0 || 0), function (X, Y) { var row = Y / 12 | 0, off = A.hash(row, 1, 5) * 70 | 0, col = (X + off) / 62 | 0, fy = Y % 12, fx = (X + off) % 62; if (fy === 11) return line; if (fx === 0) return line; var t = T[A.hash(row, col, 9) * 4 | 0]; if (fy === 0) return m(t, '#fff2d0', .25); if ((fx === 3 || fx === 59) && fy === 5) return line; return A.noise(X / 16 + col * 7, Y * .8, row) > .72 ? m(t, line, .3) : t; });
    c.fillStyle = 'rgba(40,20,25,.28)'; c.fillRect(0, 50, w, 5); c.fillStyle = 'rgba(40,20,25,.14)'; c.fillRect(0, 55, w, 5); c.fillRect(0, 50, 5, h); c.fillRect(w - 5, 50, 5, h);
  }
  function room(c, w, h, acc) {   // 실내 벽
    c.fillStyle = '#231c26'; c.fillRect(0, 0, w, 50); F(c, 0, 8, w, 34, function (X, Y) { return A.tone(['#ddcfb2', '#e6dabf', '#eee4cc'], X, Y, 5, 22); }); c.fillStyle = 'rgba(50,25,30,.22)'; c.fillRect(0, 8, w, 3); c.fillStyle = '#a5694a'; c.fillRect(0, 42, w, 6); c.fillStyle = '#c98a62'; c.fillRect(0, 42, w, 1); c.fillStyle = '#6d3b28'; c.fillRect(0, 48, w, 2);
    c.fillStyle = '#1f5a4c'; c.fillRect(0, 0, w, 8); for (var x = 2; x < w; x += 10) { c.fillStyle = acc; c.fillRect(x, 3, 6, 3); c.fillStyle = '#fff2d0'; c.fillRect(x + 2, 4, 2, 1); c.fillStyle = '#e07a4a'; c.fillRect(x + 7, 4, 2, 1); }
    for (x = 0; x <= w; x += 64) { var q = Math.min(x, w - 6); c.fillStyle = '#5c2a20'; c.fillRect(q, 0, 7, 49); c.fillStyle = '#8f4030'; c.fillRect(q + 1, 0, 3, 49); c.fillStyle = '#c06a4c'; c.fillRect(q + 1, 0, 1, 49); c.fillStyle = '#b9b2a6'; c.fillRect(q - 1, 46, 9, 4); }
    wins(w).forEach(function (X) { c.fillStyle = '#5c3424'; c.fillRect(X - 1, 12, 36, 27); c.fillStyle = '#a5694a'; c.fillRect(X, 13, 34, 25); c.fillStyle = '#fbeed0'; c.fillRect(X + 1, 14, 32, 23); lattice(c, X); c.fillStyle = '#c98a62'; c.fillRect(X - 2, 38, 38, 2); });
  }
  function wins(w) { var a = []; for (var x = 18; x < w - 40; x += 64) a.push(x); return a; }
  function lattice(c, x) { c.fillStyle = '#b98a5a'; for (var i = 0; i <= 32; i += 4) if (i < 13 || i > 19) c.fillRect(x + 1 + i, 14, 1, 23); for (i = 0; i < 23; i += 6) c.fillRect(x + 1, 14 + i, 32, 1); c.fillRect(x + 12, 18, 10, 1); c.fillRect(x + 12, 32, 10, 1); }
  /* 창밖의 낮과 밤, 마루에 드는 볕 */
  function daylight(w, h) {
    var ray = A.cv(w, h, function (r, c) { c.fillStyle = 'rgba(255,240,190,.17)'; wins(w).forEach(function (X) { for (var y = 0; y < 62; y++) { if (y % 15 === 0) continue; c.fillRect(X + 6 + (y * .5 | 0), 58 + y, 12, 1); c.fillRect(X + 20 + (y * .5 | 0), 58 + y, 12, 1); } }); });
    var dark = A.cv(w, 50, function (r, c) { wins(w).forEach(function (X, i) { r(X + 1, 14, 32, 23, '#1d2a5c'); r(X + 1, 28, 32, 9, '#2b3a72'); for (var k = 0; k < 6; k++) r(X + 3 + A.hash(i, k, 1) * 28, 15 + A.hash(i, k, 2) * 12, 1, 1, '#fff6d0'); lattice(c, X); }); });
    return function (c) { c.drawImage(H.S && H.S.night ? dark : ray, 0, 0); };
  }
  function P(img, x, y, solid, extra) { var f = Array.isArray(img) ? img : null; return Object.assign({ img: f ? f[0] : img, frames: f, x: x, y: y, solid: solid }, extra || {}); }
  function sol(w, h) { return [w, h]; }   // 발치 기준 막힌 폭·높이
  function interior(o) {
    var w = o.w || 288, h = o.h || 208, dl = daylight(w, h);
    return { w: w, h: h, indoor: true, light: 1, paint: function (c) { (o.floor || function () { floor(c, w, h, '#c08a58', '#b9824f', '#8e5f39'); })(c, w, h); room(c, w, h, o.acc || '#e0b354'); if (o.paint) o.paint(c, w, h); c.fillStyle = '#5a3a22'; c.fillRect(w / 2 - 20, h - 8, 40, 8); c.fillStyle = '#ffe9b0'; c.fillRect(w / 2 - 18, h - 6, 36, 6); }, anim: function (c, t) { dl(c); if (o.anim) o.anim(c, t, w, h); }, over: o.over, props: o.props || [], solids: [[0, 0, w, 52]], exits: [{ x: w / 2 - 20, y: h - 9, w: 40, h: 12, to: 'yard', at: o.out }], spawn: [w / 2, h - 22], lights: o.lights || [[w / 2, h / 2, 190]] };
  }
  function img(c, i, x, y) { c.drawImage(i, Math.round(x - i.ax), Math.round(y - i.ay)); }
  function smoke(c, t, x, y, k) { for (var i = 0; i < 5; i++) { var a = (t * .35 + i / 5) % 1, s = 2 + a * 5 | 0; c.fillStyle = 'rgba(' + (k || '240,240,245') + ',' + (.42 * (1 - a)).toFixed(2) + ')'; c.fillRect(Math.round(x + Math.sin(t + i * 2) * 2 + a * 9), Math.round(y - a * 30), s, s); } }
  function shimmer(c, t, cx, cy, rx, ry) { for (var i = 0; i < 16; i++) { var y = (A.hash(i, 1, 6) - .5) * 1.6, x = (A.hash(i, 2, 6) - .5) * 1.5, p = Math.sin(t * 1.4 + i * 1.9); if (x * x + y * y > .62 || p < 0) continue; c.fillStyle = p > .7 ? '#c9eef5' : '#6fc0cf'; c.fillRect(Math.round(cx + x * rx + p * 2), Math.round(cy + y * ry), 3 + p * 4 | 0, 1); } }

  /* 사방신과 계절: 동 봄 · 남 여름 · 서 가을 · 북 겨울 */
  function season(x, y) { var u = (x - 440) / 440, v = (y - 385) / 380; return Math.abs(u) > Math.abs(v) ? (u > 0 ? 'spring' : 'autumn') : v > 0 ? 'summer' : 'winter'; }
  function softSeason(X, Y) { var n = (A.noise(X / 46, Y / 46, 31) - .5) * 120 + (A.noise(X / 9, Y / 9, 32) - .5) * 26 + (A.bay(X, Y) - .5) * 26; return season(X + n, Y - n * .6); }
  var TILE = { cheong: ['#17384f', '#23566f', '#337891', '#6fb3c4'], ju: ['#4a1d24', '#743036', '#97464a', '#cf8074'], baek: ['#59616f', '#7f8998', '#a4aebb', '#dbe2ea'], hyeon: ['#1c1a38', '#2d2b55', '#444177', '#827fb8'], jade: ['#1d453d', '#2d665a', '#438674', '#86bfa8'], plum: ['#38233f', '#583a60', '#785382', '#b08cb8'], gold: ['#4a3218', '#765126', '#9b6f35', '#d8ac62'] };

  var defs = {
    alley: function () {
      var w = 520, h = 262, pr = [P(A.city(w), 0, 150, null)];
      [60, 250, 450].forEach(function (x) { pr.push(P(A.lantern(), x, 172, sol(8, 5), { lamp: 70 })); });
      pr.push(P(A.pole(), 168, 166, sol(8, 5)), P(A.pole(), 354, 166, sol(8, 5)), P(A.vending(), 208, 166, sol(24, 8), { lamp: 46 }), P(A.moped(), 320, 180, sol(34, 7)), P(A.crate(), 104, 168, sol(22, 8)), P(A.crate(), 122, 174, sol(22, 8)), P(A.plant(), 476, 170, sol(12, 6)), P(A.plant(), 412, 168, sol(12, 6)));
      return { name: '종로 뒷골목', wet: function (x, y) { return y > 184 && y < 246 ? .3 : 0; }, w: w, h: h, night: true, spawn: [70, 205], paint: function (c) {
        for (var y = 0; y < 150; y += 3) px(c, 0, y, w, 3, H.mix('#141a44', '#5a3f7c', y / 150));
        for (var i = 0; i < 90; i++) px(c, A.hash(i, 1, 1) * w, A.hash(i, 2, 1) * 90, 1, 1, i % 5 ? '#aab4e8' : '#ffffff');
        A.blob(function (X, Y, W, Q, k) { px(c, X, Y, W, Q, k); }, 268, 18, 12, 12, '#fff2c8'); A.blob(function (X, Y, W, Q, k) { px(c, X, Y, W, Q, k); }, 264, 15, 4, 3, '#e8d6a0');
        for (var x = 0; x < w; x++) { var t = 104 - Math.sin(x / 70) * 16 - Math.sin(x / 23) * 4; px(c, x, t, 1, 60, '#232650'); }
        px(c, 97, 34, 2, 62, '#191b3c'); px(c, 92, 52, 12, 8, '#191b3c'); px(c, 94, 54, 8, 2, '#ffdf94'); px(c, 97, 32, 2, 2, '#ff5f6f');
        F(c, 0, 150, w, 34, function (X, Y) { var r = (Y - 150) / 8 | 0, k = X + (r % 2) * 8; if (Y > 180) return Y === 181 ? '#a7abc4' : '#454860'; return k % 16 === 0 || (Y - 150) % 8 === 7 ? '#4b4e64' : A.hash(k >> 4, r, 4) > .7 ? '#7a7e98' : A.hash(k >> 4, r, 4) > .3 ? '#696d87' : '#5f637c'; });
        F(c, 0, 184, w, 62, function (X, Y) { var p = A.noise(X / 34, Y / 9, 14); if (p > .7) return p > .73 ? '#3d4a78' : '#2f3658'; return A.tone(['#262838', '#2c2e41', '#34374b'], X, Y, 3, 9); });
        for (x = 10; x < w; x += 40) { px(c, x, 214, 20, 2, '#cfae50'); px(c, x + 6, 214, 3, 1, '#2c2e41'); }
        F(c, 0, 246, w, 16, function (X, Y) { return X % 18 === 0 || Y === 253 ? '#4b4e64' : Y === 246 ? '#a7abc4' : '#666a84'; });
        [[28, '255,95,143'], [84, '79,214,255'], [140, '255,210,63'], [206, '140,255,154'], [270, '255,95,143'], [330, '79,214,255'], [382, '255,210,63'], [434, '140,255,154'], [492, '255,95,143']].forEach(function (q) { for (var j = 0; j < 40; j++) { c.fillStyle = 'rgba(' + q[1] + ',' + (.2 * (1 - j / 40)).toFixed(3) + ')'; var ww = 24 - (A.hash(j, q[0], 1) * 12 | 0); c.fillRect(q[0] - ww / 2, 186 + j, ww, 1); } });
        px(c, 268, 228, 14, 9, '#1c1e2c'); for (x = 270; x < 281; x += 3) px(c, x, 229, 1, 7, '#5a5d74');
      }, over: function (c, t) { c.fillStyle = '#12121f'; for (var x = 0; x < w; x++) { var a = x < 168 ? (x + 18) / 186 : x < 354 ? (x - 168) / 186 : (x - 354) / 186; c.fillRect(x, Math.round(34 + Math.sin(a * 3.14) * 14), 1, 1); c.fillRect(x, Math.round(46 + Math.sin(a * 3.14) * 18), 1, 1); } smoke(c, t, 275, 230); }, props: pr, solids: [[0, 0, w, 152], [0, 250, w, 12]], exits: [], lights: [[60, 140, 60], [250, 140, 60], [450, 140, 90], [160, 160, 60], [350, 160, 60]] };
    },
    yard: function () {
      var w = 880, h = 760, pr = [], solids = [], X = w / 2;
      function b(img, x, y, dw, bh) { pr.push(P(img, x, y, null, { shade: dw })); solids.push([x - dw / 2, y - bh, dw, bh]); }
      var bw = 132;
      // 북
      b(A.hanok({ w: 150, body: 42, acc: '#7a6ff0', sign: '玄武齋', tile: TILE.hyeon, snow: 1, base: '#6b6890' }), X, 168, 160, 46);
      b(A.tower({ w: bw, body: 40, acc: '#d1a045', sign: '書庫', tile: TILE.gold, base: '#a8764c' }), 178, 178, 142, 44);
      b(A.hanok({ w: bw, body: 40, acc: '#c24a3a', sign: '符籍堂', tile: TILE.plum, base: '#a0607a' }), 702, 178, 142, 44);
      // 서 · 동
      b(A.hanok({ w: bw, body: 40, acc: '#eef2f6', sign: '白虎齋', tile: TILE.baek, base: '#a9adb8', wall: '#f3efe6' }), 128, 372, 142, 44);
      b(A.hanok({ w: bw, body: 40, acc: '#2f9be6', sign: '靑龍齋', tile: TILE.cheong, base: '#5f93a4' }), 752, 372, 142, 44);
      // 남
      b(A.hanok({ w: bw, body: 40, acc: '#7fe0b4', sign: '藥房', tile: TILE.jade, base: '#7ba58c' }), 178, 590, 142, 44);
      b(A.hanok({ w: 150, body: 42, acc: '#ea4a32', sign: '朱雀齋', tile: TILE.ju, base: '#c4704c' }), X, 566, 160, 46);
      b(A.thatch({ w: bw, body: 40, acc: '#f0c65a', sign: '食堂' }), 702, 590, 142, 44);
      b(A.gate(), X, 722, 0, 0); solids.push([X - 42, 706, 22, 16], [X + 20, 706, 24, 16], [X - 20, 712, 40, 12]);
      // 담
      [[0, X - 52], [X + 52, w]].forEach(function (s) { pr.push(P(A.wall(s[1] - s[0]), s[0], 722, null)); solids.push([s[0], 706, s[1] - s[0], 16]); });
      [[0, 268], [330, w]].forEach(function (s) { pr.push(P(A.wall(s[1] - s[0]), s[0], 74, null)); solids.push([s[0], 0, s[1] - s[0], 74]); });
      solids.push([0, 0, 10, h], [w - 10, 0, 10, h], [0, 726, w, 40]);
      pr.push(P(A.altar(), X, 372, null, { flat: true })); solids.push([X - 14, 358, 28, 24]);
      // 계절 나무
      function tree(k, x, y, s) { pr.push(P(A.tree(k, s || 0), x, y, sol(12, 8))); }
      [['snowpine', 268, 272, 0], ['snowpine', 398, 262, 1], ['snowpine', 340, 122, 2], ['snowpine', 560, 126, 0], ['snowpine', 588, 136, 1], ['snowpine', 262, 116, 1], ['snowpine', 484, 266, 2], ['snowpine', 36, 128, 0],
        ['blossom', 618, 262, 0], ['blossom', 652, 316, 1], ['blossom', 842, 262, 1], ['blossom', 604, 330, 2], ['blossom', 846, 176, 0], ['blossom', 846, 520, 0],
        ['ginkgo', 262, 330, 0], ['maple', 40, 264, 1], ['ginkgo', 34, 424, 1], ['maple', 78, 470, 2], ['maple', 202, 470, 0], ['ginkgo', 36, 520, 2], ['maple', 36, 196, 0], ['ginkgo', 76, 226, 0],
        ['myrtle', 618, 470, 0], ['green', 36, 690, 1], ['myrtle', 96, 694, 2], ['green', 300, 690, 0], ['myrtle', 250, 694, 1], ['myrtle', 580, 690, 1], ['green', 640, 694, 2], ['green', 780, 690, 0], ['myrtle', 846, 690, 2], ['green', 846, 620, 1], ['willow', 266, 488, 0], ['green', 36, 610, 2]
      ].forEach(function (k) { tree(k[0], k[1], k[2], k[3]); });
      [[366, 300], [514, 300], [366, 446], [514, 446], [402, 640], [478, 640], [402, 212], [478, 212]].forEach(function (p) { pr.push(P(A.stoneLamp(), p[0], p[1], sol(12, 6), { lamp: 62 })); });
      // 기숙사마다 깃발
      [['cheong', '龍', 670, 392], ['cheong', '龍', 834, 392], ['ju', '雀', 352, 580], ['ju', '雀', 528, 580], ['baek', '虎', 46, 392], ['baek', '虎', 208, 398], ['hyeon', '玄', 352, 184], ['hyeon', '玄', 528, 184]].forEach(function (k) { var hs = H.HOUSES[k[0]]; pr.push(P(A.banner(hs.color, hs.dark, k[1]), k[2], k[3], sol(8, 4))); });
      pr.push(P(A.jars(), 806, 590, sol(40, 8)), P(A.jars(), 612, 588, sol(40, 8)), P(A.crate(), 800, 608, sol(22, 8)), P(A.stall(), 318, 612, sol(56, 16)), P(A.sign('뒷산'), 352, 104, sol(10, 5)));
      // 겨울 뜰 · 봄 뜰 · 여름 뜰 · 가을 뜰
      pr.push(P(A.pagoda(), 316, 296, sol(30, 12)), P(A.snowman(), 350, 326, sol(16, 6)), P(A.swing(), 566, 306, sol(44, 5)), P(A.pavilion(), 578, 544, sol(74, 20)), P(A.herbs(), 84, 602, sol(42, 8)), P(A.herbs(), 88, 640, sol(42, 8)), P(A.bench(), 122, 446, sol(48, 14)), P(A.leafpile(), 160, 500, sol(26, 6)), P(A.leafpile(), 60, 340, null), P(A.target(), 676, 418, sol(22, 6)), P(A.target(), 812, 418, sol(22, 6)), P(A.rack(), 756, 414, sol(38, 6)));
      [['blossom', 640, 390, 1], ['azalea', 520, 470, 1], ['azalea', 404, 470, 2], ['green', 358, 660, 0], ['green', 522, 660, 1], ['azalea', 150, 660, 0], ['azalea', 730, 660, 1], ['snow', 392, 128, 0], ['snow', 500, 128, 1], ['snow', 430, 280, 2], ['maple', 110, 540, 1], ['ginkgo', 196, 540, 2], ['blossom', 786, 300, 2], ['blossom', 690, 260, 0]].forEach(function (k) { pr.push(P(A.bush(k[0], k[3]), k[1], k[2], sol(22, 7))); });
      solids.push([282, 500, 62, 42], [274, 508, 78, 26]);   // 연못
      return { name: '서천학당 마당', w: w, h: h, spawn: [X, 640], outdoor: true, seasonAt: season, paint: function (c) {
        F(c, 0, 0, w, h, function (x, y) { return A.tone(G[softSeason(x, y)], x, y, 7, 26); });
        for (var i = 0; i < 2600; i++) { var x = A.hash(i, 1, 1) * w | 0, y = A.hash(i, 2, 1) * h | 0, k = season(x, y), z = A.hash(i, 3, 1); if (k === 'winter') { if (z > .6) { px(c, x, y, 2, 1, '#8fa9c0'); px(c, x + 1, y - 2, 1, 2, '#7a9a86'); } else px(c, x, y, 3, 1, '#ffffff'); } else { var d = { spring: ['#4f8a4e', '#b5dc8c'], summer: ['#2f6f45', '#93cf78'], autumn: ['#86692f', '#ecd98c'] }[k]; px(c, x, y, 1, 2, d[0]); px(c, x + 2, y - 1, 1, 3, d[1]); px(c, x + 4, y, 1, 2, d[0]); if (z > .82) { var f = { spring: ['#ffd9e6', '#fff4d8', '#c9d8ff'], summer: ['#fff4d8', '#ffe08a', '#ff9fc0'], autumn: ['#e07a4a', '#f5cf4f', '#fff4d8'] }[k][i % 3]; px(c, x + 6, y, 3, 1, f); px(c, x + 7, y - 1, 1, 3, f); px(c, x + 7, y, 1, 1, '#e0a030'); } } }
        stone(c, X - 22, 566, 44, 150, 3); stone(c, 120, 354, 640, 36, 4); stone(c, X - 22, 168, 44, 400, 5); stone(c, 160, 196, 560, 28, 6); stone(c, 160, 606, 560, 28, 7); stone(c, 283, 40, 34, 170, 8);
        [[178, 178], [702, 178], [178, 590], [702, 590]].forEach(function (p, i) { stone(c, p[0] - 16, p[1], 32, 30, 10 + i); });
        stone(c, 220, 224, 26, 130, 20); stone(c, 634, 224, 26, 130, 21); stone(c, 220, 390, 26, 216, 22); stone(c, 634, 390, 26, 216, 23);
        sand(c, 668, 420, 150, 92);   // 수련터
        water(c, 313, 521, 40, 24, 5); [[292, 516, 1], [330, 512, 0], [322, 532, 1], [300, 532, 0], [342, 524, 1]].forEach(function (p) { lily(c, p[0], p[1], p[2]); });
        for (var j = 0; j < 6; j++) { A.blob(function (a, b, W, Q, k) { px(c, a, b, W, Q, k); }, 578 + (j % 2 ? 3 : -3), 552 + j * 9, 7, 3, '#8f8b86'); A.blob(function (a, b, W, Q, k) { px(c, a, b, W, Q, k); }, 578 + (j % 2 ? 3 : -3), 551 + j * 9, 6, 2, '#cfc8bb'); }
        // 길 위에 내려앉은 눈 · 꽃잎 · 낙엽
        F(c, 0, 0, w, h, function (x, y) { if (y > 330 || season(x, y) !== 'winter') return null; var n = A.noise(x / 13, y / 9, 51) + (A.bay(x, y) - .5) * .06; return n > .68 ? (n > .72 ? '#f5f9fc' : '#cbd9e5') : null; });
        for (i = 0; i < 1500; i++) { x = A.hash(i, 5, 1) * w | 0; y = A.hash(i, 6, 1) * h | 0; k = season(x, y); z = A.hash(i, 7, 1); if (k === 'spring') px(c, x, y, 2, 1, z > .5 ? '#ffd9e6' : '#f3aecb'); else if (k === 'autumn') { px(c, x, y, 2, 2, ['#cf4a2e', '#ea7440', '#f5cf4f', '#c08a1f'][z * 4 | 0]); px(c, x + 2, y + 1, 1, 1, '#7a4a22'); } }
      }, anim: function (c, t) { shimmer(c, t, 313, 521, 36, 20); var a = t * .5; px(c, 313 + Math.cos(a) * 22, 522 + Math.sin(a) * 9, 5, 2, '#f0703c'); px(c, 313 + Math.cos(a) * 22 + 1, 522 + Math.sin(a) * 9, 2, 1, '#fff'); px(c, 313 - Math.cos(a * .8) * 18, 521 + Math.sin(a * .8) * 11, 4, 2, '#fff2e0'); },
      over: function (c, t) { smoke(c, t, 751, 496); for (var i = 0; i < 5; i++) { var a = t * .5 + i * 1.2566, x = 702 + Math.cos(a) * 62, y = 84 + Math.sin(a) * 9 + Math.sin(t * 2 + i) * 2; if (Math.sin(a) < -.2) continue; px(c, x - 4, y - 7, 8, 14, '#231c26'); px(c, x - 3, y - 6, 6, 12, '#ffdf7a'); px(c, x - 1, y - 5, 2, 10, '#c0392b'); px(c, x - 3, y - 2, 6, 1, '#c0392b'); } if (!H.S.night) for (i = 0; i < 6; i++) { x = 560 + i * 47 + Math.sin(t * .6 + i * 2) * 34; y = 300 + (i * 67) % 250 + Math.cos(t * .8 + i) * 20; var f = (t * 9 + i | 0) % 2; px(c, x - (f ? 2 : 1), y, f ? 2 : 1, 2, i % 2 ? '#ffffff' : '#ffe08a'); px(c, x + 1, y, f ? 2 : 1, 2, i % 2 ? '#ffffff' : '#ffe08a'); } },
      props: pr, solids: solids, exits: [
        { x: 283, y: 30, w: 34, h: 22, to: 'hill', at: [560, 590] },
        { x: 692, y: 170, w: 22, h: 12, to: 'class', door: 1 }, { x: 168, y: 170, w: 22, h: 12, to: 'library', door: 1 }, { x: 168, y: 582, w: 22, h: 12, to: 'clinic', door: 1 }, { x: 692, y: 582, w: 22, h: 12, to: 'dining', door: 1 },
        { x: X - 11, y: 160, w: 22, h: 12, to: 'dorm', house: 'hyeon', door: 1 }, { x: 118, y: 364, w: 22, h: 12, to: 'dorm', house: 'baek', door: 1 }, { x: 742, y: 364, w: 22, h: 12, to: 'dorm', house: 'cheong', door: 1 }, { x: X - 11, y: 558, w: 22, h: 12, to: 'dorm', house: 'ju', door: 1 }
      ], labels: [[715, 418, '수련터']] };
    },
    class: function () {
      var pr = []; for (var y = 0; y < 2; y++) for (var x = 0; x < 2; x++) pr.push(P(A.desk(), 48 + x * 192, 118 + y * 40, sol(32, 8)), P(A.pad(['#c24a3a', '#2f7fd0', '#e0b354', '#7a6ff0'][y * 2 + x]), 48 + x * 192, 132 + y * 40, null));
      pr.push(P(A.shelf(4), 28, 74, sol(48, 20)), P(A.shelf(8), 260, 74, sol(48, 20)), P(A.candle(), 76, 74, sol(8, 5)), P(A.candle(), 212, 74, sol(8, 5)), P(A.books(1), 18, 192, sol(16, 6)), P(A.books(3), 270, 192, sol(16, 6)), P(A.armillary(), 244, 196, sol(18, 6)), P(A.moonjar(), 44, 194, sol(18, 6)));
      return Object.assign(interior({ acc: '#c24a3a', out: [702, 196], props: pr, floor: function (c, w, h) { floor(c, w, h, '#a87050', '#9e6748', '#70452f'); }, paint: function (c) {
        px(c, 82, 9, 124, 34, '#231c26'); px(c, 83, 10, 122, 32, '#2c4a44'); px(c, 83, 10, 122, 2, '#3f665e'); A.han(c, '木火土金水', 144, 20, '#f3e9cf', 12); px(c, 96, 30, 96, 1, '#9fc0b4'); [0, 1, 2, 3, 4].forEach(function (i) { px(c, 100 + i * 21, 33, 5, 5, ['#6bd08a', '#ff8a6a', '#f0c65a', '#dfe6ee', '#7fa8ff'][i]); }); px(c, 83, 42, 122, 2, '#a5694a');
        A.circle(c, 144, 142, 54, '#e9c070'); A.hang(['#ffdf7a', '#ffdf7a', '#ff9f8a', '#ffdf7a'])(c, 4, 8, 60); A.hang(['#ffdf7a', '#9fd0ff', '#ffdf7a', '#ffdf7a'])(c, 224, 8, 60);
      }, over: function (c, t) { for (var i = 0; i < 6; i++) { var a = t * .7 + i * 1.047, x = 144 + Math.cos(a) * 66, y = 128 + Math.sin(a) * 34 + Math.sin(t * 2 + i) * 3; px(c, x - 3, y - 6, 7, 12, 'rgba(60,20,20,.5)'); px(c, x - 3, y - 7, 6, 12, '#ffdf7a'); px(c, x - 1, y - 5, 2, 8, '#c0392b'); px(c, x - 2, y - 3, 4, 1, '#c0392b'); } } }), { name: '부적당' });
    },
    library: function () {
      var pr = []; [[36, 74], [90, 74], [198, 74], [252, 74], [60, 136], [228, 136]].forEach(function (p, i) { pr.push(P(A.shelf(i + 11), p[0], p[1], sol(48, 20))); });
      pr.push(P(A.desk(), 144, 104, sol(32, 8)), P(A.shelf(41), 30, 200, sol(48, 14)), P(A.shelf(43), 258, 200, sol(48, 14)), P(A.armillary(), 210, 196, sol(18, 6)), P(A.books(0), 74, 196, sol(16, 6)), P(A.books(2), 118, 92, sol(16, 5)), P(A.books(4), 268, 148, sol(16, 6)), P(A.candle(), 170, 90, sol(6, 4)), P(A.pad('#d1a045'), 96, 168, null), P(A.pad('#6a558f'), 192, 168, null));
      return Object.assign(interior({ acc: '#d1a045', out: [178, 196], props: pr, floor: function (c, w, h) { floor(c, w, h, '#7d5342', '#744b3b', '#4e3126'); A.rug(c, 96, 112, 96, 62, '#5a2f4a', '#7a4562', '#d1a045'); }, paint: function (c) {
        var r = function (x, y, w, h, k) { px(c, x, y, w, h, k); }; A.blob(r, 144, 26, 18, 17, '#231c26'); A.blob(r, 144, 26, 17, 16, '#a5694a'); A.blob(r, 144, 26, 14, 13, '#26346e'); A.blob(r, 149, 22, 6, 6, '#fff2c8'); r(136, 30, 1, 1, '#fff'); r(139, 19, 1, 1, '#fff'); r(134, 24, 1, 1, '#fff'); r(130, 25, 28, 1, '#8a5436'); r(144, 13, 1, 26, '#8a5436');
        A.blob(r, 144, 143, 16, 10, '#d1a045'); A.blob(r, 144, 143, 14, 8, '#5a2f4a'); A.han(c, '書', 144, 144, '#ffe9b0', 12);
      }, over: function (c, t) { [[112, 118, 0], [176, 122, 2], [204, 100, 4], [86, 104, 5]].forEach(function (b, i) { var x = b[0] + Math.cos(t * .5 + b[2]) * 9, y = b[1] - 22 + Math.sin(t * 1.3 + b[2]) * 5, f = (t * 3 + i | 0) % 2; px(c, x - 6, y - 4, 13, 8, '#231c26'); px(c, x - 5, y - 3 + f, 5, 5, '#fbf2dc'); px(c, x + 1, y - 3 + f, 5, 5, '#fbf2dc'); px(c, x - 4, y - 1 + f, 3, 1, '#8a7a62'); px(c, x + 2, y - 1 + f, 3, 1, '#8a7a62'); px(c, x - 5, y + 3, 11, 1, ['#a34434', '#34638f', '#4b7a5b', '#6a558f'][i]); }); } }), { name: '서고' });
    },
    clinic: function () {
      return Object.assign(interior({ acc: '#7fe0b4', out: [178, 608], props: [P(A.drawers(), 50, 74, sol(64, 20)), P(A.drawers(), 238, 74, sol(64, 20)), P(A.cauldron(), 144, 100, sol(30, 12)), P(A.bed('#8fd0b8'), 40, 160, sol(32, 34)), P(A.bed('#8fb8e0'), 248, 160, sol(32, 34)), P(A.plant(), 14, 196, sol(12, 6)), P(A.plant(), 274, 196, sol(12, 6)), P(A.herbs(), 50, 198, sol(42, 8)), P(A.jars(), 232, 198, sol(40, 8)), P(A.candle(), 106, 72, sol(6, 4)), P(A.candle(), 182, 72, sol(6, 4))], floor: function (c, w, h) { floor(c, w, h, '#d9c08c', '#d3b981', '#ad9058'); A.rug(c, 100, 108, 88, 62, '#2f6b5a', '#4f9a80', '#d8f0dc'); }, paint: function (c) { A.hang(['#6f9f4a', '#c9a03c', '#8b5fa0', '#4f8a5c', '#c4573c', '#6f9f4a', '#c9a03c'])(c, 92, 8, 104); A.han(c, '藥', 144, 146, '#d8f0dc', 12); }, over: function (c, t) { smoke(c, t, 142, 88, '170,240,205'); } }), { name: '약방' });
    },
    dining: function () {
      var pr = [P(A.table(), 76, 118, sol(54, 12)), P(A.table(), 212, 118, sol(54, 12)), P(A.table(), 76, 160, sol(54, 12)), P(A.table(), 212, 160, sol(54, 12)), P(A.kitchen(), 58, 78, sol(92, 18)), P(A.jars(), 246, 72, sol(40, 8)), P(A.crate(), 206, 72, sol(22, 8)), P(A.jars(), 34, 198, sol(40, 8)), P(A.crate(), 262, 198, sol(22, 8)), P(A.plant(), 236, 198, sol(12, 6))];
      [76, 212].forEach(function (x) { [130, 172].forEach(function (y) { pr.push(P(A.pad('#c24a5a'), x - 14, y, null), P(A.pad('#4f7fb0'), x + 14, y, null)); }); });
      return Object.assign(interior({ acc: '#f0c65a', out: [702, 608], props: pr, floor: function (c, w, h) { floor(c, w, h, '#c98f58', '#c0864f', '#94613a'); A.rug(c, 118, 108, 52, 74, '#8a3a34', '#b5564a', '#f0c65a'); }, paint: function (c) { [150, 176].forEach(function (x, i) { img(c, A.scroll(['#d8443a', '#3f9a5c'][i], ['食', '福'][i]), x, 43); }); }, over: function (c, t) { [[27, 60], [58, 60], [89, 60]].forEach(function (p, i) { smoke(c, t + i, p[0], p[1]); }); [30, 110, 178, 258].forEach(function (x, i) { var y = 6 + Math.sin(t + i) * 1; px(c, x, 0, 1, y, '#3a2a2a'); px(c, x - 5, y, 11, 12, '#231c26'); px(c, x - 4, y + 1, 9, 10, i % 2 ? '#f0a03c' : '#e2553c'); px(c, x - 1, y + 2, 3, 8, '#ffe9a8'); }); } }), { name: '식당' });
    },
    dorm: function (hid) {
      var hs = H.HOUSES[hid] || H.HOUSES.cheong, out = { hyeon: [440, 186], baek: [128, 390], cheong: [752, 390], ju: [440, 586] }[hs.id], ch = { hyeon: '玄', baek: '虎', cheong: '龍', ju: '雀' }[hs.id], hc = hs.color === '#eef2f6' ? '#b9c4d0' : hs.color;
      return Object.assign(interior({ acc: hs.color, out: out, props: [P(A.bed(hc), 40, 104, sol(32, 34), { id: 'bed' }), P(A.mirror(), 84, 72, sol(20, 8), { id: 'mirror' }), P(A.desk(), 236, 84, sol(32, 8)), P(A.pad(hc), 236, 98, null), P(A.bed(H.mix(hc, '#ffffff', .4)), 262, 168, sol(32, 34)), P(A.chest(hc), 34, 200, sol(44, 12)), P(A.books(2), 68, 198, sol(16, 6)), P(A.candle(), 212, 84, sol(6, 4))], floor: function (c, w, h) { floor(c, w, h, '#e0c48a', '#dabd80', '#b7975c'); A.rug(c, 92, 104, 104, 66, hs.dark, hc, hs.light); var r = function (x, y, W, Q, k) { px(c, x, y, W, Q, k); }; A.blob(r, 144, 137, 20, 14, hs.dark); A.blob(r, 144, 137, 18, 12, hs.light); A.han(c, ch, 144, 138, hs.dark, 12); }, paint: function (c) { [68, 218].forEach(function (x) { img(c, A.scroll(hc, ch), x, 44); }); for (var i = 0; i < 9; i++) { var X = 100 + i * 11, Y = 9 + Math.round(Math.sin(i / 8 * 3.14) * 4); for (var k = 0; k < 6; k++) px(c, X + k / 2, Y + k, 7 - k, 1, i % 2 ? hc : '#fff2d0'); } } }), { name: hs.dorm });
    },
    hill: function () {
      var w = 720, h = 640, pr = [], q = A.rng(77), solids = [[0, 0, w, 40], [0, 0, 20, h], [w - 20, 0, 20, h], [0, h - 16, 540, 16], [580, h - 16, 140, 16]];
      var clear = [[560, 590, 60], [560, 470, 80], [360, 440, 90], [180, 390, 90], [190, 250, 80], [360, 190, 120], [540, 280, 70], [470, 200, 60]], PT = [[560, 660], [560, 470], [360, 440], [180, 390], [190, 250], [360, 190], [540, 280]];
      function toPath(X, Y) { var m = 1e9; for (var i = 0; i < PT.length - 1; i++) { var a = PT[i], b = PT[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((X - a[0]) * dx + (Y - a[1]) * dy) / (dx * dx + dy * dy))), ex = X - a[0] - dx * t, ey = Y - a[1] - dy * t; m = Math.min(m, ex * ex + ey * ey); } return Math.sqrt(m); }
      function bank(X) { return 325 + Math.sin(X / 34) * 5; }
      function inWater(X, Y) { return X < 404 && Math.abs(Y - bank(X)) < 13 || Math.pow((X - 436) / 56, 2) + Math.pow((Y - 332) / 28, 2) < 1.15; }
      for (var y = 60; y < h - 10; y += 26) for (var x = 24; x < w - 10; x += 25) {
        var X = x + (q() * 16 | 0), Y = y + (q() * 14 | 0), z = q(), wood = A.noise(x / 90, y / 90, 9);
        if (clear.some(function (k) { var dx = X - k[0], dy = (Y - k[1]) * 1.15; return dx * dx + dy * dy < k[2] * k[2]; }) || toPath(X, Y) < 36 || inWater(X, Y - 4) || inWater(X, Y - 14)) continue;
        if (wood > .5 ? z < .82 : z < .3) pr.push(P(A.bamboo(x * y % 97 + 1), X, Y, sol(20, 12))); else if (z < .92) pr.push(P(A.tree(wood < .33 ? 'maple' : z > .72 ? 'dusk' : z > .5 ? 'pine' : 'green', X), X, Y, sol(16, 12))); else pr.push(P(A.bush('green', X % 3), X, Y, sol(22, 10)));
      }
      pr.push(P(A.dangsan(), 312, 128, sol(40, 12)), P(A.well(), 360, 160, sol(38, 14), { id: 'well' }), P(A.stele(), 420, 168, sol(18, 8), { id: 'stele' }), P(A.rock(), 262, 170, sol(22, 8)), P(A.rock(), 150, 420, sol(22, 8)), P(A.rock(), 600, 430, sol(22, 8)));
      pr.push(P(A.jangseung(0), 526, 606, sol(14, 6)), P(A.jangseung(1), 596, 606, sol(14, 6)), P(A.cairn(), 284, 206, sol(18, 6)), P(A.cairn(), 446, 212, sol(18, 6)), P(A.cairn(), 122, 372, sol(18, 6)));
      [[528, 560], [592, 500], [420, 474], [230, 420], [236, 250], [310, 230], [410, 230]].forEach(function (p) { pr.push(P(A.stoneLamp(), p[0], p[1], sol(12, 6), { lamp: 58 })); });
      for (var i = 0; i < 60; i++) { X = 30 + A.hash(i, 1, 8) * (w - 60) | 0; Y = 70 + A.hash(i, 2, 8) * (h - 110) | 0; if (toPath(X, Y) < 20 || inWater(X, Y) || Math.hypot(X - 360, (Y - 185) * 1.6) < 80) continue; pr.push(P(i % 4 ? A.fern(i % 3) : A.shroom(), X, Y, null)); }
      solids.push([20, 316, 146, 18], [206, 316, 190, 18], [390, 314, 92, 36]);   // 개울과 웅덩이 (가운데는 나무다리)
      return { name: '뒷산 대숲', w: w, h: h, outdoor: true, spawn: [560, 590], paint: function (c) {
        F(c, 0, 0, w, h, function (x, y) { var d = toPath(x, y) + (A.noise(x / 11, y / 11, 3) - .5) * 13, r = Math.pow((x - 360) / 78, 2) + Math.pow((y - 188) / 40, 2) + (A.noise(x / 9, y / 9, 4) - .5) * .35; if (d < 13 || r < 1) return A.tone(['#a98f63', '#b89f70', '#c7b080', '#d2bd8f'], x, y, 12, 16); if (d < 15.5 || r < 1.1) return '#7c6a45'; return d < 34 ? A.tone(['#5a8f55', '#6ba05c', '#7fb268'], x, y, 7, 20) : A.tone(G.forest, x, y, 7, 24); });
        F(c, 0, 296, 500, 72, function (x, y) { var e = x < 410 ? 1 - Math.abs(y - bank(x)) / 13 : -1, p = 1 - (Math.pow((x - 436) / 56, 2) + Math.pow((y - 332) / 28, 2)); e = Math.max(e, p) + (A.noise(x / 8, y / 8, 2) - .5) * .2; if (e < 0) return null; if (e < .16) return A.hash(x >> 2, y >> 2, 3) > .5 ? '#9a97a0' : '#6f6c78'; if (e < .24) return '#1c4a5c'; return A.tone(['#28708a', '#33839a', '#459bac'], x, y, 5, 11); });
        px(c, 164, 308, 44, 36, '#231c26'); for (var i = 0; i < 9; i++) { px(c, 165, 309 + i * 4, 42, 3, i % 2 ? '#a5764a' : '#b98656'); px(c, 165, 312 + i * 4, 42, 1, '#6d4634'); } px(c, 164, 306, 3, 40, '#7d5636'); px(c, 205, 306, 3, 40, '#7d5636');
        for (i = 0; i < 1100; i++) { var x = A.hash(i, 1, 2) * w, y = A.hash(i, 2, 2) * h, z = A.hash(i, 3, 2); if (inWater(x, y)) continue; px(c, x, y, z > .5 ? 3 : 1, z > .5 ? 1 : 3, z > .8 ? '#c79a4a' : z > .5 ? '#8fb56a' : '#2f5f42'); }
        lily(c, 420, 326, 1); lily(c, 452, 338, 0); lily(c, 440, 322, 1);
      }, anim: function (c, t) { shimmer(c, t, 436, 332, 46, 20); for (var i = 0; i < 22; i++) { var x = (i * 19 + t * 14) % 390, y = bank(x) + (A.hash(i, 1, 7) - .5) * 12; if (x > 160 && x < 210) continue; px(c, x, y, 5, 1, '#8fd0dc'); } },
      over: function (c, t, cx, cy, vw, vh) { if (H.S.night) { for (var i = 0; i < 4; i++) { c.fillStyle = 'rgba(190,205,240,.06)'; var y = cy + vh * (.25 + i * .2) + Math.sin(t * .3 + i) * 8; for (var k = 0; k < 5; k++) c.fillRect(cx + ((t * (5 + i) + k * 130 + i * 50) % (vw + 160)) - 150, y + k % 3 * 4, 130, 12); } } else for (i = 0; i < 6; i++) { var X = 80 + i * 118; c.fillStyle = 'rgba(255,246,190,' + (.07 + Math.sin(t * .5 + i * 1.7) * .035).toFixed(3) + ')'; for (y = 0; y < 230; y += 2) c.fillRect(X - y * .45 | 0, i % 2 * 210 + 40 + y, 26, 2); } },
      props: pr, solids: solids, exits: [{ x: 540, y: 624, w: 40, h: 16, to: 'yard', at: [300, 92] }], arena: clear };
    },
    under: function () {
      var w = 400, h = 330, pr = []; [[60, 110], [340, 110], [60, 260], [340, 260], [130, 90], [270, 90]].forEach(function (p) { pr.push(P(A.desk(), p[0], p[1], sol(32, 8))); }); pr.push(P(A.shelf(31), 34, 74, sol(48, 20)), P(A.shelf(33), 366, 74, sol(48, 20)), P(A.books(1), 88, 74, sol(16, 6)), P(A.books(3), 308, 74, sol(16, 6)), P(A.books(2), 30, 304, sol(16, 6)), P(A.moonjar(), 366, 306, sol(18, 6))); [[200, 70], [40, 180], [360, 180]].forEach(function (p) { pr.push(P(A.stoneLamp(), p[0], p[1], sol(12, 6), { lamp: 80 })); });
      return { name: '우물 밑 옛 교실', wet: function () { return .22; }, w: w, h: h, night: true, spawn: [200, 236], paint: function (c) {
        floor(c, w, h, '#4a4058', '#443a52', '#2d2538'); room(c, w, h, '#7a6ff0'); c.fillStyle = 'rgba(30,20,60,.5)'; c.fillRect(0, 0, w, 50);
        F(c, 0, 50, w, h - 50, function (x, y) { var n = A.noise(x / 30, y / 18, 8); return n > .74 ? (n > .77 ? '#2b4f78' : '#5f7fae') : n < .16 ? '#352b45' : null; });   // 고인 물과 꺼진 마루
        A.circle(c, 200, 180, 84, '#8f7a4a', '#17111d');
        for (var i = 0; i < 9; i++) { var x = 20 + i * 45, n = 24 + A.hash(i, 1, 1) * 46; for (var y = 0; y < n; y++) px(c, x + Math.sin(y / 9 + i) * 5, y, y < n / 2 ? 3 : 2, 1, y % 5 ? '#3f5a48' : '#6b8f64'); }   // 벽을 타고 내려온 뿌리
        for (i = 0; i < 40; i++) { x = A.hash(i, 4, 4) * w; y = 60 + A.hash(i, 5, 4) * (h - 70); px(c, x, y, 6, 4, '#b9ad92'); px(c, x + 1, y + 1, 4, 1, '#6d6456'); }
      }, anim: function (c, t) { c.globalAlpha = .25 + Math.sin(t * 1.6) * .15; for (var a = 0; a < 6.283; a += .02) px(c, 200 + Math.cos(a) * 84, 180 + Math.sin(a) * 52, 2, 1, '#b7a8ff'); c.globalAlpha = 1; }, over: function (c, t) { for (var i = 0; i < 14; i++) { var y = h - ((t * 9 + i * 41) % (h - 40)); px(c, 20 + i * 27 + Math.sin(t + i) * 7, y, 4, 5, i % 3 ? '#cfc4a8' : '#a9b8ff'); } }, props: pr, solids: [[0, 0, w, 52], [0, 0, 6, h], [w - 6, 0, 6, h], [0, h - 6, w, 6]], exits: [], lights: [[200, 180, 150]] };
    }
  };
  H.getMap = function (id, arg) {
    var k = id + (arg || ''); if (cache[k]) return cache[k];
    var m = defs[id](arg); m.id = id;
    m.bg = A.cv(m.w, m.h, function (r, c) { m.paint(c); });
    if (m.outdoor) { var bc = m.bg.getContext('2d'), blk = A.cv(m.w, m.h, function (r) {   // 바닥 그림자
      m.props.forEach(function (p) { if (p.flat) return; if (p.shade) { for (var i = 0; i < 12; i++) r(p.x - p.shade / 2 + 4 + i, p.y - 26 + i * 3, p.shade, 3, '#1b2340'); } else if (p.solid && p.img.height > 18) A.blob(r, Math.round(p.x + 5), Math.round(p.y), Math.round(Math.min(p.img.width * .42, 34)), Math.round(Math.min(p.img.width * .13, 9)), '#1b2340'); });
    }); bc.globalAlpha = .26; bc.drawImage(blk, 0, 0); bc.globalAlpha = 1; }
    m.props.forEach(function (p) { if (p.solid) m.solids.push([p.x - p.solid[0] / 2, p.y - p.solid[1], p.solid[0], p.solid[1]]); if (p.flat) m.bg.getContext('2d').drawImage(p.img, p.x - p.img.ax, p.y - p.img.ay); });
    return cache[k] = m;
  };
  /* 기숙사에 들여놓은 가구 */
  H.FURN = {
    screen: { name: '일월 병풍', price: 60, img: A.screen, x: 144, y: 74, solid: [62, 6] },
    moonjar: { name: '달항아리', price: 40, img: A.moonjar, x: 200, y: 72, solid: [18, 6] },
    bonsai: { name: '소나무 분재', price: 35, img: A.bonsai, x: 268, y: 76, solid: [18, 6] },
    cushion: { name: '고양이 방석', price: 45, img: A.cushion, x: 168, y: 146 },
    lantern: { name: '청사초롱', price: 30, img: A.lantern, x: 16, y: 164, lamp: 70, solid: [6, 4] }
  };
})(window.HD);
