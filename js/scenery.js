/* 배경 도트 2: 사계절 나무 · 바닥 결 · 계절 소품 · 실내 살림. art.js 다음에 읽는다. */
(function (H) {
  'use strict';
  var A = H.art, cv = A.cv, blob = A.blob, O = '#231c26';
  function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function hash(x, y, s) { var n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }
  function noise(x, y, s) { var a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (hash(a, b, s) * (1 - u) + hash(a + 1, b, s) * u) * (1 - v) + (hash(a, b + 1, s) * (1 - u) + hash(a + 1, b + 1, s) * u) * v; }
  A.noise = noise; A.hash = hash;
  var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  A.bay = function (x, y) { return BAY[(y & 3) * 4 + (x & 3)] / 16; };
  /* 바닥을 한 점씩 칠한다. pick(x, y, n) 이 색(#rrggbb)이나 null(그대로 둠)을 돌려준다 */
  var memo = {};
  A.field = function (c, x0, y0, w, h, pick) {
    var im = c.getImageData(x0, y0, w, h), d = im.data, i = 0;
    for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++, i += 4) { var k = pick(x, y); if (!k) continue; var q = memo[k] || (memo[k] = rgb(k)); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255; }
    c.putImageData(im, x0, y0);
  };
  A.tone = function (pal, x, y, s, scale) { var n = noise(x / scale, y / scale, s) * .7 + noise(x / (scale * .3), y / (scale * .3), s + 5) * .3; var k = (n - .22) / .56 * pal.length + (A.bay(x, y) - .5) * .7; return pal[Math.max(0, Math.min(pal.length - 1, k | 0))]; };
  A.GRASS = {
    spring: ['#5f9a58', '#6fab61', '#82bb6b', '#97c979'], summer: ['#3f8450', '#4c9656', '#5ea75c', '#76b865'],
    autumn: ['#a08444', '#b3954c', '#c4a656', '#d2b765'], winter: ['#b9c9d8', '#cfdce6', '#e2ebf1', '#f3f7fa'], forest: ['#35664a', '#3f7550', '#4c8456', '#5f9560']
  };

  // ── 나무 ──
  /* 잎 덩어리마다 왼쪽 위에서 빛이 드는 음영. pal: 외곽 · 그늘 · 중간 · 밝음 · 반짝 */
  function leaves(r, q, list, pal) {
    list.forEach(function (e) { blob(r, e[0], e[1], e[2] + 1, e[3] + 1, pal[0]); });
    list.forEach(function (e) {
      for (var y = -e[3]; y <= e[3]; y++) { var w = Math.round(e[2] * Math.sqrt(1 - y * y / ((e[3] + .3) * (e[3] + .3)))); for (var x = -w; x <= w; x++) { var l = -x / e[2] * .45 - y / e[3] * .75 + (q() - .5) * .75; if (Math.abs(x) === w && q() > .8) continue; r(e[0] + x, e[1] + y, 1, 1, pal[l > .72 ? 4 : l > .22 ? 3 : l > -.4 ? 2 : 1]); } }
    });
  }
  A.leaves = leaves;
  function trunk(r, x, y0, y1, w, t) { t = t || ['#3c241f', '#6d4636', '#96674c']; r(x - 1, y0, w + 2, y1 - y0, O); r(x, y0, w, y1 - y0, t[1]); r(x, y0, 1, y1 - y0, t[2]); r(x + w - 2, y0, 2, y1 - y0, t[0]); for (var y = y0 + 3; y < y1; y += 5) r(x + 2, y, 2, 1, t[0]); r(x - 4, y1 - 3, w + 8, 4, O); r(x - 3, y1 - 3, w + 6, 3, t[1]); r(x - 3, y1 - 3, 3, 1, t[2]); }
  var PAL = {
    blossom: ['#7a3a5c', '#d47fa6', '#efa9c6', '#fbd0e0', '#fff3f8'], maple: ['#5a1c1e', '#a5322a', '#cf4a2e', '#ea7440', '#ffb066'],
    ginkgo: ['#6b4a14', '#c08a1f', '#e0ad30', '#f5cf4f', '#fff0a0'], green: ['#173a2c', '#2c6a45', '#418653', '#62a661', '#9ccf7e'],
    myrtle: ['#1c3f2c', '#337048', '#4c9154', '#e85f92', '#ffb3cd'], dusk: ['#132f2d', '#1f5145', '#2f6b52', '#46865d', '#74aa6e'], snow: ['#3b5570', '#9fb8cf', '#c9d9e6', '#eaf2f7', '#ffffff']
  };
  function round(pal, s) {
    var q = A.rng(s * 77 + 5), W = 68, j = function (n) { return (q() - .5) * n | 0; };
    return cv(W, 78, function (r) { trunk(r, 31, 44, 77, 7); r(23, 44, 9, 3, '#6d4636'); r(39, 47, 8, 3, '#6d4636'); leaves(r, q, [[34 + j(6), 16, 17, 12], [17 + j(4), 28 + j(4), 14, 11], [51 + j(4), 28 + j(4), 13, 11], [34 + j(8), 36, 20, 12]], pal); }, 34, 75);
  }
  var pool = {};
  function once(k, f) { return pool[k] || (pool[k] = f()); }
  A.tree = function (kind, s) { s = (s | 0) % 3; return once(kind + s, function () { return kind === 'pine' || kind === 'snowpine' ? conifer(kind === 'snowpine', s) : kind === 'willow' ? willow(s) : round(PAL[kind], s + 1); }); };
  A.blossom = function (s) { return A.tree('blossom', s); };
  function conifer(snow, s) {   // 층층이 퍼진 소나무
    var q = A.rng(s * 31 + 9);
    return cv(62, 84, function (r) {
      var b = 28 + s * 2; trunk(r, b, 26, 83, 6, ['#4a261e', '#8a4c34', '#b87450']); r(b - 9, 48, 10, 3, '#8a4c34'); r(b + 5, 40, 10, 3, '#8a4c34');
      var L = [[30, 12, 14, 7], [15, 27, 14, 6], [45, 25, 14, 6], [30, 33, 19, 7], [14, 47, 13, 6], [48, 43, 12, 6]];
      leaves(r, q, L, PAL.dusk);
      if (snow) L.forEach(function (e) { for (var x = -e[2] + 2; x <= e[2] - 2; x++) { var t = Math.round(e[3] * Math.sqrt(1 - x * x / (e[2] * e[2]))), d = 2 + (q() * 3 | 0); r(e[0] + x, e[1] - t, 1, d, '#f5f9fc'); r(e[0] + x, e[1] - t + d, 1, 1, '#b9cde0'); } });
    }, 31, 81);
  }
  function willow(s) { var q = A.rng(s + 40); return cv(74, 82, function (r) { trunk(r, 34, 28, 81, 7); leaves(r, q, [[37, 16, 24, 13], [20, 24, 15, 10], [54, 24, 15, 10]], PAL.green); for (var x = 5; x < 70; x += 3) { var n = 18 + q() * 26 | 0, y0 = 24 + Math.abs(x - 37) * .15 | 0; for (var y = 0; y < n; y++) if (q() > .12) r(x + Math.round(Math.sin(y / 7 + x) * 1), y0 + y, 1, 1, ['#62a661', '#8cc474', '#418653'][(x + y / 6 | 0) % 3]); } }, 37, 79); }
  A.dangsan = function () {   // 오색 천을 두른 당산나무
    var q = A.rng(12); return cv(150, 132, function (r) {
      for (var i = 0; i < 9; i++) r(56 - i, 122 + (i / 2 | 0), 40 + i * 2, 2, O);
      r(60, 60, 32, 68, O); r(61, 60, 30, 67, '#6b4735'); r(61, 60, 5, 67, '#93674a'); r(82, 60, 9, 67, '#472c26'); for (i = 0; i < 22; i++) r(64 + q() * 22 | 0, 64 + q() * 58 | 0, 2, 5, '#472c26');
      r(34, 62, 30, 6, '#6b4735'); r(88, 58, 32, 6, '#472c26');
      leaves(r, q, [[75, 24, 34, 20], [36, 38, 28, 18], [114, 38, 28, 18], [22, 56, 20, 13], [128, 56, 20, 13], [75, 50, 40, 18]], PAL.green);
      r(58, 88, 36, 5, O); r(59, 89, 34, 3, '#e8d9a8'); ['#d8443a', '#2f7fd0', '#f0c65a', '#ffffff', '#3f9a5c', '#d8443a', '#2f7fd0'].forEach(function (k, n) { r(59 + n * 5, 92, 4, 14 + n % 3 * 3, k); r(62 + n * 5, 92, 1, 14 + n % 3 * 3, '#00000033'); });
    }, 76, 126);
  };
  A.bush = function (k, s) { return once('bush' + k + s, function () { var q = A.rng(s * 9 + 2); return cv(30, 22, function (r) { leaves(r, q, [[9, 13, 7, 6], [21, 13, 7, 6], [15, 10, 9, 8]], PAL[k === 'azalea' ? 'myrtle' : k] || PAL.green); }, 15, 20); }); };
  A.fern = function (s) { return once('fern' + s % 3, function () { var q = A.rng(s + 3); return cv(18, 14, function (r) { for (var i = 0; i < 7; i++) { var a = -2.9 + i * .45; for (var d = 0; d < 8; d++) r(9 + Math.cos(a) * d | 0, 13 + Math.sin(a) * d + d * d * .05 | 0, 2, 1, ['#2c6a45', '#4c9154', '#7dbb68'][(i + d) % 3]); } }, 9, 13); }); };
  A.shroom = function () { return cv(14, 11, function (r) { r(3, 5, 3, 6, '#efe6d0'); r(0, 2, 9, 4, O); r(1, 1, 7, 4, '#c9443c'); r(2, 2, 2, 1, '#fff'); r(6, 3, 1, 1, '#fff'); r(10, 7, 2, 4, '#efe6d0'); r(8, 5, 6, 3, '#d9813c'); }, 7, 10); };

  // ── 마당 소품 ──
  A.banner = function (col, dark, ch) { return [0, 1, 2, 3].map(function (f) { return cv(30, 62, function (r, c) { r(4, 0, 3, 62, O); r(5, 1, 1, 60, '#b98a5a'); r(3, 0, 5, 3, '#f0c65a'); for (var x = 0; x < 21; x++) { var y = 5 + Math.round(Math.sin(x / 4 - f * 1.57) * x / 11); r(7 + x, y - 1, 1, 27, O); r(7 + x, y, 1, 25, x % 7 === 6 ? dark : col); r(7 + x, y, 1, 2, '#f0c65a'); r(7 + x, y + 23, 1, 2, '#f0c65a'); } A.han(c, ch, 17, 18, col === '#eef2f6' ? '#2b2b38' : '#ffffff', 12); }, 5, 60); }); };
  A.pagoda = function () { return cv(34, 62, function (r) { r(2, 54, 30, 8, O); r(3, 55, 28, 6, '#a29c94'); [[4, 44, 26], [6, 31, 22], [9, 19, 16]].forEach(function (k) { r(k[0] + 3, k[1] - 1, k[2] - 6, 12, O); r(k[0] + 4, k[1], k[2] - 8, 10, '#c5bfb4'); r(k[0] + 4, k[1], 2, 10, '#dfdad0'); r(17 - 2, k[1] + 3, 4, 6, '#5f5a58'); r(k[0] - 1, k[1] - 5, k[2] + 2, 5, O); r(k[0], k[1] - 4, k[2], 3, '#aba59c'); r(k[0], k[1] - 5, k[2], 2, '#ffffff'); }); r(15, 5, 4, 10, O); r(16, 6, 2, 8, '#c5bfb4'); r(14, 3, 6, 3, '#e6e2d9'); }, 17, 60); };
  A.snowman = function () { return cv(22, 30, function (r) { blob(r, 11, 21, 9, 8, '#7f97b0'); blob(r, 11, 21, 8, 7, '#f2f7fb'); blob(r, 11, 9, 7, 6, '#7f97b0'); blob(r, 11, 9, 6, 5, '#ffffff'); r(8, 8, 2, 2, O); r(13, 8, 2, 2, O); r(10, 11, 3, 1, '#e8843c'); r(5, 14, 13, 3, '#5a4fc0'); r(14, 16, 3, 6, '#7a6ff0'); r(3, 3, 17, 2, O); r(7, 0, 9, 4, O); r(8, 1, 7, 2, '#3a3448'); }, 11, 28); };
  A.pavilion = function () {   // 정자
    return cv(86, 78, function (r) {
      r(8, 62, 70, 12, O); r(9, 63, 68, 4, '#c48a5c'); r(9, 67, 68, 5, '#8a5436'); [12, 36, 48, 70].forEach(function (x) { r(x, 72, 5, 6, '#a8a49c'); });
      r(12, 30, 62, 32, '#4a3b46'); r(14, 34, 58, 26, '#6f6470');
      [10, 30, 52, 72].forEach(function (x) { r(x, 28, 5, 36, O); r(x + 1, 28, 3, 36, '#a34c36'); r(x + 1, 28, 1, 36, '#d07a55'); });
      r(9, 52, 68, 2, '#c48a5c'); for (var x = 12; x < 74; x += 5) r(x, 54, 1, 8, '#c48a5c');
      r(10, 27, 66, 5, '#1f5a4c'); for (x = 13; x < 72; x += 7) { r(x, 29, 4, 2, '#f0c65a'); r(x + 5, 29, 1, 2, '#e07a4a'); }
      for (x = 0; x < 86; x++) { var t = Math.abs(x + .5 - 43) / 43, y0 = 4 + Math.round(t * 15), y1 = 27 - Math.round(Math.pow(t, 3) * 7); if (y0 > y1 - 3) y0 = y1 - 3; r(x, y0, 1, y1 - y0, x % 4 === 0 ? '#1f4a4a' : x % 4 === 2 ? '#4f8f87' : '#32686a'); r(x, y0 - 1, 1, 1, O); r(x, y1, 1, 1, '#8fc0b6'); r(x, y1 + 1, 1, 1, O); }
      r(40, 0, 6, 6, O); r(41, 1, 4, 4, '#f0c65a');
    }, 43, 75);
  };
  A.swing = function () { return [0, 1, 0, -1].map(function (f) { return cv(50, 66, function (r) { [5, 41].forEach(function (x) { r(x, 4, 5, 62, O); r(x + 1, 4, 3, 61, '#8a5436'); r(x + 1, 4, 1, 61, '#b5774e'); }); r(2, 2, 47, 5, O); r(3, 3, 45, 3, '#a5694a'); for (var y = 7; y < 50; y++) { var k = Math.round(f * (y - 7) / 16); r(17 + k, y, 1, 1, '#e8d9a8'); r(32 + k, y, 1, 1, '#e8d9a8'); } r(14 + f * 3, 50, 22, 4, O); r(15 + f * 3, 51, 20, 2, '#d8443a'); }, 25, 64); }); };
  A.target = function () { return cv(28, 36, function (r) { r(4, 22, 3, 14, O); r(21, 22, 3, 14, O); blob(r, 14, 14, 13, 13, O); [[12, '#f4ead0'], [9, '#2f7fd0'], [6, '#d8443a'], [2, '#f0c65a']].forEach(function (k) { blob(r, 14, 14, k[0], k[0], k[1]); }); r(16, 10, 9, 1, '#5c3a28'); r(24, 9, 3, 3, '#fff'); }, 14, 34); };
  A.rack = function () { return cv(44, 38, function (r) { r(2, 14, 40, 4, O); r(3, 15, 38, 2, '#a5694a'); r(4, 12, 3, 26, O); r(37, 12, 3, 26, O); r(2, 30, 40, 3, '#6d4634'); ['#c9d4de', '#d8443a', '#c9d4de', '#2f7fd0'].forEach(function (k, i) { var x = 11 + i * 7; r(x, 4, 2, 30, '#c48a5c'); r(x - 1, 0, 4, 8, O); r(x, 1, 2, 6, k); }); }, 22, 36); };
  A.herbs = function () { return cv(46, 32, function (r) { [3, 40].forEach(function (x) { r(x, 6, 3, 26, '#6d4634'); }); r(1, 5, 44, 2, O); [['#6f9f4a', 6], ['#c9a03c', 14], ['#8b5fa0', 22], ['#4f8a5c', 30], ['#c4573c', 37]].forEach(function (k) { r(k[1], 7, 1, 4, '#e8d9a8'); r(k[1] - 2, 11, 5, 9, O); r(k[1] - 1, 11, 3, 8, k[0]); r(k[1] - 1, 12, 1, 3, '#ffffff66'); }); r(8, 25, 30, 6, O); r(9, 26, 28, 4, '#d9b56c'); for (var x = 10; x < 36; x += 3) r(x, 26, 2, 2, x % 2 ? '#9c5a34' : '#7da552'); }, 23, 30); };
  A.bench = function () { return cv(50, 24, function (r) { r(0, 4, 50, 14, O); r(1, 5, 48, 10, '#b98050'); for (var x = 1; x < 48; x += 8) r(x + 7, 5, 1, 10, '#8a5a36'); r(1, 5, 48, 1, '#dcab78'); r(1, 15, 48, 2, '#7a4a30'); [4, 42].forEach(function (x) { r(x, 17, 4, 7, O); }); r(10, 2, 14, 7, O); r(11, 3, 12, 5, '#f3e4c0'); r(13, 4, 3, 2, '#e07a4a'); r(18, 4, 3, 2, '#8fbf6a'); r(33, 3, 6, 6, O); r(34, 4, 4, 4, '#5f9fbf'); }, 25, 22); };
  A.leafpile = function () { var q = A.rng(6); return cv(34, 16, function (r) { leaves(r, q, [[10, 11, 8, 4], [24, 11, 8, 4], [17, 8, 10, 6]], PAL.maple); for (var i = 0; i < 14; i++) r(q() * 32 | 0, 6 + q() * 9 | 0, 2, 1, '#f5cf4f'); }, 17, 14); };
  A.jangseung = function (k) { return cv(20, 52, function (r, c) { r(3, 4, 14, 48, O); r(4, 5, 12, 46, k ? '#a4553c' : '#7d5a44'); r(4, 5, 3, 46, k ? '#c97a55' : '#a27a5c'); r(1, 0, 18, 7, O); r(2, 1, 16, 5, k ? '#3c6f58' : '#3b4458'); r(5, 9, 5, 5, '#fff'); r(11, 9, 5, 5, '#fff'); r(7, 11, 2, 2, O); r(12, 11, 2, 2, O); r(8, 14, 4, 5, '#d8a07a'); r(5, 20, 10, 5, O); r(6, 21, 8, 2, '#fff'); r(6, 23, 8, 1, '#d8443a'); r(6, 29, 9, 17, '#f0dfb8'); r(9, 31, 2, 13, O); r(7, 34, 6, 1, O); r(7, 39, 6, 1, O); }, 10, 50); };
  A.cairn = function () { return cv(24, 34, function (r) { [[12, 28, 11, 5, '#77737c'], [11, 21, 8, 4, '#8f8b94'], [13, 15, 6, 3, '#77737c'], [12, 9, 4, 3, '#a9a6ad'], [12, 5, 2, 2, '#c9c6cd']].forEach(function (b) { blob(r, b[0], b[1], b[2], b[3], O); blob(r, b[0], b[1], b[2] - 1, b[3] - 1, b[4]); r(b[0] - b[2] + 3, b[1] - b[3] + 1, Math.max(1, b[2] - 2), 1, '#d5d2d8'); }); }, 12, 31); };
  A.crate = function () { return cv(24, 24, function (r) { r(0, 4, 24, 20, O); r(1, 5, 22, 18, '#a5764a'); r(1, 5, 22, 2, '#d2a06c'); r(1, 13, 22, 1, '#6d4634'); r(5, 5, 2, 18, '#7d5636'); r(17, 5, 2, 18, '#7d5636'); r(4, 0, 6, 5, '#e2653c'); r(11, 1, 5, 4, '#e2653c'); r(16, 1, 5, 4, '#7da552'); }, 12, 22); };
  /* 초가: 볏짚 지붕 부엌채 */
  A.thatch = function (o) {
    var body = A.hanok(Object.assign({}, o, { sign: '' })), q = A.rng(8), W = body.width, roof = 34;
    return cv(W, body.height + 6, function (r, c) {
      c.drawImage(body, 0, 6); var half = W / 2;
      for (var x = 0; x < W; x++) { var t = Math.abs(x + .5 - half) / half, y0 = 2 + Math.round(Math.pow(t, 2.6) * 24), y1 = roof + 9 - Math.round(Math.pow(t, 6) * 3) + (hash(x, 1, 3) * 3 | 0); c.clearRect(x, 0, 1, y0); r(x, y0 - 1, 1, 1, O); for (var y = y0; y < y1; y++) { var l = (y - y0) / (y1 - y0) + (q() - .5) * .5; r(x, y, 1, 1, l < .2 ? '#f0d68c' : l < .5 ? '#d9b765' : l < .85 ? '#bb954a' : '#8d6a35'); } r(x, y1, 1, 1, O); }
      for (x = 14; x < W - 10; x += 16) for (y = 6; y < 36; y++) r(x + Math.round((y - 6) * (x - half) / half * .4), y, 1, 1, '#8d6a35');
      r(W * .22 | 0, 2, W * .56 | 0, 3, '#8d6a35'); for (x = W * .22 | 0; x < W * .78; x += 6) r(x, 1, 3, 5, '#f0d68c');
      r(W - 34, 0, 10, 16, O); r(W - 33, 1, 8, 14, '#9b6a54'); r(W - 33, 5, 8, 1, '#6d4634'); r(W - 33, 10, 8, 1, '#6d4634');
      if (o.sign) { var w = o.sign.length * 13 + 8, sx = half - w / 2 | 0; r(sx, 32, w, 17, O); r(sx + 1, 33, w - 2, 15, '#8a5436'); r(sx + 1, 33, w - 2, 1, '#c48a5c'); o.sign.split('').forEach(function (g, i) { A.han(c, g, sx + 10 + i * 13, 41, '#ffe9b0', 12); }); }
    }, body.ax, body.height + 6);
  };
  /* 이층 누각 */
  A.tower = function (o) { var lo = A.hanok(o), up = A.hanok(Object.assign({}, o, { w: o.w - 40, body: 25, roof: 30, sign: '', door: false })); return cv(lo.width, lo.height + 42, function (r, c) { c.drawImage(up, (lo.width - up.width) / 2 | 0, 0); c.drawImage(lo, 0, 42); }, lo.ax, lo.height + 42); };

  // ── 실내 ──
  A.rug = function (c, x, y, w, h, a, b, k) { var r = function (X, Y, W, Q, z) { c.fillStyle = z; c.fillRect(X, Y, W, Q); }; r(x + 2, y + 3, w, h, 'rgba(30,15,20,.25)'); r(x, y, w, h, O); r(x + 1, y + 1, w - 2, h - 2, a); r(x + 4, y + 4, w - 8, h - 8, k); r(x + 5, y + 5, w - 10, h - 10, b); for (var i = x + 2; i < x + w - 3; i += 6) { r(i, y + 2, 3, 1, k); r(i, y + h - 3, 3, 1, k); } for (i = y + 6; i < y + h - 5; i += 6) { r(x + 2, i, 1, 3, k); r(x + w - 3, i, 1, 3, k); } for (i = 0; i < h - 1; i += 3) { r(x - 2, y + i, 2, 1, k); r(x + w, y + i, 2, 1, k); } };
  A.circle = function (c, x, y, R, col, dim) {   // 오행진
    var r = function (X, Y, W, Q, z) { c.fillStyle = z; c.fillRect(Math.round(X), Math.round(Y), W, Q); }, E = [['木', '#3f9a5c'], ['火', '#d8443a'], ['土', '#c9952c'], ['金', '#8a93a3'], ['水', '#2f5fc4']], P = [];
    [R, R - 3, R * .56].forEach(function (d) { for (var a = 0; a < 6.283; a += .5 / d) r(x + Math.cos(a) * d, y + Math.sin(a) * d * .62, 1, 1, col); });
    E.forEach(function (e, i) { var a = -1.571 + i * 1.2566; P.push([x + Math.cos(a) * R * .78, y + Math.sin(a) * R * .78 * .62]); });
    P.forEach(function (p, i) { var q = P[(i + 2) % 5]; for (var t = 0; t < 1; t += .012) r(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, 1, 1, col); });
    P.forEach(function (p, i) { blob(r, Math.round(p[0]), Math.round(p[1]), 8, 7, dim || O); blob(r, Math.round(p[0]), Math.round(p[1]), 7, 6, E[i][1]); A.han(c, E[i][0], p[0], p[1] + 1, '#fff', 12); });
  };
  A.scroll = function (col, ch) { return cv(20, 34, function (r, c) { r(0, 0, 20, 3, O); r(1, 1, 18, 1, '#a5694a'); r(2, 3, 16, 28, '#8a5a36'); r(3, 3, 14, 27, '#fbf2dc'); r(4, 4, 12, 9, col); r(6, 6, 8, 5, '#ffffff55'); r(0, 30, 20, 3, O); r(1, 31, 18, 1, '#a5694a'); A.han(c, ch, 10, 21, '#2a2028', 12); }, 10, 34); };
  A.hang = function (kinds) { return function (c, x, y, w) { c.fillStyle = '#6d4634'; for (var i = 0; i <= w; i += 1) c.fillRect(x + i, y + Math.round(Math.sin(i / w * 3.14) * 4), 1, 1); kinds.forEach(function (k, n) { var X = x + (n + .5) * w / kinds.length | 0, Y = y + Math.round(Math.sin((X - x) / w * 3.14) * 4); c.fillStyle = O; c.fillRect(X - 3, Y + 1, 7, 12); c.fillStyle = k; c.fillRect(X - 2, Y + 2, 5, 10); c.fillStyle = '#ffffff55'; c.fillRect(X - 2, Y + 2, 1, 10); }); }; };
  A.pad = function (col) { return cv(20, 12, function (r) { blob(r, 10, 6, 9, 5, O); blob(r, 10, 5, 8, 4, col); blob(r, 9, 4, 5, 2, '#ffffff33'); }, 10, 8); };
  A.books = function (s) { var q = A.rng(s + 2); return cv(20, 22, function (r) { var y = 21; for (var i = 0; i < 5; i++) { var w = 12 + (q() * 5 | 0), x = 1 + (q() * 3 | 0); y -= 4; r(x, y, w, 5, O); r(x + 1, y + 1, w - 2, 3, ['#a34434', '#34638f', '#d1a045', '#4b7a5b', '#6a558f'][(i + s) % 5]); r(x + w - 3, y + 1, 2, 3, '#f3e9cf'); } }, 10, 20); };
  A.plant = function () { var q = A.rng(3); return cv(24, 34, function (r) { r(6, 22, 12, 11, O); r(7, 23, 10, 9, '#5f86a8'); r(7, 25, 10, 2, '#d8e6ee'); leaves(r, q, [[8, 15, 6, 5], [16, 14, 6, 5], [12, 8, 7, 6]], PAL.green); }, 12, 32); };
  A.armillary = function () { return cv(30, 40, function (r) { r(6, 33, 18, 6, O); r(7, 34, 16, 4, '#7a4a30'); r(13, 26, 4, 8, '#b98a2c'); for (var a = 0; a < 6.283; a += .05) { r(15 + Math.cos(a) * 13 | 0, 14 + Math.sin(a) * 13 | 0, 2, 2, '#b98a2c'); r(15 + Math.cos(a) * 13 | 0, 14 + Math.sin(a) * 4 | 0, 1, 1, '#ffe08a'); r(15 + Math.cos(a) * 5 | 0, 14 + Math.sin(a) * 13 | 0, 1, 1, '#ffe08a'); } blob(r, 15, 14, 3, 3, '#5db8f2'); }, 15, 37); };
  A.chest = function (col) { return cv(44, 40, function (r) { r(0, 0, 44, 40, O); r(1, 1, 42, 38, '#8a4a34'); r(1, 1, 42, 2, '#c07a55'); for (var k = 0; k < 2; k++) { r(4 + k * 19, 5, 17, 20, '#5c2a20'); r(5 + k * 19, 6, 15, 18, col); r(9 + k * 19, 10, 7, 9, '#ffffff33'); r(11 + k * 19, 12, 3, 5, '#fff2d0'); } r(20, 13, 4, 6, '#e0b354'); r(4, 28, 17, 8, '#a5694a'); r(23, 28, 17, 8, '#a5694a'); r(11, 31, 4, 2, '#e0b354'); r(30, 31, 4, 2, '#e0b354'); }, 22, 38); };
  A.kitchen = function () { return cv(96, 44, function (r) { r(0, 16, 96, 28, O); r(1, 17, 94, 26, '#a0705a'); r(1, 17, 94, 3, '#cfa088'); for (var i = 0; i < 3; i++) { var x = 17 + i * 31; r(x - 6, 29, 13, 15, '#1a0f14'); r(x - 4, 35, 9, 7, '#ff9b3d'); r(x - 2, 38, 5, 4, '#ffe08a'); blob(r, x, 15, 13, 6, O); blob(r, x, 14, 12, 5, '#3a3a46'); blob(r, x, 12, 9, 3, ['#e8c48c', '#d8663c', '#f3ede0'][i]); r(x - 5, 11, 4, 1, '#fff'); } }, 48, 42); };
  A.candle = function () { return cv(10, 26, function (r) { r(1, 22, 8, 4, O); r(2, 23, 6, 2, '#b98a2c'); r(4, 10, 2, 13, '#b98a2c'); r(3, 6, 4, 6, '#fbf2dc'); r(4, 1, 2, 5, '#ff9b3d'); r(4, 3, 2, 2, '#fff3c4'); }, 5, 25); };
  A.pole = function () { return cv(40, 150, function (r) { r(17, 0, 6, 150, '#12121f'); r(18, 0, 3, 150, '#6b6573'); r(18, 0, 1, 150, '#8f8a98'); r(2, 14, 36, 4, '#12121f'); r(6, 26, 28, 3, '#12121f'); [5, 13, 27, 34].forEach(function (x) { r(x, 10, 3, 5, '#c9d4de'); }); r(24, 34, 12, 18, '#12121f'); r(25, 35, 10, 16, '#7c8794'); r(12, 90, 16, 12, '#f3e4c0'); r(13, 92, 10, 1, '#d8443a'); r(13, 95, 12, 1, '#5a5562'); for (var y = 134; y < 148; y += 6) r(17, y, 6, 3, '#e3c25a'); }, 20, 148); };
  A.vending = function () { return cv(26, 44, function (r) { r(0, 0, 26, 44, '#12121f'); r(1, 1, 24, 41, '#c8404a'); r(3, 4, 15, 22, '#dff6ff'); for (var y = 0; y < 3; y++) for (var x = 0; x < 3; x++) { r(4 + x * 5, 6 + y * 7, 3, 5, ['#2f7fd0', '#f0a030', '#3f9a5c', '#8b5fd0'][(x + y) % 4]); } r(20, 6, 3, 8, '#fff2a0'); r(5, 31, 12, 7, '#12121f'); }, 13, 42); };
  A.moped = function () { return cv(42, 30, function (r) { [[9, 23], [33, 23]].forEach(function (p) { blob(r, p[0], p[1], 6, 6, '#12121f'); blob(r, p[0], p[1], 3, 3, '#8f8a98'); }); r(8, 14, 24, 7, '#12121f'); r(9, 15, 22, 5, '#d8443a'); r(4, 2, 15, 12, '#12121f'); r(5, 3, 13, 10, '#f0c65a'); r(7, 6, 9, 3, '#d8443a'); r(30, 4, 3, 14, '#12121f'); r(27, 4, 6, 2, '#c9d4de'); r(34, 9, 3, 4, '#fff2a0'); }, 21, 28); };
})(window.HD);
