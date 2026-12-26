/* 지도: 바닥 그림(paint) · 소품(props) · 막힌 곳(solids) · 나가는 곳(exits) */
(function (H) {
  'use strict';
  var A = H.art, M = H.maps = {}, cache = {};
  function grass(c, w, h, p, seed) { var q = A.rng(seed || 7); c.fillStyle = p[0]; c.fillRect(0, 0, w, h); for (var i = 0; i < w * h / 60; i++) { var x = q() * w | 0, y = q() * h | 0; c.fillStyle = p[1 + (q() * (p.length - 1) | 0)]; c.fillRect(x, y, 1 + (q() * 3 | 0), 1); if (q() > .7) c.fillRect(x + 1, y - 1, 1, 1); } }
  function flowers(c, w, h, n, cols) { var q = A.rng(99); for (var i = 0; i < n; i++) { var x = q() * w | 0, y = q() * h | 0; c.fillStyle = '#2f6b4a'; c.fillRect(x + 1, y + 1, 1, 2); c.fillStyle = cols[q() * cols.length | 0]; c.fillRect(x, y, 3, 1); c.fillRect(x + 1, y - 1, 1, 3); } }
  function stone(c, x, y, w, h, seed) {   // 박석 깔린 길
    var q = A.rng(seed || 3), T = ['#cfc5b0', '#c4b9a2', '#d8cfbc', '#bcb09a'];
    c.fillStyle = '#7f8a68'; c.fillRect(x - 1, y - 1, w + 2, h + 2); c.fillStyle = '#9b907b'; c.fillRect(x, y, w, h);
    for (var yy = y; yy < y + h; yy += 8) { var xx = x - (((yy - y) / 8) % 2 ? 6 : 0); while (xx < x + w) { var ww = 9 + (q() * 6 | 0), a = Math.max(x, xx), b = Math.min(x + w, xx + ww - 1); if (b > a) { c.fillStyle = T[q() * 4 | 0]; c.fillRect(a, yy, b - a, Math.min(7, y + h - yy)); c.fillStyle = '#ffffff33'; c.fillRect(a, yy, b - a, 1); } xx += ww; } }
  }
  function sand(c, x, y, w, h) { var q = A.rng(17); c.fillStyle = '#b79a6a'; c.fillRect(x - 1, y - 1, w + 2, h + 2); c.fillStyle = '#dbc391'; c.fillRect(x, y, w, h); for (var i = 0; i < w * h / 45; i++) { c.fillStyle = q() > .5 ? '#e8d5a8' : '#c9ae7a'; c.fillRect(x + q() * (w - 2) | 0, y + q() * h | 0, 2, 1); } }
  function floor(c, w, h, a, b, line) { c.fillStyle = a; c.fillRect(0, 0, w, h); for (var y = 0; y < h; y += 12) { c.fillStyle = (y / 12) % 2 ? a : b; c.fillRect(0, y, w, 11); c.fillStyle = line; c.fillRect(0, y + 11, w, 1); for (var x = (y / 12 % 3) * 26; x < w; x += 78) c.fillRect(x, y, 1, 11); } }
  function room(c, w, h, acc) {   // 실내 벽
    c.fillStyle = '#231c26'; c.fillRect(0, 0, w, 50); c.fillStyle = '#eadfc6'; c.fillRect(0, 8, w, 34); c.fillStyle = '#a5694a'; c.fillRect(0, 42, w, 6); c.fillStyle = '#6d3b28'; c.fillRect(0, 48, w, 2);
    c.fillStyle = '#1f5a4c'; c.fillRect(0, 0, w, 8); for (var x = 2; x < w; x += 10) { c.fillStyle = acc; c.fillRect(x, 3, 6, 3); c.fillStyle = '#fff2d0'; c.fillRect(x + 2, 4, 2, 1); }
    for (x = 0; x <= w; x += 64) { c.fillStyle = '#5c2a20'; c.fillRect(Math.min(x, w - 6), 0, 6, 48); c.fillStyle = '#a34c36'; c.fillRect(Math.min(x, w - 6) + 1, 0, 1, 48); }
    for (x = 18; x < w - 40; x += 64) { c.fillStyle = '#8a5a36'; c.fillRect(x, 13, 34, 25); c.fillStyle = '#fbeed0'; c.fillRect(x + 1, 14, 32, 23); c.fillStyle = '#c79b6a'; for (var i = 0; i < 32; i += 4) c.fillRect(x + 1 + i, 14, 1, 23); for (i = 0; i < 23; i += 6) c.fillRect(x + 1, 14 + i, 32, 1); }
  }
  function P(img, x, y, solid, extra) { return Object.assign({ img: img, x: x, y: y, solid: solid }, extra || {}); }
  function sol(w, h) { return [w, h]; }   // 발치 기준 막힌 폭·높이
  function interior(o) {
    var w = o.w || 288, h = o.h || 208;
    return { w: w, h: h, indoor: true, light: 1, paint: function (c) { (o.floor || function () { floor(c, w, h, '#c08a58', '#b9824f', '#8e5f39'); })(c, w, h); room(c, w, h, o.acc || '#e0b354'); if (o.paint) o.paint(c, w, h); c.fillStyle = '#5a3a22'; c.fillRect(w / 2 - 20, h - 8, 40, 8); c.fillStyle = '#ffe9b0'; c.fillRect(w / 2 - 18, h - 6, 36, 6); }, props: o.props || [], solids: [[0, 0, w, 52]], exits: [{ x: w / 2 - 20, y: h - 9, w: 40, h: 12, to: 'yard', at: o.out }], spawn: [w / 2, h - 22], lights: o.lights || [[w / 2, h / 2, 190]] };
  }

  var defs = {
    alley: function () {
      var w = 520, h = 262, pr = [P(A.city(w), 0, 150, null)];
      [60, 250, 450].forEach(function (x) { pr.push(P(A.lantern(), x, 172, sol(8, 5), { lamp: 70 })); });
      return { name: '종로 뒷골목', w: w, h: h, night: true, spawn: [70, 205], paint: function (c) { c.fillStyle = '#34364a'; c.fillRect(0, 0, w, h); stone2(c, 0, 150, w, 34); c.fillStyle = '#2b2d3f'; c.fillRect(0, 186, w, 60); c.fillStyle = '#e3c25a'; for (var x = 10; x < w; x += 40) c.fillRect(x, 214, 20, 2); var q = A.rng(5); for (var i = 0; i < 500; i++) { c.fillStyle = q() > .5 ? '#383b50' : '#262838'; c.fillRect(q() * w | 0, 187 + q() * 58 | 0, 2, 1); } stone2(c, 0, 246, w, 16);
        c.fillStyle = 'rgba(255,95,143,.18)'; c.fillRect(20, 190, 34, 14); c.fillStyle = 'rgba(79,214,255,.16)'; c.fillRect(110, 192, 40, 12); }, props: pr, solids: [[0, 0, w, 152], [0, 250, w, 12]], exits: [], lights: [[60, 140, 60], [250, 140, 60], [450, 140, 90], [160, 160, 60], [350, 160, 60]] };
      function stone2(c, x, y, ww, hh) { c.fillStyle = '#5a5d74'; c.fillRect(x, y, ww, hh); for (var yy = y; yy < y + hh; yy += 8) for (var xx = x + ((yy / 8 | 0) % 2) * 8; xx < x + ww; xx += 16) { c.fillStyle = '#6a6e88'; c.fillRect(xx, yy, 15, 7); } }
    },
    yard: function () {
      var w = 880, h = 760, pr = [], solids = [], X = w / 2, hs = H.HOUSES;
      function b(img, x, y, dw, bh) { pr.push(P(img, x, y, null)); solids.push([x - dw / 2, y - bh, dw, bh]); }
      var bw = 132;
      // 북
      b(A.hanok({ w: 150, body: 42, acc: '#7a6ff0', sign: '玄武齋' }), X, 168, 160, 46);
      b(A.hanok({ w: bw, body: 40, acc: '#d1a045', sign: '書庫' }), 178, 178, 142, 44);
      b(A.hanok({ w: bw, body: 40, acc: '#c24a3a', sign: '符籍堂' }), 702, 178, 142, 44);
      // 서 · 동
      b(A.hanok({ w: bw, body: 40, acc: '#eef2f6', sign: '白虎齋' }), 128, 372, 142, 44);
      b(A.hanok({ w: bw, body: 40, acc: '#2f9be6', sign: '靑龍齋' }), 752, 372, 142, 44);
      // 남
      b(A.hanok({ w: bw, body: 40, acc: '#7fe0b4', sign: '藥房' }), 178, 590, 142, 44);
      b(A.hanok({ w: 150, body: 42, acc: '#ea4a32', sign: '朱雀齋' }), X, 566, 160, 46);
      b(A.hanok({ w: bw, body: 40, acc: '#f0c65a', sign: '食堂' }), 702, 590, 142, 44);
      b(A.gate(), X, 722, 0, 0); solids.push([X - 42, 706, 22, 16], [X + 20, 706, 24, 16], [X - 20, 712, 40, 12]);
      // 담
      [[0, X - 52], [X + 52, w]].forEach(function (s) { pr.push(P(A.wall(s[1] - s[0]), s[0], 722, null)); solids.push([s[0], 706, s[1] - s[0], 16]); });
      [[0, 268], [330, w]].forEach(function (s) { pr.push(P(A.wall(s[1] - s[0]), s[0], 74, null)); solids.push([s[0], 0, s[1] - s[0], 74]); });
      solids.push([0, 0, 10, h], [w - 10, 0, 10, h], [0, 726, w, 40]);
      pr.push(P(A.altar(), X, 372, null, { flat: true })); solids.push([X - 14, 358, 28, 24]);
      // 나무와 등
      [[262, 262], [618, 262], [262, 470], [618, 470], [40, 262], [842, 262]].forEach(function (p, i) { pr.push(P(A.blossom(i + 3), p[0], p[1], sol(12, 8))); });
      [[36, 180], [36, 470], [846, 470], [300, 118], [560, 120], [36, 690], [846, 690], [300, 690], [580, 690], [846, 180], [90, 690], [780, 690]].forEach(function (p, i) { pr.push(P(A.pine(i + 1), p[0], p[1], sol(12, 8))); });
      [[366, 300], [514, 300], [366, 446], [514, 446], [402, 640], [478, 640], [402, 212], [478, 212]].forEach(function (p) { pr.push(P(A.stoneLamp(), p[0], p[1], sol(12, 6), { lamp: 62 })); });
      pr.push(P(A.jars(), 806, 590, sol(40, 8)), P(A.jars(), 612, 588, sol(40, 8)));
      pr.push(P(A.stall(), 318, 612, sol(56, 16)));
      pr.push(P(A.sign('뒷산'), 352, 104, sol(10, 5)));
      return { name: '서천학당 마당', w: w, h: h, spawn: [X, 640], outdoor: true, paint: function (c) {
        grass(c, w, h, ['#7fae6a', '#8fbd74', '#6f9f60', '#a3cb82', '#669458'], 7); flowers(c, w, h, 260, ['#fff4d8', '#f7c6d8', '#ffe08a', '#c9d8ff']);
        stone(c, X - 22, 566, 44, 150, 3); stone(c, 120, 354, 640, 36, 4); stone(c, X - 22, 168, 44, 400, 5); stone(c, 160, 196, 560, 28, 6); stone(c, 160, 606, 560, 28, 7); stone(c, 283, 40, 34, 170, 8);
        [[178, 178], [702, 178], [178, 590], [702, 590]].forEach(function (p, i) { stone(c, p[0] - 16, p[1], 32, 30, 10 + i); });
        stone(c, 220, 224, 26, 130, 20); stone(c, 634, 224, 26, 130, 21); stone(c, 220, 390, 26, 216, 22); stone(c, 634, 390, 26, 216, 23);
        sand(c, 668, 420, 150, 92);   // 수련터
        var q = A.rng(12); for (var i = 0; i < 160; i++) { var a = [[262, 262], [618, 262], [262, 470], [618, 470]][i % 4]; c.fillStyle = q() > .4 ? '#f7c6d8' : '#fff0f5'; c.fillRect(a[0] + (q() - .5) * 70 | 0, a[1] + (q() - .4) * 34 | 0, 2, 1); }
      }, props: pr, solids: solids, exits: [
        { x: 283, y: 30, w: 34, h: 22, to: 'hill', at: [560, 590] },
        { x: 692, y: 170, w: 22, h: 12, to: 'class', door: 1 }, { x: 168, y: 170, w: 22, h: 12, to: 'library', door: 1 }, { x: 168, y: 582, w: 22, h: 12, to: 'clinic', door: 1 }, { x: 692, y: 582, w: 22, h: 12, to: 'dining', door: 1 },
        { x: X - 11, y: 160, w: 22, h: 12, to: 'dorm', house: 'hyeon', door: 1 }, { x: 118, y: 364, w: 22, h: 12, to: 'dorm', house: 'baek', door: 1 }, { x: 742, y: 364, w: 22, h: 12, to: 'dorm', house: 'cheong', door: 1 }, { x: X - 11, y: 558, w: 22, h: 12, to: 'dorm', house: 'ju', door: 1 }
      ], labels: [[702, 418, '수련터']] };
    },
    class: function () { var pr = []; for (var y = 0; y < 2; y++) for (var x = 0; x < 3; x++) pr.push(P(A.desk(), 72 + x * 72, 118 + y * 40, sol(32, 8))); pr.push(P(A.shelf(4), 28, 74, sol(48, 20)), P(A.shelf(8), 260, 74, sol(48, 20))); return Object.assign(interior({ acc: '#c24a3a', out: [702, 196], props: pr, paint: function (c) { ['#c0392b', '#2f5fa0', '#c0392b'].forEach(function (k, i) { var x = 118 + i * 20; c.fillStyle = '#f0c65a'; c.fillRect(x, 12, 12, 28); c.fillStyle = k; c.fillRect(x + 5, 15, 2, 22); c.fillRect(x + 2, 18, 8, 2); c.fillRect(x + 2, 26, 8, 2); c.fillRect(x + 3, 32, 6, 2); }); } }), { name: '부적당' }); },
    library: function () { var pr = []; [[36, 74], [90, 74], [198, 74], [252, 74], [60, 136], [228, 136]].forEach(function (p, i) { pr.push(P(A.shelf(i + 11), p[0], p[1], sol(48, 20))); }); pr.push(P(A.desk(), 144, 104, sol(32, 8)), P(A.moonjar(), 144, 72, sol(18, 6))); return Object.assign(interior({ acc: '#d1a045', out: [178, 196], props: pr, floor: function (c, w, h) { floor(c, w, h, '#8a5f48', '#825840', '#5d3c2b'); } }), { name: '서고' }); },
    clinic: function () { return Object.assign(interior({ acc: '#7fe0b4', out: [178, 608], props: [P(A.drawers(), 50, 74, sol(64, 20)), P(A.drawers(), 238, 74, sol(64, 20)), P(A.cauldron(), 144, 100, sol(30, 12)), P(A.bed('#8fd0b8'), 40, 160, sol(32, 34)), P(A.bed('#8fd0b8'), 248, 160, sol(32, 34))], floor: function (c, w, h) { floor(c, w, h, '#d9c08c', '#d3b981', '#ad9058'); } }), { name: '약방' }); },
    dining: function () { return Object.assign(interior({ acc: '#f0c65a', out: [702, 608], props: [P(A.table(), 76, 118, sol(54, 12)), P(A.table(), 212, 118, sol(54, 12)), P(A.table(), 76, 160, sol(54, 12)), P(A.table(), 212, 160, sol(54, 12)), P(A.cauldron(), 40, 78, sol(30, 12)), P(A.jars(), 246, 72, sol(40, 8))] }), { name: '식당' }); },
    dorm: function (hid) {
      var hs = H.HOUSES[hid] || H.HOUSES.cheong, out = { hyeon: [440, 186], baek: [128, 390], cheong: [752, 390], ju: [440, 586] }[hs.id];
      return Object.assign(interior({ acc: hs.color, out: out, props: [P(A.bed(hs.color === '#eef2f6' ? '#b9c4d0' : hs.color), 40, 104, sol(32, 34), { id: 'bed' }), P(A.mirror(), 84, 72, sol(20, 8), { id: 'mirror' }), P(A.desk(), 236, 84, sol(32, 8))], floor: function (c, w, h) { floor(c, w, h, '#e0c48a', '#dabd80', '#b7975c'); c.fillStyle = hs.dark; c.fillRect(92, 108, 104, 60); c.fillStyle = hs.color; c.fillRect(94, 110, 100, 56); c.fillStyle = hs.dark; c.fillRect(98, 114, 92, 48); c.fillStyle = hs.light + '66'; for (var i = 0; i < 6; i++) c.fillRect(104 + i * 15, 118 + (i % 2) * 30, 6, 6); } }), { name: hs.dorm });
    },
    hill: function () {
      var w = 720, h = 640, pr = [], q = A.rng(77), solids = [[0, 0, w, 40], [0, 0, 20, h], [w - 20, 0, 20, h], [0, h - 16, 540, 16], [580, h - 16, 140, 16]];
      var clear = [[560, 590, 60], [560, 470, 80], [360, 440, 90], [180, 390, 90], [190, 250, 80], [360, 190, 120], [540, 280, 70], [470, 200, 60]];
      for (var y = 60; y < h - 10; y += 30) for (var x = 24; x < w - 10; x += 27) { var px = x + (q() * 14 | 0), py = y + (q() * 12 | 0); if (clear.some(function (k) { var dx = px - k[0], dy = (py - k[1]) * 1.15; return dx * dx + dy * dy < k[2] * k[2]; }) || seg(px, py)) continue; pr.push(P(q() > .28 ? A.bamboo(x * y % 97 + 1) : A.pine(x + y), px, py, sol(20, 12))); }
      function seg(px, py) { var pts = [[560, 640], [560, 470], [360, 440], [180, 390], [190, 250], [360, 190], [540, 280]]; for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy))), ex = px - a[0] - dx * t, ey = py - a[1] - dy * t; if (ex * ex + ey * ey < 1300) return true; } return false; }
      pr.push(P(A.well(), 360, 160, sol(38, 14), { id: 'well' }), P(A.stele(), 420, 168, sol(18, 8), { id: 'stele' }), P(A.rock(), 300, 176, sol(22, 8)), P(A.rock(), 150, 420, sol(22, 8)), P(A.rock(), 600, 430, sol(22, 8)));
      [[528, 560], [592, 500], [420, 474], [230, 420], [236, 250], [310, 230], [410, 230]].forEach(function (p) { pr.push(P(A.stoneLamp(), p[0], p[1], sol(12, 6), { lamp: 58 })); });
      return { name: '뒷산 대숲', w: w, h: h, outdoor: true, spawn: [560, 590], paint: function (c) { grass(c, w, h, ['#5c8d5a', '#6b9c62', '#4f7d50', '#7aab6a', '#486f4a'], 21); c.strokeStyle = '#a28e66'; c.lineWidth = 30; c.lineJoin = c.lineCap = 'round'; path(c); c.strokeStyle = '#bda878'; c.lineWidth = 26; path(c); for (var i = 0; i < 700; i++) { c.fillStyle = q() > .5 ? '#8fb56a' : '#3f6b44'; c.fillRect(q() * w | 0, q() * h | 0, 3, 1); } sandc(c); }, props: pr, solids: solids, exits: [{ x: 540, y: 624, w: 40, h: 16, to: 'yard', at: [300, 92] }], arena: clear };
      function path(c) { c.beginPath(); [[560, 660], [560, 470], [360, 440], [180, 390], [190, 250], [360, 190], [540, 280]].forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); c.stroke(); }
      function sandc(c) { c.fillStyle = '#c9b686'; c.beginPath(); c.ellipse(360, 185, 76, 38, 0, 0, 7); c.fill(); }
    },
    under: function () {
      var w = 400, h = 330, pr = []; [[60, 110], [340, 110], [60, 260], [340, 260], [130, 90], [270, 90]].forEach(function (p) { pr.push(P(A.desk(), p[0], p[1], sol(32, 8))); }); pr.push(P(A.shelf(31), 34, 74, sol(48, 20)), P(A.shelf(33), 366, 74, sol(48, 20))); [[200, 70], [40, 180], [360, 180]].forEach(function (p) { pr.push(P(A.stoneLamp(), p[0], p[1], sol(12, 6), { lamp: 80 })); });
      return { name: '우물 밑 옛 교실', w: w, h: h, night: true, spawn: [200, 236], paint: function (c) { floor(c, w, h, '#4a4058', '#443a52', '#2d2538'); room(c, w, h, '#7a6ff0'); c.fillStyle = 'rgba(30,20,60,.45)'; c.fillRect(0, 0, w, 50); var q = A.rng(8); for (var i = 0; i < 70; i++) { c.fillStyle = 'rgba(12,8,24,.55)'; c.beginPath(); c.ellipse(q() * w, 60 + q() * (h - 60), 6 + q() * 22, 3 + q() * 8, 0, 0, 7); c.fill(); } c.strokeStyle = '#8f7a4a'; c.strokeRect(120.5, 110.5, 160, 130); }, props: pr, solids: [[0, 0, w, 52], [0, 0, 6, h], [w - 6, 0, 6, h], [0, h - 6, w, 6]], exits: [], lights: [[200, 180, 150]] };
    }
  };
  H.getMap = function (id, arg) {
    var k = id + (arg || ''); if (cache[k]) return cache[k];
    var m = defs[id](arg); m.id = id;
    m.bg = A.cv(m.w, m.h, function (r, c) { m.paint(c); });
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
