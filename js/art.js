/* 배경 도트: 모든 소품을 코드로 그린다. 함수는 캔버스를 돌려주고, ax·ay 는 바닥 기준점. */
(function (H) {
  'use strict';
  var A = H.art = {};
  function cv(w, h, fn, ax, ay) {
    var k = document.createElement('canvas'); k.width = w; k.height = h; k.ax = ax === undefined ? w / 2 | 0 : ax; k.ay = ay === undefined ? h : ay;
    var c = k.getContext('2d'); c.imageSmoothingEnabled = false;
    fn(function (x, y, ww, hh, col) { c.fillStyle = col; c.fillRect(x, y, ww, hh); }, c); return k;
  }
  A.cv = cv;
  A.rng = function (s) { return function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; };
  function han(c, t, x, y, col, size, bold) { c.fillStyle = col; c.font = (bold ? 'bold ' : '') + (size || 12) + 'px Galmuri11, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(t, Math.round(x - c.measureText(t).width / 2), Math.round(y) + 4); }
  A.han = han;
  var O = '#231c26';

  /* 기와집. w: 폭, body: 벽 높이, acc: 단청 포인트 색, sign: 현판 */
  A.hanok = function (o) {
    var w = o.w, body = o.body || 40, roof = o.roof || 34, ov = 12, W = w + ov * 2, Ht = roof + body + 8, acc = o.acc || '#4fae8a';
    return cv(W, Ht, function (r, c) {
      var top = roof, x, y;
      // 기단
      r(ov - 6, Ht - 9, w + 12, 9, O); r(ov - 5, Ht - 8, w + 10, 3, '#c9c3b8'); r(ov - 5, Ht - 5, w + 10, 4, '#a29b92');
      for (x = ov; x < ov + w; x += 14) r(x, Ht - 5, 1, 4, '#7f7870');
      // 벽
      r(ov, top - 4, w, body + 3, O); r(ov + 1, top - 4, w - 2, body + 2, o.wall || '#eadfc6');
      r(ov + 1, top - 4, w - 2, 9, '#b8a98d');
      r(ov + 1, top + body - 14, w - 2, 12, o.base || '#c98f5e'); r(ov + 1, top + body - 14, w - 2, 1, '#6d3b28');
      // 기둥과 창
      var n = o.bays || Math.max(3, Math.round(w / 26)); if (n % 2 === 0) n++;
      var bw = (w - 4) / n, mid = n >> 1;
      for (var i = 0; i < n; i++) {
        var bx = Math.round(ov + 2 + i * bw), bw2 = Math.round(bw) - 4;
        if (i === mid && o.door !== false) {
          r(bx + 3, top + 6, bw2, body - 8, '#3a2018');
          var dw = bw2 / 2 | 0;
          if (o.open) { r(bx + 4, top + 7, bw2 - 2, body - 9, '#1c1218'); r(bx + 4, top + body - 12, bw2 - 2, 10, '#5a3a22'); r(bx + 5, top + 8, bw2 - 4, 6, '#ffce7a55'); }
          else for (var d = 0; d < 2; d++) door(r, bx + 4 + d * dw, top + 7, dw - 1, body - 9);
        } else {
          r(bx + 4, top + 7, bw2 - 1, body - 23, '#3a2018'); door(r, bx + 5, top + 8, bw2 - 3, body - 25);
        }
      }
      for (i = 0; i <= n; i++) { var px = Math.round(ov + i * bw); px = Math.min(px, ov + w - 4); r(px, top - 4, 4, body + 2, '#5c2a20'); r(px + 1, top - 4, 1, body + 2, '#a34c36'); r(px, top + body - 4, 4, 2, '#cfc8bb'); }
      // 단청 띠
      r(ov, top, w, 5, '#1f5a4c'); r(ov, top + 1, w, 1, '#3f9a7c');
      for (x = ov + 3; x < ov + w - 4; x += 8) { r(x, top + 2, 4, 2, acc); r(x + 1, top + 2, 2, 1, '#fff2d0'); r(x + 5, top + 2, 1, 2, '#e07a4a'); }
      // 지붕: 처마 끝이 들린 곡선, 기왓골마다 볕과 그늘
      var half = W / 2, T = o.tile || ['#262d3e', '#3b4458', '#56617a', '#8a95ab'];
      for (x = 0; x < W; x++) {
        var t = Math.abs(x + 0.5 - half) / half, lift = Math.round(Math.pow(t, 3.2) * 9);
        var ridge = 7, ytop = Math.max(ridge, ridge + Math.round(Math.max(0, (t - 0.72) / 0.28) * (roof - 18)));
        var ybot = roof + 1 - lift;
        if (ytop > ybot - 3) ytop = ybot - 3;
        for (y = ytop; y < ybot; y++) { var m4 = x % 4, dn = (y - ytop) / (ybot - ytop), row = (y + (m4 < 2 ? 0 : 2)) % 5 === 0; r(x, y, 1, 1, m4 === 0 ? T[0] : row ? T[0] : m4 === 2 ? (dn < .35 ? T[3] : T[2]) : dn > .75 ? T[0] : T[1]); }
        r(x, ytop - 1, 1, 1, O);
        r(x, ybot, 1, 1, x % 4 < 2 ? T[3] : T[2]); r(x, ybot + 1, 1, 1, O); r(x, ybot + 2, 1, 1, x % 4 === 1 ? '#e0b354' : '#7a3b2a');
        if (o.snow) { var sd = 3 + Math.round((ybot - ytop) * (.35 + .3 * A.noise(x / 9, 1, 4))); r(x, ytop - 1, 1, sd, '#f4f8fb'); r(x, ytop - 1 + sd, 1, 1, '#b4c8dc'); if (A.hash(x, 2, 2) > .5) r(x, ybot - 1, 1, 2, '#f4f8fb'); if (x % 9 === 4) r(x, ybot + 2, 1, 3 + x % 3, '#d5ebf7'); }
        r(x, roof + 3, 1, 3, 'rgba(35,20,30,.38)');
      }
      // 용마루
      var rs = Math.round(W * 0.13);
      r(rs, 3, W - rs * 2, 5, O); r(rs + 1, 4, W - rs * 2 - 2, 3, T[2]); r(rs + 1, 4, W - rs * 2 - 2, 1, o.snow ? '#ffffff' : T[3]);
      [rs - 1, W - rs - 4].forEach(function (q) { r(q, 0, 5, 9, O); r(q + 1, 1, 3, 6, T[2]); r(q + 1, 2, 3, 1, acc); });
      // 현판
      if (o.sign) { var sw = o.sign.length * 13 + 8, sx = Math.round(W / 2 - sw / 2); r(sx, roof - 9, sw, 17, O); r(sx + 1, roof - 8, sw - 2, 15, acc); r(sx + 2, roof - 7, sw - 4, 13, '#15131c'); c.fillStyle = '#ffe9b0'; c.font = '12px Galmuri11'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; for (i = 0; i < o.sign.length; i++) c.fillText(o.sign[i], sx + 5 + i * 13, roof + 4); }
    }, W / 2 | 0, Ht);
  };
  function door(r, x, y, w, h) {   // 창호
    r(x, y, w, h, '#8a5a36'); r(x + 1, y + 1, w - 2, h - 2, '#fbeed0');
    for (var i = x + 3; i < x + w - 1; i += 3) r(i, y + 1, 1, h - 2, '#b98a5a');
    for (var j = y + 4; j < y + h - 1; j += 5) r(x + 1, j, w - 2, 1, '#b98a5a');
  }
  A.gate = function () {   // 솟을대문
    return cv(112, 74, function (r, c) {
      r(14, 30, 84, 44, O); r(16, 32, 80, 42, '#7b2b22');
      r(34, 34, 44, 40, '#120e18');
      [14, 32, 78, 94].forEach(function (x) { r(x, 28, 5, 46, '#5c2a20'); r(x + 1, 28, 1, 46, '#b0523a'); r(x - 1, 70, 7, 4, '#bdb6aa'); });
      for (var k = 0; k < 2; k++) for (var y = 40; y < 70; y += 8) { r(23 + k * 62, y, 2, 2, '#e0b354'); r(28 + k * 62 - (k ? 0 : 0), y, 2, 2, '#e0b354'); }
      r(14, 28, 84, 6, '#1f5a4c'); for (var x = 18; x < 94; x += 8) { r(x, 30, 4, 2, ['#2f9be6', '#ea4a32', '#eef2f6', '#7a6ff0'][(x >> 3) % 4]); }
      for (x = 0; x < 112; x++) { var t = Math.abs(x + .5 - 56) / 56, l = Math.round(Math.pow(t, 3) * 9), yt = 6 + Math.round(Math.max(0, (t - .7) / .3) * 12), yb = 27 - l; if (yt > yb - 3) yt = yb - 3; r(x, yt, 1, yb - yt, x % 4 === 0 ? '#262d3e' : x % 4 === 2 ? '#56617a' : '#3b4458'); r(x, yt - 1, 1, 1, O); r(x, yb, 1, 1, '#8a95ab'); r(x, yb + 1, 1, 1, O); }
      r(16, 2, 80, 5, O); r(17, 3, 78, 3, '#6b7690');
      r(31, 17, 50, 17, O); r(32, 18, 48, 15, '#e0b354'); r(33, 19, 46, 13, '#15131c');
      c.fillStyle = '#ffe9b0'; c.font = '12px Galmuri11'; c.textAlign = 'left'; '西天學'.split('').forEach(function (s, i) { c.fillText(s, 36 + i * 14, 30); });
    }, 56, 74);
  };
  A.wall = function (w) {   // 기와 얹은 돌담
    return cv(w, 26, function (r) {
      r(0, 8, w, 18, O); r(0, 9, w, 16, '#d8cba9');
      for (var x = 0; x < w; x++) { r(x, 2, 1, 7, x % 4 === 0 ? '#262d3e' : x % 4 === 2 ? '#56617a' : '#3b4458'); }
      r(0, 1, w, 1, '#6b7690'); r(0, 0, w, 1, O); r(0, 9, w, 1, O);
      var q = A.rng(w + 3); for (var y = 12; y < 24; y += 5) for (x = (y % 2) * 4; x < w; x += 10) { r(x, y, 7, 3, q() > .5 ? '#b5a588' : '#a08f74'); r(x, y + 3, 7, 1, '#8a7a62'); }
    }, 0, 26);
  };
  A.pine = function (s) {
    var q = A.rng(s || 1);
    return cv(46, 60, function (r) {
      r(20, 30, 7, 30, O); r(21, 30, 5, 29, '#7b4a34'); r(22, 30, 1, 29, '#a5694a'); r(16, 34, 8, 4, O); r(17, 35, 7, 2, '#7b4a34');
      [[23, 9, 14, 7], [12, 22, 12, 6], [34, 21, 12, 6], [23, 28, 17, 7]].forEach(function (e) {
        blob(r, e[0], e[1], e[2] + 1, e[3] + 1, '#12302b'); blob(r, e[0], e[1], e[2], e[3], '#2a6350'); blob(r, e[0] - 1, e[1] - 2, e[2] - 3, e[3] - 3, '#3f8763');
        for (var i = 0; i < 9; i++) r(e[0] - e[2] + 3 + (q() * (e[2] * 2 - 6) | 0), e[1] - 3 + (q() * 5 | 0), 2, 1, '#6bb381');
      });
    }, 23, 58);
  };
  function blob(r, cx, cy, rx, ry, col) { for (var y = -ry; y <= ry; y++) { var w = Math.round(rx * Math.sqrt(1 - (y * y) / ((ry + .3) * (ry + .3)))); r(cx - w, cy + y, w * 2 + 1, 1, col); } }
  A.blob = blob;
  A.blossom = function (s, pal) {
    var q = A.rng(s || 5); pal = pal || ['#7e3f5e', '#e79ab8', '#f7c6d8', '#fff0f5'];
    return cv(54, 60, function (r) {
      r(24, 32, 7, 28, O); r(25, 32, 5, 27, '#5d4038'); r(26, 32, 1, 27, '#876155');
      var bs = [[27, 13, 17, 11], [14, 23, 13, 9], [41, 23, 12, 9], [27, 28, 18, 8]];
      bs.forEach(function (e) { blob(r, e[0], e[1], e[2] + 1, e[3] + 1, pal[0]); });
      bs.forEach(function (e) { blob(r, e[0], e[1], e[2], e[3], pal[1]); });
      bs.forEach(function (e) { blob(r, e[0] - 2, e[1] - 2, e[2] - 4, e[3] - 4, pal[2]); for (var i = 0; i < 12; i++) r(e[0] - e[2] + 4 + (q() * (e[2] * 2 - 8) | 0), e[1] - e[3] + 3 + (q() * (e[3] * 2 - 6) | 0), 2, 1, pal[3]); });
    }, 27, 58);
  };
  A.bamboo = function (s) {
    var q = A.rng(s || 3);
    return cv(30, 70, function (r) {
      for (var i = 0; i < 4; i++) { var x = 4 + i * 7 + (q() * 3 | 0), t = 4 + (q() * 14 | 0); r(x - 1, t, 5, 66 - t, '#173a2c'); r(x, t, 3, 65 - t, '#4f9a5c'); r(x, t, 1, 65 - t, '#8fd07e'); for (var y = t + 6; y < 64; y += 9) r(x - 1, y, 5, 1, '#1f5238'); for (var k = 0; k < 5; k++) { var ly = t + (q() * 26 | 0), d = q() > .5 ? 1 : -1; r(x + 1 + d * 2, ly, 4, 2, '#2f7a4c'); r(x + 1 + d * 5, ly + 1, 3, 1, '#7cc47a'); } }
    }, 15, 66);
  };
  A.stoneLamp = function () { return cv(16, 30, function (r) { r(2, 25, 12, 5, O); r(3, 26, 10, 3, '#a8a49c'); r(6, 15, 5, 11, O); r(7, 15, 3, 11, '#bdb8ae'); r(2, 7, 13, 9, O); r(3, 8, 11, 7, '#cdc8bd'); r(6, 9, 5, 5, '#ffd277'); r(7, 10, 3, 3, '#fff3c4'); r(0, 4, 16, 4, O); r(1, 4, 14, 3, '#8f8b86'); r(4, 1, 8, 3, O); r(5, 2, 6, 2, '#a8a49c'); }, 8, 29); };
  A.lantern = function () { return cv(12, 34, function (r) { r(5, 0, 2, 34, '#3a2a2a'); r(0, 4, 12, 16, O); r(1, 5, 10, 7, '#d8443a'); r(1, 12, 10, 7, '#2f5fc4'); r(4, 6, 3, 12, '#ffffff33'); r(1, 5, 10, 1, '#e0b354'); r(1, 18, 10, 1, '#e0b354'); r(5, 20, 2, 5, '#d8443a'); }, 6, 33); };
  A.altar = function () {   // 사방 제단: 가운데가 비어 있다
    return cv(150, 108, function (r, c) {
      function el(rx, ry, cy, col) { blob(r, 75, cy, rx, ry, col); }
      el(73, 48, 57, O); el(72, 47, 57, '#847e78'); el(72, 46, 53, '#c4beb2'); el(66, 41, 53, '#a9a398'); el(64, 39, 53, '#d6d0c3');
      el(46, 28, 53, '#a9a398'); el(44, 26, 53, '#cbc4b6');
      c.save(); c.beginPath(); c.ellipse(75, 53, 64, 39, 0, 0, 7); c.clip();
      for (var i = 0; i < 24; i++) { var a = i / 24 * 6.283; for (var d = 46; d < 64; d++) r(Math.round(75 + Math.cos(a) * d), Math.round(53 + Math.sin(a) * d * .61), 1, 1, '#a9a398'); } c.restore();
      [['玄', 75, 20, '#7a6ff0'], ['靑', 129, 53, '#2f9be6'], ['朱', 75, 87, '#ea4a32'], ['白', 21, 53, '#f7f9fb']].forEach(function (g) { r(g[1] - 9, g[2] - 8, 18, 16, O); r(g[1] - 8, g[2] - 7, 16, 14, g[3]); han(c, g[0], g[1], g[2] + 1, g[0] === '白' ? '#3a3a48' : '#ffffff', 12); });
      r(61, 41, 28, 24, O); r(62, 42, 26, 22, '#8d877c'); r(65, 45, 20, 16, '#3a3440'); r(66, 46, 18, 14, '#201b28');
    }, 75, 57);
  };
  A.haechi = function () {   // 해치 석상 겸 문지기
    return cv(26, 28, function (r) {
      r(1, 22, 24, 6, O); r(2, 23, 22, 4, '#a8a49c');
      r(5, 11, 16, 12, O); r(6, 12, 14, 11, '#7fb5a4'); r(6, 12, 14, 3, '#a5d6c4'); r(3, 1, 18, 13, O); r(4, 2, 16, 11, '#8fc7b4');
      r(10, 0, 4, 3, '#e0b354'); [[4, 2], [8, 1], [14, 1], [18, 3], [4, 7]].forEach(function (p) { r(p[0], p[1], 3, 2, '#e9f7ea'); });
      r(6, 6, 4, 3, '#fff'); r(14, 6, 4, 3, '#fff'); r(8, 7, 2, 2, O); r(14, 7, 2, 2, O); r(10, 9, 4, 2, '#c0563a'); r(7, 11, 10, 1, O); r(8, 12, 1, 1, '#fff'); r(15, 12, 1, 1, '#fff');
      r(6, 20, 4, 3, '#cfeedd'); r(15, 20, 4, 3, '#cfeedd'); r(20, 13, 4, 4, '#e9f7ea'); r(21, 11, 3, 3, '#a5d6c4');
      for (var i = 0; i < 6; i++) r(9 + (i % 3) * 4, 15 + (i / 3 | 0) * 3, 2, 1, '#558f7e');
    }, 13, 26);
  };
  A.jars = function () { return cv(44, 24, function (r) { [[9, 14, 8], [24, 12, 9], [37, 16, 6]].forEach(function (j) { blob(r, j[0], j[1], j[2], j[2], O); blob(r, j[0], j[1], j[2] - 1, j[2] - 1, '#7a4a36'); r(j[0] - j[2] + 3, j[1] - 3, 2, 5, '#b5785a'); r(j[0] - j[2] + 2, j[1] - j[2], j[2] * 2 - 3, 3, O); r(j[0] - j[2] + 3, j[1] - j[2], j[2] * 2 - 5, 2, '#94604a'); }); }, 22, 22); };
  A.well = function () { return cv(40, 46, function (r) { r(3, 6, 4, 32, O); r(4, 6, 2, 32, '#6d4634'); r(33, 6, 4, 32, O); r(34, 6, 2, 32, '#6d4634'); r(0, 2, 40, 7, O); r(1, 3, 38, 5, '#3b4458'); r(1, 3, 38, 1, '#8a95ab'); r(19, 9, 1, 14, '#c9b48a'); blob(r, 20, 31, 18, 9, O); blob(r, 20, 31, 17, 8, '#8f8b86'); blob(r, 20, 29, 13, 5, '#0a0812'); r(3, 31, 34, 9, '#8f8b86'); for (var x = 4; x < 36; x += 8) { r(x, 33, 6, 3, '#aaa59d'); r(x + 3, 37, 6, 3, '#7a756f'); } r(3, 40, 34, 2, O); r(9, 22, 3, 6, '#f4e6b8'); r(29, 23, 3, 6, '#f4e6b8'); r(10, 23, 1, 3, '#c0392b'); r(30, 24, 1, 3, '#c0392b'); }, 20, 42); };
  A.stele = function () { return cv(20, 32, function (r) { r(0, 25, 20, 7, O); r(1, 26, 18, 5, '#8f8b86'); r(3, 2, 14, 25, O); r(4, 3, 12, 23, '#b0aaa0'); r(5, 1, 10, 2, O); for (var y = 7; y < 23; y += 4) { r(6, y, 3, 2, '#6d6862'); r(11, y, 3, 2, '#6d6862'); } r(4, 14, 5, 1, '#6bb381'); }, 10, 30); };
  A.dummy = function (el) { return cv(22, 34, function (r, c) { r(10, 12, 3, 22, '#5c3a28'); r(2, 14, 18, 4, O); r(3, 15, 16, 2, '#c9a35c'); r(5, 12, 13, 15, O); r(6, 13, 11, 13, '#d9b56c'); blob(r, 11, 7, 6, 6, O); blob(r, 11, 7, 5, 5, '#e8cc8c'); r(6, 20, 11, 2, '#8a5a36'); r(8, 6, 2, 2, O); r(13, 6, 2, 2, O); }, 11, 32); };
  A.desk = function () { return cv(34, 18, function (r) { r(0, 3, 34, 9, O); r(1, 4, 32, 6, '#8a5436'); r(1, 4, 32, 1, '#c48457'); r(3, 11, 3, 7, O); r(28, 11, 3, 7, O); r(9, 1, 13, 7, '#f8efd8'); r(11, 3, 2, 4, '#c0392b'); r(15, 3, 5, 1, '#c0392b'); r(25, 2, 5, 4, '#1b1720'); r(24, 0, 1, 6, '#c9a35c'); }, 17, 16); };
  A.shelf = function (s) { var q = A.rng(s || 9), P = ['#a34434', '#34638f', '#d1a045', '#4b7a5b', '#ece0c2', '#6a558f']; return cv(48, 52, function (r) { r(0, 0, 48, 52, O); r(1, 1, 46, 50, '#6d4430'); r(1, 1, 46, 2, '#a56a48'); for (var k = 0; k < 3; k++) { r(3, 5 + k * 15, 42, 12, '#2c1b18'); var x = 4; while (x < 42) { var w = 2 + (q() * 4 | 0), h = 7 + (q() * 4 | 0); if (q() > .12) { r(x, 17 + k * 15 - h, w, h, P[q() * 6 | 0]); r(x, 17 + k * 15 - h + 2, w, 1, '#ffffff66'); } x += w + (q() > .8 ? 2 : 0); } } }, 24, 50); };
  A.drawers = function () { return cv(64, 46, function (r) { r(0, 0, 64, 46, O); r(1, 1, 62, 44, '#7a4a30'); r(1, 1, 62, 2, '#b5774e'); for (var y = 0; y < 4; y++) for (var x = 0; x < 6; x++) { r(3 + x * 10, 5 + y * 10, 8, 8, '#4c2b1e'); r(4 + x * 10, 6 + y * 10, 6, 6, '#a5694a'); r(6 + x * 10, 9 + y * 10, 2, 1, '#e0b354'); r(5 + x * 10, 7 + y * 10, 4, 1, '#f3e4c0'); } }, 32, 44); };
  A.bed = function (col) { return cv(34, 46, function (r) { r(0, 0, 34, 46, O); r(1, 1, 32, 44, '#f2ead8'); r(5, 3, 24, 9, O); r(6, 4, 22, 7, '#fffaf0'); r(6, 4, 3, 7, col); r(25, 4, 3, 7, col); r(1, 15, 32, 30, col); r(1, 15, 32, 4, '#fffaf0'); for (var y = 24; y < 44; y += 7) for (var x = 5 + (y % 2) * 4; x < 30; x += 8) r(x, y, 3, 2, '#ffffff66'); }, 17, 44); };
  A.mirror = function () { return cv(22, 34, function (r) { r(1, 0, 20, 30, O); r(2, 1, 18, 28, '#8a5436'); r(4, 3, 14, 22, '#a9cfe0'); r(5, 4, 4, 12, '#e6f6fb'); r(3, 29, 3, 5, O); r(16, 29, 3, 5, O); }, 11, 32); };
  A.screen = function () { return cv(64, 40, function (r) { for (var i = 0; i < 4; i++) { r(i * 16, i % 2, 16, 39 - i % 2, O); r(i * 16 + 1, 1 + i % 2, 14, 36, '#f1e4c4'); r(i * 16 + 1, 30, 14, 7, '#2f5fa0'); r(i * 16 + 3, 20 - i, 9, 11 + i, '#3f7a63'); r(i * 16 + 5, 17 - i, 5, 4, '#6bb381'); } r(10, 6, 6, 6, '#d8443a'); r(43, 6, 6, 6, '#f7f3e6'); r(43, 6, 6, 1, '#cfc7ac'); }, 32, 38); };
  A.moonjar = function () { return cv(22, 30, function (r) { r(3, 23, 16, 7, O); r(4, 24, 14, 5, '#7a4a30'); blob(r, 11, 13, 10, 10, O); blob(r, 11, 13, 9, 9, '#f2f1ec'); blob(r, 8, 11, 4, 5, '#fff'); r(7, 2, 8, 3, O); r(8, 2, 6, 2, '#dcdad2'); }, 11, 28); };
  A.bonsai = function () { return cv(28, 30, function (r) { r(6, 23, 16, 7, O); r(7, 24, 14, 5, '#3a5f8a'); r(13, 12, 3, 12, '#6d4430'); blob(r, 9, 11, 8, 4, '#173a2c'); blob(r, 9, 11, 7, 3, '#3f8763'); blob(r, 19, 7, 8, 5, '#173a2c'); blob(r, 19, 7, 7, 4, '#4f9a6c'); }, 14, 28); };
  A.cushion = function () { return cv(26, 18, function (r) { blob(r, 13, 12, 12, 5, O); blob(r, 13, 11, 11, 4, '#c24a5a'); blob(r, 13, 8, 7, 4, O); blob(r, 13, 8, 6, 3, '#f1c48a'); r(6, 2, 7, 6, O); r(7, 3, 5, 4, '#f1c48a'); r(7, 1, 1, 2, O); r(11, 1, 1, 2, O); r(8, 5, 1, 1, O); r(10, 5, 1, 1, O); r(15, 6, 1, 4, '#d98a4a'); r(18, 7, 1, 3, '#d98a4a'); }, 13, 16); };
  A.table = function () { return cv(56, 26, function (r) { r(0, 6, 56, 13, O); r(1, 7, 54, 10, '#a5694a'); r(1, 7, 54, 1, '#d39a6c'); r(4, 18, 4, 8, O); r(48, 18, 4, 8, O); [[9, '#f7f3e6'], [22, '#c0563a'], [35, '#8fbf6a'], [47, '#f0c65a']].forEach(function (d) { blob(r, d[0], 10, 5, 3, O); blob(r, d[0], 9, 4, 2, '#fff'); r(d[0] - 2, 8, 5, 2, d[1]); }); }, 28, 24); };
  A.cauldron = function () { return cv(34, 32, function (r) { r(3, 18, 28, 14, O); r(4, 19, 26, 12, '#8a5a44'); r(12, 23, 10, 9, '#1a0f14'); r(14, 26, 6, 5, '#ff9b3d'); r(15, 28, 4, 3, '#ffe08a'); blob(r, 17, 14, 15, 8, O); blob(r, 17, 13, 14, 6, '#3a3a46'); blob(r, 17, 11, 11, 3, '#7fe0b4'); r(11, 10, 4, 1, '#d2ffe9'); }, 17, 30); };
  A.stall = function () { return cv(60, 52, function (r, c) { r(3, 12, 3, 40, '#5c3a28'); r(54, 12, 3, 40, '#5c3a28'); r(0, 4, 60, 14, O); for (var x = 1; x < 59; x += 8) { r(x, 5, 4, 12, '#c24a3a'); r(x + 4, 5, Math.min(4, 59 - x - 4), 12, '#f3e4c0'); } r(2, 32, 56, 20, O); r(3, 33, 54, 18, '#8a5436'); r(3, 33, 54, 3, '#c48457'); [['#f0c65a', 8], ['#7fe0b4', 18], ['#ffd9e6', 28], ['#fff', 38], ['#b58cff', 48]].forEach(function (p) { r(p[1] - 1, 26, 7, 8, O); r(p[1], 27, 5, 6, p[0]); }); r(18, 39, 24, 10, '#f3e4c0'); han(c, '만물', 30, 45, '#3a2018', 12); }, 30, 50); };
  A.rock = function (s) { return cv(26, 20, function (r) { blob(r, 13, 11, 12, 8, O); blob(r, 13, 11, 11, 7, '#7d7a82'); blob(r, 10, 8, 6, 3, '#a9a6ad'); r(16, 14, 5, 2, '#5d9a6a'); }, 13, 18); };
  A.sign = function (t) { return cv(16 + t.length * 11, 26, function (r, c) { var w = 16 + t.length * 11; r(w / 2 - 1, 12, 3, 14, '#5c3a28'); r(0, 0, w, 16, O); r(1, 1, w - 2, 14, '#c9a06a'); r(1, 1, w - 2, 1, '#ecca96'); han(c, t, w / 2, 9, '#3a2018', 12); }); };
  A.city = function (w) {   // 2030년 종로 골목의 건물들
    var q = A.rng(41); return cv(w, 150, function (r, c) {
      var x = 0, i = 0, N = ['#ff5f8f', '#4fd6ff', '#ffd23f', '#8cff9a'], T = ['국밥', '필방', '한약', '노래방', '만화방', '전당포'];
      while (x < w) { var bw = 46 + (q() * 30 | 0), bh = 90 + (q() * 56 | 0), y = 150 - bh, base = ['#2a2f4a', '#33304e', '#252a40'][i % 3]; r(x, y, bw, bh, '#12121f'); r(x + 1, y + 1, bw - 2, bh, base); for (var yy = y + 7; yy < 104; yy += 13) for (var xx = x + 6; xx < x + bw - 8; xx += 12) { var on = q() > .5; r(xx, yy, 7, 7, on ? '#ffdf94' : '#1b1f35'); if (on) r(xx, yy + 5, 7, 2, '#d79a5a'); } r(x + 3, 116, bw - 6, 34, '#171826'); r(x + 5, 122, bw - 10, 28, q() > .4 ? '#ffcf7a' : '#3c4468'); r(x + 5, 135, bw - 10, 1, '#171826'); var n = N[i % 4], tt = T[i % 6]; r(x + 4, 104, bw - 8, 18, '#0d0d18'); r(x + 4, 104, bw - 8, 1, n); r(x + 4, 121, bw - 8, 1, n); han(c, tt, x + bw / 2, 114, n, 12); x += bw; i++; }
    }, 0, 150);
  };

  /* 새끼 신수 (따라다님) — 두 장 */
  var PETS = {
    cheong: ['..YY..Y..', '.OBBBBO..', 'OBWBBWBO.', 'OBKBBKBO.', '.OBLLBO.O', '..OBBBOBO', '.OLBBBBO.', '.OBOOBO..'],
    ju: ['...RR....', '..ORRO...', '.ORRRRO..', 'YRKRRKO.R', '.ORRRRORR', 'ORLLRRRRO', '.OLLRRRO.', '..OYOYO..'],
    baek: ['.OO..OO..', '.OWOOWO..', 'OWWKWWWO.', 'OKWWWKWO.', '.OWPPWO.O', '.OWKWWKOW', 'OWWWWWWWO', '.OWOOWO..'],
    hyeon: ['.........', '..OOOOO..', '.OVGVGVO.', 'OVGVGVGVO', 'OGVGVGVOO', '.OOOOOOKL', '.LLLLLLLO', '..LO.LO..']
  };
  A.pet = function (house) { var m = { O: O, Y: '#ffd23f', B: '#5db8f2', L: house === 'hyeon' ? '#8fc7a0' : house === 'ju' ? '#ffd9a0' : '#cfefff', W: '#ffffff', K: '#1a1420', R: '#f0573c', P: '#ffb4c4', V: '#5a4fc0', G: '#8f86f4' }; return cv(9, 8, function (r) { PETS[house].forEach(function (row, y) { for (var x = 0; x < 9; x++) if (row[x] !== '.') r(x, y, 1, 1, m[row[x]]); }); }, 5, 8); };

  /* 4급 부정: 오행 빛을 띤 먹 덩어리 */
  A.gwi = function (col, f) {
    return cv(24, 24, function (r) {
      var h = f ? 8 : 9, cy = f ? 14 : 13;
      blob(r, 12, cy, 10, h, '#0c0a14'); blob(r, 12, cy, 9, h - 1, '#251f35'); blob(r, 9, cy - 3, 4, 3, '#3d3454');
      [[4, 3], [11, 1], [18, 4]].forEach(function (p, i) { var k = (i + f) % 2; r(p[0], p[1] + k + 1, 3, 5, '#0c0a14'); r(p[0] + 1, p[1] + k, 1, 4, col); });
      r(6, cy - 2, 4, 5, col); r(14, cy - 2, 4, 5, col); r(7, cy - 1, 2, 3, '#fff'); r(15, cy - 1, 2, 3, '#fff'); r(9, cy + 4, 6, 1, col);
      for (var i = 0; i < 4; i++) r(3 + i * 5, 21 + ((i + f) % 2), 3, 2, '#0c0a14');
    }, 12, 22);
  };
})(window.HD);
