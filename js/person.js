/* 서천학당 사람 도트. 그림 파일 없이 부위마다 층을 나눠 직접 그린다.
   점마다 재질(다섯 단계 색)과 면의 방향을 함께 적어 두어, 밤에는 등불 쪽 가장자리가 밝아진다.
   (층 · 면 방향 · 발 디딤을 다루는 방식은 Wet Pixels 를 참고했고 그림과 코드는 새로 만들었다)
   화폭 56×58, 발밑 기준점 (28, 54). 학생 키 37점, 어른 39점. */
window.HD = window.HD || {};
(function (H) {
  'use strict';
  var W = 56, HT = 58, AX = 28, AY = 54, INK = '#0d0a18';

  // ── 색 ──
  var mixMemo = {};
  function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  H.mix = function (a, b, t) { var k = a + b + t; if (mixMemo[k]) return mixMemo[k]; var p = rgb(a), q = rgb(b), s = '#'; for (var i = 0; i < 3; i++) s += ('0' + Math.round(p[i] + (q[i] - p[i]) * t).toString(16)).slice(-2); if (Object.keys(mixMemo).length > 4000) mixMemo = {}; return mixMemo[k] = s; };
  var mix = H.mix;
  /* 어두워질수록 남보라로, 밝아질수록 볕 색으로 기운다 */
  function ramp(b) { return [mix(b, '#150f33', .7), mix(b, '#231848', .4), b, mix(b, '#fff1cf', .3), mix(b, '#fffaf0', .62)]; }
  function skinRamp(s) { return [mix(s, '#5e2342', .62), mix(s, '#b4505c', .34), s, mix(s, '#fffaf0', .4), mix(s, '#ffffff', .7)]; }
  var CLOTH = ['#100d1d', '#1c1830', '#2b2643', '#433d62', '#6b648f'], WHITE = ['#6d6a8c', '#b4b2cc', '#eeeaf2', '#fffdf8', '#ffffff'], SHOE = ['#0d0a16', '#191526', '#2a243a', '#4a4262', '#6b648f'], GOLD = ['#6b4214', '#a9721f', '#e3b344', '#ffdf85', '#fff6d0'];

  H.HOUSES = {
    cheong: { id: 'cheong', name: '청룡', han: '靑龍', dir: '동', el: '木', virtue: '인(仁)', color: '#2f9be6', dark: '#1c5f9c', light: '#a9dcff', power: '생장', powerDesc: '상처를 아물리고, 둘레의 괴이를 뿌리로 묶는다', img: 'cheongryong', dorm: '청룡재', pet: '새끼 청룡' },
    ju: { id: 'ju', name: '주작', han: '朱雀', dir: '남', el: '火', virtue: '예(禮)', color: '#ea4a32', dark: '#98261a', light: '#ffc0a4', power: '정화', powerDesc: '둘레를 불길로 태워 오염을 떼어 낸다', img: 'jujak', dorm: '주작재', pet: '새끼 주작' },
    baek: { id: 'baek', name: '백호', han: '白虎', dir: '서', el: '金', virtue: '의(義)', color: '#eef2f6', dark: '#98a4b2', light: '#ffffff', power: '결계', powerDesc: '잠시 어떤 공격도 막는 결계를 친다', img: 'baekho', dorm: '백호재', pet: '새끼 백호' },
    hyeon: { id: 'hyeon', name: '현무', han: '玄武', dir: '북', el: '水', virtue: '지(智)', color: '#7a6ff0', dark: '#463ca0', light: '#c9c4ff', power: '은폐', powerDesc: '기척을 지운다. 숨은 채 던진 첫 술법은 두 배로 아프다', img: 'hyeonmu', dorm: '현무재', pet: '새끼 현무' }
  };
  H.LOOK_COLORS = {
    hair: { '#2b2321': '검정', '#5b3a24': '갈색', '#a8713f': '밤색', '#dcb990': '연갈색', '#c4b6ae': '연베이지갈색', '#f6f3ee': '흰색', '#9b9ca3': '은회색', '#f2a0bf': '분홍', '#f8cbdb': '연분홍', '#d8443a': '빨강', '#6cb35e': '초록', '#7fdcc8': '민트', '#3f5fa8': '남색', '#7a5ab0': '보라' },
    eye: { '#6b4428': '갈색', '#3b2a22': '짙은 갈색', '#1f1a1c': '검정', '#a3877a': '베이지브라운', '#e8b62a': '노랑', '#3f7fd9': '파랑', '#4fae8a': '초록', '#9a6ad8': '보라', '#f07aa6': '분홍', '#d8443a': '빨강', '#9097a0': '회색', '#f4f4f8': '하양' },
    glass: { '#d4a44a': '금', '#c9ccd2': '은', '#2b2321': '검정', '#6a4a3a': '갈색', '#e86a9a': '분홍', '#3f7fd9': '파랑', '#c0392b': '빨강', '#4fae8a': '초록', '#9a6ad8': '보라' }
  };
  H.NORIGAE = {
    maedeup: { name: '매듭 노리개', gem: '#f0c65a', shape: ['.X.', 'XXX', '.X.'] },
    nabi: { name: '나비 노리개', gem: '#ffb3cd', shape: ['X.X', 'XXX', 'X.X'] },
    bakjwi: { name: '박쥐 노리개', gem: '#b58cff', shape: ['X.X', 'XXX', '.X.'] },
    horibyeong: { name: '호리병 노리개', gem: '#6fd6a6', shape: ['.X.', '.X.', 'XXX'] },
    dal: { name: '달항아리 노리개', gem: '#ffffff', shape: ['XXX', 'XXX', '.X.'] }
  };

  // ── 화폭: 점마다 재질 · 면 방향 · 층 번호 ──
  function Paper() { this.n = 0; this.p = new Array(W * HT); }
  /* rows: [y, x0, x1]. ny: 위에서 아래로 가며 바뀌는 면의 기울기, round: 옆으로 둥근 정도, b: 밝기 더하기 */
  Paper.prototype.part = function (r, rows, o) {
    o = o || {}; var id = ++this.n, n0 = o.ny ? o.ny[0] : -.7, n1 = o.ny ? o.ny[1] : .7, rd = o.round === undefined ? .9 : o.round;
    for (var i = 0; i < rows.length; i++) { var y = rows[i][0], a = rows[i][1], b = rows[i][2], t = rows.length > 1 ? i / (rows.length - 1) : .5; if (y < 0 || y >= HT) continue; for (var x = Math.max(0, a); x <= Math.min(W - 1, b); x++) this.p[y * W + x] = { r: r, nx: b > a ? ((x - a) / (b - a) * 2 - 1) * rd : 0, ny: n0 + (n1 - n0) * t, b: o.b || 0, id: id, t: -1, s: o.soft }; }
    return id;
  };
  /* 이미 그린 면 위의 한 점. t 는 색 단계 */
  Paper.prototype.dot = function (r, t, x, y, glow) { if (x < 0 || y < 0 || x >= W || y >= HT) return; var q = this.p[y * W + x]; this.p[y * W + x] = { r: r, nx: q ? q.nx : 0, ny: q ? q.ny : 0, b: 0, id: q ? q.id : ++this.n, t: t, g: glow }; };
  Paper.prototype.fold = function (x, y, d) { var q = this.p[y * W + x]; if (q && q.t < 0) q.b += d; };
  Paper.prototype.at = function (x, y) { return x < 0 || y < 0 || x >= W || y >= HT ? undefined : this.p[y * W + x]; };
  /* lit: { dx, dy, k, c } 등불이 있는 쪽 · 세기 · 빛깔 */
  Paper.prototype.ink = function (flip, lit) {
    var cv = document.createElement('canvas'); cv.width = W; cv.height = HT; cv.ax = AX; cv.ay = AY; var c = cv.getContext('2d'), P = this, sg = flip ? -1 : 1;
    function at(x, y) { return P.at(flip ? W - 1 - x : x, y); }
    for (var y = 0; y < HT; y++) for (var x = 0; x < W; x++) {
      var q = at(x, y), col;
      if (q) {
        var t = q.t, nx = q.nx * sg;
        if (t < 0) {
          var l = -nx * .42 - q.ny * .6 + q.b; t = l > .8 ? 4 : l > .3 ? 3 : l > -.42 ? 2 : 1;
          var up = at(x, y - 1), lf = at(x - 1, y), rt = at(x + 1, y), dn = at(x, y + 1);
          if (up && up.id > q.id && !up.g && !(q.s && up.r === q.r)) t = Math.max(0, t - 1);
          if (!q.s) if (lf && lf.id > q.id && lf.r === q.r || rt && rt.id > q.id && rt.r === q.r || dn && dn.id > q.id && dn.r === q.r) t = 0;
        }
        var nl = 0, edge = 0;
        if (lit && !q.g) { nl = Math.max(0, nx * lit.dx + q.ny * lit.dy); edge = !at(x + Math.round(lit.dx), y + Math.round(lit.dy)) ? 1 : 0; if (q.t < 0 && nl > .45 && t < 3 && lit.k > 1) t++; }
        col = q.r[t]; if (nl || edge) { var a = Math.round(Math.min(.75, (nl * .3 + edge * .5) * lit.k / 2) * 8) / 8; if (a) col = mix(col, lit.c, a); }
      } else {
        var near = at(x, y + 1) || at(x, y - 1) || at(x + 1, y) || at(x - 1, y); if (!near || near.g) continue; col = mix(near.r[0], INK, .62);
      }
      c.fillStyle = col; c.fillRect(x, y, 1, 1);
    }
    return cv;
  };

  // ── 도움 함수 ──
  function C(y, ws, dx) { dx = dx || 0; return ws.map(function (w, i) { return [y + i, AX - w + dx, AX - 1 + w + dx]; }); }   // 가운데 맞춤
  function mir(rows) { return rows.map(function (r) { return [r[0], W - 1 - r[2], W - 1 - r[1]]; }); }
  function sh(rows, dx, dy) { return rows.map(function (r) { return [r[0] + (dy || 0), r[1] + (dx || 0), r[2] + (dx || 0)]; }); }

  // ── 동작표 ── A 발과 B 발은 세 장 차이로 같은 걸음을 밟는다
  var GAIT = [[5, 0], [2, 0], [-1, 0], [-4, 1], [-2, 3], [3, 2]], BOB = [1, 0, 0, 1, 0, 0];
  function poseOf(act, i) {
    if (act === 'walk') { var a = GAIT[i % 6], b = GAIT[(i + 3) % 6]; return { act: act, bob: BOB[i % 6], A: a, B: b, sway: [1, 1, 0, -1, -1, 0][i % 6], arm: Math.round(-a[0] * .7), lag: [0, -1, -1, 0, -1, -1][i % 6] }; }
    if (act === 'dash') return { act: act, bob: 2, A: [6, 1], B: [-5, 1], sway: 2, arm: -3, lag: -1, lean: 1 };
    if (act === 'cast') return { act: act, bob: i ? 1 : 0, A: [3, 0], B: [-3, 0], sway: i ? 1 : 0, arm: 0, cast: i + 1, lag: 0 };
    if (act === 'hurt') return { act: act, bob: 1, A: [3, 0], B: [-2, 0], sway: -1, arm: 3, lag: -1 };
    var k = i % 4; return { act: 'idle', bob: k > 1 ? 1 : 0, A: [1, 0], B: [-1, 0], sway: k === 1 ? 1 : 0, arm: 0, lag: k === 2 ? -1 : 0 };
  }

  // ── 머리카락 ──
  /* 앞모습 앞머리: 왼쪽 끝부터 스무 칸이 각각 어느 줄까지 내려오는지 */
  var BANG = {
    trident: [33, 32, 30, 28, 26, 25, 26, 25, 27, 29, 29, 27, 25, 26, 25, 26, 28, 30, 32, 33],
    part55: [34, 33, 32, 30, 28, 27, 26, 25, 24, 22, 22, 24, 25, 26, 27, 28, 30, 32, 33, 34],
    part28: [33, 32, 31, 29, 27, 27, 26, 27, 26, 25, 25, 24, 23, 22, 21, 23, 26, 29, 32, 33],
    twoblock: [27, 27, 25, 26, 27, 26, 25, 26, 27, 26, 25, 27, 26, 25, 26, 27, 25, 26, 27, 27],
    slick: [31, 30, 28, 26, 24, 24, 23, 23, 23, 22, 22, 23, 23, 23, 24, 24, 26, 28, 30, 31]
  };
  var SIDEB = {   // 옆모습: 이마 쪽부터 열네 칸
    trident: [26, 28, 27, 25, 26, 27, 26, 27, 29, 30, 32, 32, 31, 30], part55: [23, 25, 26, 27, 28, 29, 30, 31, 32, 33, 33, 32, 31, 30], part28: [25, 27, 26, 27, 27, 27, 28, 29, 31, 32, 33, 32, 31, 30],
    twoblock: [26, 27, 26, 25, 26, 25, 25, 25, 26, 27, 28, 28, 27, 27], slick: [22, 23, 23, 23, 24, 24, 25, 26, 27, 28, 30, 30, 28, 27]
  };
  var DOME = [5, 7, 8, 9, 10, 10];   // 정수리 반폭 (17줄부터)
  function topAt(x) { var d = x < AX ? AX - x : x - AX + 1; for (var i = 0; i < DOME.length; i++) if (d <= DOME[i]) return 17 + i; return 23; }
  function bangs(P, ch, hy) {
    var L = BANG[ch.hairStyle] || BANG.trident, id = ++P.n;
    for (var i = 0; i < 20; i++) {
      var x = 18 + i, y0 = topAt(x), y1 = L[i], lo = (L[i - 1] || 0) > y1 && (L[i + 1] || 0) > y1, hue = ch.bR && (i === 5 || i === 6) ? ch.bR : ch.hR;
      for (var y = y0; y <= y1; y++) {
        var u = (y - y0) / Math.max(1, y1 - y0), b = 0, ring = y - 20 - Math.round(Math.abs(i - 9.5) * .22);
        if (ring >= 0 && ring < 2 && i > 2 && i < 17 && i % 5 !== 4) b += ring ? .35 : .8;   // 머릿결 윤기
        if (y === y1) b -= .55; if (lo && u > .45) b -= .7; if (i % 5 === 4 && u > .3) b -= .45;
        P.p[(y + hy) * W + x] = { r: hue, nx: (i - 9.5) / 10 * .5, ny: -.75 + u * 1.1, b: b, id: id, t: -1 };
      }
    }
  }
  function strands(P, rows, every, d) { rows.forEach(function (r) { for (var x = r[1] + 2; x < r[2]; x++) if ((x + (r[0] >> 3)) % every === 0) P.fold(x, r[0], d); }); }
  /* 묶은 머리 한 가닥. 위에서 아래로, 폭이 줄고 끝이 흔들린다 */
  function tail(P, ch, x, y, n, w, o) {
    o = o || {}; var rows = [], i, out = o.out || 0, lag = o.lag || 0;
    for (i = 0; i < n; i++) { var u = i / n, ww = Math.max(1, Math.round(w * (u < .18 ? .7 + u * 1.7 : 1 - Math.pow(u, 2.2) * .75))), cx = x + Math.round(out * Math.sin(Math.min(1, u * 1.6) * 1.57) + lag * u * 2); rows.push([y + i, cx - (ww >> 1), cx - (ww >> 1) + ww - 1]); }
    P.part(ch.hR, rows, { ny: [-.6, .6] });
    if (o.braid) { rows.forEach(function (r, k) { var m = k % 4; if (m === 0) for (var q = r[1]; q <= r[2]; q++) P.dot(ch.hR, 1, q, r[0]); else if (m === 1) P.dot(ch.hR, 3, r[1] + 1, r[0]); });
      var e = rows[rows.length - 1], ex = e[1] + e[2] >> 1; P.part(ch.gR, [[e[0], ex - 1, ex + 1], [e[0] + 1, ex - 2, ex + 2], [e[0] + 2, ex - 2, ex + 2], [e[0] + 3, ex - 1, ex + 2], [e[0] + 4, ex - 1, ex + 1]]); P.dot(GOLD, 3, ex, e[0] + 2); }
    else strands(P, rows, 3, -.5);
    if (!o.noTie) { var a = rows[0]; P.part(ch.gR, [[y, a[1] - 1, a[2] + 1], [y + 1, a[1] - 1, a[2] + 1]]); }
  }
  function tieLen(ch) { return ch.hairLen === 'long' ? 20 : ch.hairLen === 'bob' ? 13 : 8; }

  // ── 얼굴 ──
  function eyeF(P, ch, x, hy, s, face, col) {   // x: 눈 왼쪽 칸, s: 바깥쪽 방향
    var L = ch.lash, E = ramp(col), out = s < 0 ? x - 1 : x + 3, y = 28 + hy, i;
    if (face === 'blink') { for (i = 0; i < 3; i++) P.dot(L, 0, x + i, y + 2); P.dot(L, 0, out, y + 1); return; }
    if (face === 'happy') { P.dot(L, 0, x, y + 2); P.dot(L, 0, x + 1, y + 1); P.dot(L, 0, x + 2, y + 2); P.dot(L, 0, out, y + 3 - 1); return; }
    if (face === 'hot') { [[0, 0], [1, 1], [0, 2]].forEach(function (k) { P.dot(L, 0, s < 0 ? x + k[0] : x + 2 - k[0], y + k[1]); P.dot(L, 0, s < 0 ? x + k[0] + 1 : x + 1 - k[0], y + k[1]); }); return; }
    var half = face === 'flat' ? 1 : 0;
    for (i = 0; i < 3; i++) P.dot(L, 0, x + i, y - 1 + half); P.dot(L, 0, out, y + half);
    for (var r = half; r < 4; r++) for (i = 0; i < 3; i++) P.dot(E, r === 0 ? 0 : r === 1 ? (i === 1 ? 0 : 1) : r === 2 ? (i === 1 ? 0 : 2) : 3, x + i, y + r);
    P.dot(WHITE, 4, x, y + half); if (!half) P.dot(WHITE, 4, x, y + 1); P.dot(WHITE, 3, x + 2, y + 3);
    P.dot(WHITE, 2, out, y + 1 + half); P.dot(WHITE, 1, out, y + 2);
  }
  function mouth(P, ch, x, y, face, side) {
    var R = [['#7a2238', '#7a2238', '#c2485a', '#f08a8a', '#fff']][0], D = ch.sR;
    if (face === 'happy') { P.dot(R, 0, x - 1, y); P.dot(R, 2, x, y); if (!side) { P.dot(R, 2, x + 1, y); P.dot(R, 0, x + 2, y); P.dot(R, 3, x, y + 1); P.dot(R, 3, x + 1, y + 1); } }
    else if (face === 'm' || face === 'hot') { P.dot(R, 0, x, y); P.dot(R, 2, x, y + 1); if (!side) { P.dot(R, 0, x + 1, y); P.dot(R, 2, x + 1, y + 1); } }
    else { P.dot(D, 0, x, y); if (!side) P.dot(D, 0, x + 1, y); }
  }
  function brow(P, ch, x, hy, s, face) { var y = 25 + hy, d = face === 'm' || face === 'hot' ? 1 : 0; [0, 1, 2].forEach(function (i) { var inner = s < 0 ? i === 2 : i === 0, q = P.at(x + i, y + (inner ? d : 0)); if (q && q.r === ch.sR) P.dot(ch.hR, 1, x + i, y + (inner ? d : 0)); }); }
  function gearF(P, ch, hy) {
    var y = 28 + hy, G = ch.glR;
    if (ch.eyepatch) { var K = ch.eyepatch === 'white' ? WHITE : SHOE; P.part(K, [[y - 1, 32, 36], [y, 31, 36], [y + 1, 31, 36], [y + 2, 31, 36], [y + 3, 32, 35], [y + 4, 33, 34]]); for (var i = 0; i < 9; i++) P.dot(K, 1, 31 - i, y - 1 - (i * .5 | 0)); }
    if (!ch.glasses) return;
    [[20, 25], [30, 35]].forEach(function (e, n) { if (n && ch.eyepatch) return; var x; for (x = e[0]; x <= e[1]; x++) { var c = ch.glasses === 'round' && (x === e[0] || x === e[1]); if (!c) { P.dot(G, 2, x, y - 1); P.dot(G, 1, x, y + 4); } } for (var k = 0; k < 4; k++) { P.dot(G, 2, e[0], y + k); P.dot(G, 1, e[1], y + k); } if (ch.glasses === 'sun') for (x = e[0] + 1; x < e[1]; x++) for (k = 0; k < 4; k++) P.dot(SHOE, k === 0 && x < e[0] + 3 ? 4 : 1, x, y + k); });
    [26, 27, 28, 29].forEach(function (x) { P.dot(G, 2, x, y + 1); });
  }

  // ── 앞 · 뒤 ──
  function legsFB(P, ch, q, back) {
    [[q.A, 0], [q.B, 1]].forEach(function (k) {
      var up = k[0][1], m = k[1] ? mir : function (r) { return r; }, robe = ch.bottom !== 'baji';
      if (!robe) P.part(ch.cR, m([[43 - up, 21, 27], [44 - up, 20, 27], [45 - up, 20, 27], [46 - up, 19, 26], [47 - up, 19, 26], [48 - up, 19, 26], [49 - up, 20, 26]]), { b: -.05 });
      P.part(robe ? WHITE : ch.gR, m([[50 - up, 21, 25]])); P.part(WHITE, m([[51 - up, 21, 25]]));
      P.part(SHOE, m([[52 - up, 20, 25], [53 - up, 20, 25]])); if (!back) { var x = k[1] ? 33 : 22; P.dot(ch.gR, 2, x, 52 - up); P.dot(WHITE, 1, k[1] ? 31 : 24, 52 - up); }
      if (!robe) { var f = k[1] ? 32 : 23; P.fold(f, 46 - up, -.8); P.fold(f, 47 - up, -.8); P.fold(f, 48 - up, -.8); P.fold(f - 1, 47 - up, .5); }
    });
  }
  function hem(P, ch, rows, n) { var R = rows.slice(-n); P.part(ch.gR, R, { ny: [-.1, .5] }); R.slice(-1).forEach(function (r) { for (var x = r[1] + 1; x < r[2]; x += 3) P.dot(GOLD, 3, x, r[0] - 1); }); }
  function folds(P, rows, ks, cx) { rows.forEach(function (r) { var w = (r[2] - r[1] + 1) / 2, m = (r[1] + r[2] + 1) / 2; ks.forEach(function (k) { var x = Math.round(m + k * w); P.fold(x, r[0], -.95); P.fold(x - 1, r[0], .42); }); }); }
  function lowerFB(P, ch, q, back) {
    var t = ch.tall, rows, ws;
    if (ch.bottom === 'skirt') { rows = C(41, [7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12]).map(function (r, i) { var s = i > 5 ? q.sway * (i > 8 ? 1 : .6) : 0; return [r[0], r[1] + Math.round(s), r[2] + Math.round(s)]; }); P.part(ch.cR, rows, { ny: [-.5, .35] }); folds(P, rows, [-.62, -.22, .2, .6]); hem(P, ch, rows, 2); }
    else if (ch.bottom === 'dopo') { rows = C(41 - t, [7, 8, 8, 8, 9, 9, 9, 10, 10, 10, 10].concat(t ? [10, 10] : [])).map(function (r, i) { var s = i > 7 ? q.sway : 0; return [r[0], r[1] + s, r[2] + s]; }); P.part(ch.cR, rows, { ny: [-.5, .4] }); folds(P, rows, back ? [-.5, .02, .5] : [-.55, .55]); rows.slice(-1).forEach(function (r) { for (var x = r[1]; x <= r[2]; x++) P.dot(ch.gR, 1, x, r[0]); }); if (!back) rows.slice(3).forEach(function (r, i) { P.dot(ch.gR, i % 4 ? 2 : 1, 28 + (i > 4 ? q.sway : 0), r[0]); P.fold(29 + (i > 4 ? q.sway : 0), r[0], -1); }); }
    else { P.part(ch.cR, C(41, [7, 7, 7]), { b: -.1 }); }
  }
  var ARM = [[37, 20, 22], [38, 19, 22], [39, 18, 22], [40, 17, 22], [41, 17, 22], [42, 16, 22], [43, 16, 21], [44, 16, 21]];
  function armFB(P, ch, by, right, dy, cast, glow) {
    var m = right ? mir : function (r) { return r; };
    if (cast) {   // 부적을 던지는 팔
      var hi = cast === 1, d = hi ? -5 : 0, rows = [[38, 15, 22], [39, 13, 22], [40, 13, 22], [41, 13, 21], [42, 13, 19], [43, 14, 17]].map(function (r, i) { return [r[0] + by + (hi ? Math.round(-3 + i * .3) : 0), r[1], r[2]]; });
      P.part(ch.cR, m(rows), { ny: [-.8, .5] }); var y0 = rows[1][0];
      P.part(ch.gR, m([[y0, 12, 13], [y0 + 1, 12, 13], [y0 + 2, 12, 13], [y0 + 3, 13, 14]])); P.part(ch.sR, m([[y0, 9, 11], [y0 + 1, 8, 11], [y0 + 2, 9, 11]]));
      if (hi) paperCharm(P, right ? 48 : 7, y0 - 8, glow); else [[6, -1], [5, 1], [7, 3], [4, 0]].forEach(function (k, i) { P.dot(glow, 3 + i % 2, right ? 55 - k[0] : k[0], y0 + 1 + k[1], 1); }); return;
    }
    var a = sh(ARM, 0, by + dy); P.part(ch.cR, m(a), { ny: [-.75, .5] }); P.fold(right ? 36 : 19, 41 + by + dy, -.8); P.fold(right ? 35 : 20, 42 + by + dy, -.8);
    P.part(ch.gR, m([[45 + by + dy, 17, 21]])); P.part(ch.sR, m([[46 + by + dy, 18, 20], [47 + by + dy, 18, 20]]));
  }
  function paperCharm(P, x, y, glow) { var Y = ['#a9721f', '#e3b344', '#ffe08a', '#fff2b8', '#ffffff'], R = ['#8e1f22', '#b52a2a', '#c0392b', '#e05a4a', '#fff'], n = P.part(Y, [[y, x - 2, x + 2], [y + 1, x - 2, x + 2], [y + 2, x - 2, x + 2], [y + 3, x - 2, x + 2], [y + 4, x - 2, x + 2], [y + 5, x - 2, x + 2], [y + 6, x - 2, x + 2], [y + 7, x - 2, x + 2]], { round: .3 }); for (var i = 1; i < 7; i++) P.dot(R, 2, x, y + i); [-1, 1].forEach(function (d) { P.dot(R, 2, x + d, y + 2); P.dot(R, 2, x + d, y + 5); }); [[-4, 1], [4, 3], [-4, 6], [0, -2]].forEach(function (k) { P.dot(glow, 3, x + k[0], y + k[1], 1); }); }
  function norigae(P, ch, x, y, sway) {
    if (ch.accent === 'collar' || !ch.house) return; var n = H.NORIGAE[ch.norigae] || H.NORIGAE.maedeup, g = ramp(n.gem), h = ch.hsR;
    P.dot(h, 2, x, y - 1); P.dot(h, 3, x, y);
    n.shape.forEach(function (r, j) { for (var k = 0; k < 3; k++) if (r[k] === 'X') P.dot(g, j === 0 ? 3 : j === 2 ? 1 : 2, x - 1 + k, y + 1 + j); });
    for (var j = 0; j < 4; j++) { var s = j > 1 ? sway : 0; P.dot(h, 1, x - 1 + s, y + 4 + j); P.dot(h, 3, x + s, y + 4 + j); P.dot(h, 2, x + 1 + s, y + 4 + j); }
  }
  function front(P, ch, q, face) {
    var by = q.bob - ch.tall, hy = q.bob - ch.tall, long = ch.hairLen === 'long' && !ch.hairTie, i, g = q.glow;
    // 뒤로 넘어간 머리
    if (long) { var rows = C(24, [10, 10, 10, 10, 10, 10, 10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 10, 10, 10, 9, 9, 8]).map(function (r, k) { return [r[0] + hy, r[1] + (k > 12 ? q.sway : 0), r[2] + (k > 12 ? q.sway : 0)]; }); P.part(ch.hR, rows, { ny: [-.1, .7] }); strands(P, rows, 4, -.6); }
    else if (ch.hairLen !== 'short') P.part(ch.hR, sh(C(24, [10, 10, 10, 10, 10, 10, 11, 11, 11, 11, 11, 10]), 0, hy), { b: -.3 });
    else P.part(ch.hR, sh(C(24, [9, 9, 9, 9, 9, 8, 8, 8, 7]), 0, hy), { b: -.5 });
    var T = ch.hairTie, n = tieLen(ch);
    if (T === 'ponyHi') tail(P, ch, 38, 17 + hy, n + 2, 7, { out: 4, lag: q.sway }); if (T === 'tailUp') { tail(P, ch, 16, 21 + hy, n + 1, 6, { out: -3, lag: q.sway }); tail(P, ch, 39, 21 + hy, n + 1, 6, { out: 3, lag: q.sway }); }
    if (T === 'side') tail(P, ch, 39, 24 + hy, n, 6, { out: 3, lag: q.sway }); if (T === 'sideMini') tail(P, ch, 38, 22 + hy, 6, 5, { out: 2 });
    legsFB(P, ch, q); lowerFB(P, ch, q);
    P.part(ch.cR, sh([[36, 23, 32], [37, 21, 34], [38, 21, 34], [39, 21, 34], [40, 21, 34], [41, 21, 34], [42, 21, 34]], 0, by), { ny: [-.6, .2] });
    var lift = q.act === 'walk' ? Math.round(q.arm / 3) : 0;
    if (ch.bottom === 'dopo') { P.part(ch.gR, sh([[43, 20, 35]], 0, by)); P.dot(GOLD, 3, 27, 43 + by); P.dot(GOLD, 2, 28, 43 + by); [0, 1, 2, 3, 4, 5].forEach(function (k) { P.dot(ch.gR, k > 3 ? 3 : 2, 25 + (k > 3 ? q.sway : 0), 44 + by + k); P.dot(ch.gR, 1, 26 + (k > 3 ? q.sway : 0), 44 + by + k); }); }
    armFB(P, ch, by, 0, lift, q.cast, g); armFB(P, ch, by, 1, -lift);
    P.part(ch.sR, sh([[35, 25, 30], [36, 25, 30], [37, 26, 29], [38, 27, 28]], 0, by), { b: -.35 });
    // 깃: 흰 동정과 진영 색
    for (i = 0; i < 6; i++) { P.dot(ch.gR, 2, 23 + i, 36 + i + by); P.dot(ch.gR, 1, 22 + i, 36 + i + by); if (i < 5) { P.dot(WHITE, 3, 24 + i, 36 + i + by); } if (i < 4) { P.dot(ch.gR, 2, 32 - i, 36 + i + by); P.dot(ch.gR, 1, 33 - i, 36 + i + by); P.dot(WHITE, 2, 31 - i, 36 + i + by); } }
    if (ch.bottom !== 'dopo') { [[29, 41], [30, 41], [30, 42], [31, 43], [31, 44], [31 + q.sway, 45], [31 + q.sway, 46], [29, 42], [29, 43], [29, 44]].forEach(function (k, j) { P.dot(ch.gR, j > 6 ? 1 : j < 2 ? 3 : 2, k[0], k[1] + by); }); }
    norigae(P, ch, 25, 42 + by + (ch.bottom === 'dopo' ? 2 : 0), q.sway);
    // 머리
    P.part(ch.sR, sh(C(23, [8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 7, 6, 4]), 0, hy), { ny: [-.25, .55], round: .62 });
    if (ch.hairStyle === 'slick' || ch.hairStyle === 'twoblock') { P.part(ch.sR, sh([[28, 18, 19], [29, 18, 19], [30, 18, 19], [31, 19, 19]], 0, hy)); P.part(ch.sR, mir(sh([[28, 18, 19], [29, 18, 19], [30, 18, 19], [31, 19, 19]], 0, hy))); }
    P.dot(ch.blR, 2, 20, 32 + hy); P.dot(ch.blR, 2, 21, 32 + hy); P.dot(ch.blR, 2, 34, 32 + hy); P.dot(ch.blR, 2, 35, 32 + hy); if (face === 'hot' || face === 'happy') { P.dot(ch.blR, 2, 22, 32 + hy); P.dot(ch.blR, 2, 33, 32 + hy); }
    brow(P, ch, 22, hy, -1, face); brow(P, ch, 31, hy, 1, face); eyeF(P, ch, 22, hy, -1, face, ch.eyeL); eyeF(P, ch, 31, hy, 1, face, ch.eyeR || ch.eyeL); mouth(P, ch, 27, 33 + hy, face);
    bangs(P, ch, hy); if (ch.hairStyle === 'trident' || ch.hairStyle === 'twoblock') [[28, 16], [29, 15], [30, 16]].forEach(function (k) { P.part(ch.hR, [[k[1] + hy, k[0], k[0]]]); }); if (ch.hairLen === 'short' && ch.hairStyle !== 'slick' && ch.hairStyle !== 'twoblock') { P.part(ch.hR, sh([[30, 17, 17], [31, 16, 17], [32, 17, 17]], 0, hy), { b: -.2 }); P.part(ch.hR, mir(sh([[30, 17, 17], [31, 16, 17], [32, 17, 17]], 0, hy)), { b: -.2 }); } gearF(P, ch, hy);
    if (ch.hairLen === 'bob' || long) { var lk = ch.hairLen === 'bob' ? [[30, 17, 19], [31, 17, 19], [32, 17, 20], [33, 17, 20], [34, 17, 20], [35, 18, 20], [36, 19, 20]] : [[30, 17, 19], [31, 17, 19], [32, 17, 19], [33, 17, 20], [34, 17, 20], [35, 17, 20], [36, 17, 20], [37, 17, 20], [38, 18, 20], [39, 18, 20], [40, 18, 20], [41, 19, 20]]; P.part(ch.hR, sh(lk, 0, hy), { ny: [-.1, .7], round: .2, b: -.25, soft: 1 }); P.part(ch.hR, mir(sh(lk, 0, hy)), { ny: [-.1, .7], round: .2, b: -.25, soft: 1 }); }
    if (T === 'braid') tail(P, ch, 37, 33 + hy, n - 7, 5, { braid: 1, noTie: 1, lag: q.sway }); if (T === 'ponyLo') tail(P, ch, 36, 33 + hy, n - 5, 5, { lag: q.sway }); if (T === 'tailDown') { tail(P, ch, 19, 33 + hy, n - 6, 5, { lag: q.sway, out: -1 }); tail(P, ch, 36, 33 + hy, n - 6, 5, { lag: q.sway, out: 1 }); }
    if (ch.extra === 'horn') { P.part(GOLD, sh([[12, 23, 23], [13, 22, 23], [14, 22, 24], [15, 22, 24], [16, 21, 25], [17, 21, 25], [18, 22, 24]], 0, hy)); P.dot(GOLD, 1, 22, 15 + hy); P.dot(GOLD, 1, 23, 17 + hy); }
  }
  function back(P, ch, q) {
    var by = q.bob - ch.tall, hy = by, T = ch.hairTie, n = tieLen(ch), lift = q.act === 'walk' ? Math.round(q.arm / 3) : 0;
    legsFB(P, ch, q, 1); lowerFB(P, ch, q, 1);
    P.part(ch.cR, sh([[36, 23, 32], [37, 21, 34], [38, 21, 34], [39, 21, 34], [40, 21, 34], [41, 21, 34], [42, 21, 34]], 0, by), { ny: [-.6, .2] });
    if (ch.bottom === 'dopo') P.part(ch.gR, sh([[43, 20, 35]], 0, by)); else for (var i = 21; i < 35; i++) P.dot(ch.gR, 1, i, 42 + by);
    for (i = 0; i < 4; i++) P.fold(27, 38 + i + by, -.8);
    armFB(P, ch, by, 0, -lift); armFB(P, ch, by, 1, lift, q.cast, q.glow);
    P.part(ch.gR, sh([[35, 23, 32], [36, 23, 32], [37, 25, 30]], 0, by), { ny: [-.2, .2] }); for (i = 24; i < 32; i++) P.dot(WHITE, 2, i, 35 + by);
    if (T === 'tailUp') { tail(P, ch, 16, 21 + hy, n + 1, 6, { out: -3, lag: q.sway }); tail(P, ch, 39, 21 + hy, n + 1, 6, { out: 3, lag: q.sway }); } if (T === 'side') tail(P, ch, 16, 24 + hy, n, 6, { out: -3, lag: q.sway }); if (T === 'sideMini') tail(P, ch, 17, 22 + hy, 6, 5, { out: -2 });
    var base = DOME.concat([10, 10, 10, 10, 10, 10, 10, 10, 10, 9]), L = ch.hairLen === 'long' && !T ? [10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 10, 10, 9, 7] : ch.hairLen !== 'short' && !T ? [10, 11, 11, 10] : ch.hairLen === 'bob' ? [10, 9, 7] : [8, 6];
    var rows = C(17, base.concat(L)).map(function (r, k) { var s = k > 24 ? q.sway : 0; return [r[0] + hy, r[1] + s, r[2] + s]; }); P.part(ch.hR, rows, { ny: [-.85, .75], round: .45 }); var bt = rows[rows.length - 1]; for (i = bt[1]; i <= bt[2]; i++) if ((i * 7) % 5 < 2) P.p[bt[0] * W + i] = undefined; else if (i % 3 === 0 && !P.at(i, bt[0] + 1)) P.p[(bt[0] + 1) * W + i] = { r: ch.hR, nx: 0, ny: .7, b: -.4, id: P.n, t: -1 };
    rows.forEach(function (r, k) { for (var x = r[1] + 1; x < r[2]; x++) { var d = Math.abs(x - 27.5), ring = k - 4 - Math.round(d * .25); if (ring >= 0 && ring < 2 && d < 8 && x % 5) P.fold(x, r[0], ring ? .35 : .75); if (k > 6 && (x + (k >> 2)) % 5 === 0) P.fold(x, r[0], -.6); } if (ch.bR && k > 2 && P.at(21, r[0])) P.at(21, r[0]).r = ch.bR; });
    if (ch.hairStyle === 'twoblock') P.part(ch.sR, sh([[32, 23, 32], [33, 23, 32], [34, 24, 31]], 0, hy), { b: -.3 });
    if (T === 'ponyHi') tail(P, ch, 28, 19 + hy, n + 4, 8, { lag: q.sway }); if (T === 'ponyLo') tail(P, ch, 28, 31 + hy, n, 6, { lag: q.sway }); if (T === 'braid') tail(P, ch, 28, 31 + hy, n - 5, 5, { braid: 1, lag: q.sway }); if (T === 'tailDown') { tail(P, ch, 20, 32 + hy, n - 5, 5, { lag: q.sway, out: -1 }); tail(P, ch, 35, 32 + hy, n - 5, 5, { lag: q.sway, out: 1 }); }
    if (ch.eyepatch) for (i = 19; i < 37; i++) P.dot(ch.eyepatch === 'white' ? WHITE : SHOE, 1, i, 26 + hy + ((i - 19) >> 3));
    if (ch.extra === 'horn') P.part(GOLD, sh([[12, 32, 32], [13, 32, 33], [14, 31, 33], [15, 31, 33], [16, 30, 34]], 0, hy));
  }

  // ── 옆 (왼쪽을 본다) ──
  function side(P, ch, q, face, flip) {
    var by = q.bob - ch.tall, hy = by, hx = q.lean ? -2 : 0, T = ch.hairTie, n = tieLen(ch), robe = ch.bottom !== 'baji', i, tr = Math.abs(q.sway);
    function leg(k, far) {
      var dx = -k[0], up = k[1], rows = []; for (var j = 0; j < 8; j++) { var c = 28 + Math.round(dx * j / 7); rows.push([42 + j - Math.round(up * j / 7), c - 4, c + 3]); }
      if (!robe) P.part(far ? ch.cD : ch.cR, rows, { b: far ? -.3 : 0 }); var x = 28 + dx, y = 50 - up;
      P.part(robe ? WHITE : ch.gR, [[y, x - 2, x + 2]], { b: far ? -.5 : 0 }); P.part(WHITE, [[y + 1, x - 3, x + 2]], { b: far ? -.5 : 0 }); P.part(SHOE, [[y + 2, x - 5, x + 2], [y + 3, x - 4, x + 2]]); P.dot(ch.gR, 2, x - 4, y + 2);
    }
    function arm(sw, far) { var rows = [], R = far ? ch.cD : ch.cR; for (var j = 0; j < 8; j++) { var c = 28 - Math.round(sw * j / 7), w = [2, 3, 3, 3, 4, 4, 4, 4][j]; rows.push([37 + j + by, c - w + 1, c + w - 1]); } P.part(R, rows, { ny: [-.7, .5], b: far ? -.3 : 0 }); var x = 28 - sw, y = 45 + by; P.part(ch.gR, [[y, x - 2, x + 2]], { b: far ? -.5 : 0 }); P.part(ch.sR, [[y + 1, x - 1, x + 1], [y + 2, x - 1, x + 1]], { b: far ? -.5 : 0 }); if (!far) { P.fold(29 - (sw >> 1), 41 + by, -.9); P.fold(30 - (sw >> 1), 42 + by, -.9); } }
    if (T === 'tailUp' || T === 'tailDown') tail(P, ch, 24, (T === 'tailUp' ? 21 : 32) + hy, n - 3, 5, { out: -1, lag: tr });
    arm(-q.arm, 1); leg(q.B, 1); leg(q.A, 0);
    var rows;
    if (ch.bottom === 'skirt') { rows = [[41, 22, 33], [42, 21, 34], [43, 21, 35], [44, 20, 35], [45, 20, 36], [46, 19, 36], [47, 19, 37], [48, 18, 37], [49, 18, 38], [50, 17, 38], [51, 17, 38]].map(function (r, k) { var s = k > 4 ? tr * (k > 7 ? 2 : 1) : 0; return [r[0], r[1] + (k > 7 ? tr : 0), r[2] + s]; }); P.part(ch.cR, rows, { ny: [-.5, .35] }); folds(P, rows, [-.45, .05, .5]); hem(P, ch, rows, 2); }
    else if (ch.bottom === 'dopo') { rows = []; for (i = 0; i < 13; i++) rows.push([41 - ch.tall + i - (ch.tall ? 0 : 0), 22 - (i >> 2) + (i > 8 ? tr : 0), 33 + (i >> 2) + (i > 6 ? tr * 2 : 0)]); rows = rows.filter(function (r) { return r[0] < 52; }); P.part(ch.cR, rows, { ny: [-.5, .4] }); folds(P, rows, [-.3, .35]); rows.slice(-1).forEach(function (r) { for (var x = r[1]; x <= r[2]; x++) P.dot(ch.gR, 1, x, r[0]); }); }
    else P.part(ch.cR, [[41, 22, 33], [42, 22, 33], [43, 23, 32]]);
    P.part(ch.cR, sh([[36, 24, 31], [37, 23, 32], [38, 22, 33], [39, 22, 33], [40, 22, 33], [41, 22, 33], [42, 22, 33]], 0, by), { ny: [-.6, .2] });
    if (ch.bottom === 'dopo') P.part(ch.gR, sh([[43, 21, 34]], 0, by));
    P.part(ch.sR, sh([[35, 24, 29], [36, 25, 29]], hx, by), { b: -.5 });
    for (i = 0; i < 5; i++) { P.dot(ch.gR, 2, 27 - i + (i > 3 ? 1 : 0), 36 + i + by); P.dot(ch.gR, 1, 28 - i + (i > 3 ? 1 : 0), 36 + i + by); if (i < 4) P.dot(WHITE, 3, 26 - i + (i > 2 ? 1 : 0), 36 + i + by); } P.dot(ch.gR, 1, 29, 36 + by); P.dot(ch.gR, 1, 30, 36 + by);
    if (ch.bottom !== 'dopo') [[23, 41], [22, 42], [22, 43], [22 + tr, 44], [22 + tr, 45]].forEach(function (k, j) { P.dot(ch.gR, j ? 2 : 3, k[0], k[1] + by); });
    norigae(P, ch, 25, 43 + by, tr);
    if (q.cast) {
      var d = q.cast === 1 ? -3 : 0; rows = [[38, 15, 28], [39, 14, 29], [40, 14, 29], [41, 14, 29], [42, 14, 27], [43, 15, 23], [44, 15, 19]].map(function (r, k) { return [r[0] + by + (q.cast === 1 ? -2 : 0), r[1], r[2]]; });
      P.part(ch.cR, rows, { ny: [-.8, .6] }); var y0 = rows[1][0]; P.part(ch.gR, [[y0 - 1, 14, 15], [y0, 13, 14], [y0 + 1, 13, 14], [y0 + 2, 13, 14], [y0 + 3, 13, 14], [y0 + 4, 14, 15]]); P.part(ch.sR, [[y0, 10, 12], [y0 + 1, 9, 12], [y0 + 2, 10, 12]]);
      if (q.cast === 1) paperCharm(P, 8, y0 - 7, q.glow); else [[7, -1], [5, 1], [6, 3], [3, 1]].forEach(function (k, j) { P.dot(q.glow, 3 + j % 2, k[0], y0 + k[1], 1); });
    } else arm(q.arm, 0);
    // 머리
    var bx = function (r) { return sh(r, hx, hy); };
    if (ch.hairLen === 'long' && !T) { rows = []; for (i = 0; i < 20; i++) rows.push([28 + i, 31 + (i > 12 ? i - 12 >> 1 : 0) + Math.round(tr * i / 10), 39 + Math.round(tr * i / 8) - (i > 16 ? i - 16 : 0)]); rows = bx(rows); P.part(ch.hR, rows, { ny: [-.2, .7] }); strands(P, rows, 4, -.6); }
    else if (ch.hairLen !== 'short' && !T) P.part(ch.hR, bx([[31, 29, 39], [32, 29, 39], [33, 29, 40], [34, 29, 40], [35, 30, 39], [36, 31, 37]]), { ny: [-.2, .7] });
    if (T === 'ponyHi') tail(P, ch, 39 + hx, 18 + hy, n + 3, 7, { out: 4, lag: tr }); if (T === 'ponyLo') tail(P, ch, 38 + hx, 31 + hy, n, 6, { out: 1, lag: tr }); if (T === 'braid') tail(P, ch, 37 + hx, 31 + hy, n - 5, 5, { braid: 1, lag: tr });
    P.part(ch.sR, bx([[23, 20, 33], [24, 19, 33], [25, 19, 33], [26, 19, 33], [27, 19, 33], [28, 19, 33], [29, 19, 33], [30, 18, 33], [31, 18, 33], [32, 19, 32], [33, 19, 32], [34, 20, 30], [35, 22, 28]]), { ny: [-.25, .55], round: .6 });
    P.part(ch.hR, bx([[22, 30, 39], [23, 30, 39], [24, 30, 40], [25, 30, 40], [26, 30, 40], [27, 30, 40], [28, 31, 40], [29, 31, 40], [30, 31, 39], [31, 31, 39], [32, 31, 38]].concat(ch.hairStyle === 'twoblock' ? [] : [[33, 32, 38], [34, 33, 36], [35, 35, 36]])), { ny: [-.6, .7], round: .5, soft: 1 });
    P.dot(ch.blR, 2, 21 + hx, 32 + hy); P.dot(ch.blR, 2, 22 + hx, 32 + hy); P.dot(ch.blR, 2, 23 + hx, 32 + hy);
    eyeS(P, ch, 21 + hx, hy, face); mouth(P, ch, 20 + hx, 33 + hy, face, 1); if (face === 'm') P.dot(ch.hR, 1, 21 + hx, 26 + hy);
    // 정수리와 앞머리
    var L = SIDEB[ch.hairStyle] || SIDEB.trident, id = ++P.n, TOPS = [21, 20, 19, 19, 18, 18, 17, 17, 17, 17, 17, 17, 17, 17, 17, 18, 18, 19, 19, 20, 21, 22];
    for (i = 0; i < 22; i++) { var y0b = TOPS[i], y1 = i < 14 ? L[i] : 25, hue = ch.bR && (i === 4 || i === 5) ? ch.bR : ch.hR, lo = i < 13 && i > 0 && L[i - 1] > L[i] && L[i + 1] > L[i]; for (var y = y0b; y <= y1; y++) { var u = (y - y0b) / Math.max(1, y1 - y0b), b = 0, ring = y - 20 - Math.round(Math.abs(i - 9) * .2); if (ring >= 0 && ring < 2 && i > 1 && i < 18 && i % 5 !== 3) b += ring ? .35 : .8; if (i < 14 && y === y1) b -= .55; if (lo && u > .45) b -= .7; if (i % 5 === 3 && u > .35) b -= .45; P.p[(y + hy) * W + 18 + i + hx] = { r: hue, nx: (i - 10.5) / 11 * .5, ny: -.75 + u * (i < 14 ? 1.1 : .6), b: b, id: id, t: -1 }; } }
    if (ch.hairLen !== 'bob' && !(ch.hairLen === 'long' && !T)) { P.part(ch.sR, bx([[28, 29, 31], [29, 29, 32], [30, 29, 32], [31, 30, 31]])); P.dot(ch.sR, 1, 30 + hx, 30 + hy); } else P.part(ch.hR, bx([[28, 28, 31], [29, 28, 31], [30, 28, 31], [31, 28, 31], [32, 29, 31], [33, 29, 31], [34, 29, 31], [35, 30, 31]]), { ny: [-.1, .7] });
    if (T === 'side' && !flip || T === 'sideMini' && !flip) tail(P, ch, 33 + hx, 24 + hy, T === 'side' ? n : 6, 6, { lag: tr }); if (T === 'tailUp' || T === 'tailDown') tail(P, ch, (T === 'tailUp' ? 35 : 34) + hx, (T === 'tailUp' ? 21 : 32) + hy, T === 'tailUp' ? n + 1 : n - 5, 6, { lag: tr, out: 1 });
    var G = ch.glR; if (ch.glasses) { for (i = 20; i < 26; i++) { P.dot(G, 2, i + hx, 27 + hy); P.dot(G, 1, i + hx, 32 + hy); } for (i = 28; i < 32; i++) { P.dot(G, 2, 25 + hx, i + hy); P.dot(G, 2, 20 + hx, i + hy); } for (i = 26; i < 30; i++) P.dot(G, 1, i + hx, 28 + hy); if (ch.glasses === 'sun') for (i = 21; i < 25; i++) for (var k2 = 28; k2 < 32; k2++) P.dot(SHOE, k2 === 28 ? 3 : 1, i + hx, k2 + hy); }
    if (ch.eyepatch) { var K = ch.eyepatch === 'white' ? WHITE : SHOE; if (!flip) P.part(K, bx([[27, 20, 24], [28, 20, 25], [29, 20, 25], [30, 20, 25], [31, 21, 24]])); for (i = 24; i < 40; i++) P.dot(K, 1, i + hx, 27 + hy - ((i - 24) >> 3)); }
    if (ch.extra === 'horn') P.part(GOLD, bx([[12, 24, 24], [13, 24, 25], [14, 24, 26], [15, 24, 26], [16, 23, 27], [17, 23, 27]]));
  }
  function eyeS(P, ch, x, hy, face) {
    var L = ch.lash, E = ramp(ch.eyeL), y = 28 + hy, i; if (face === 'blink') { for (i = 0; i < 3; i++) P.dot(L, 0, x + i, y + 2); return; } if (face === 'happy') { P.dot(L, 0, x, y + 2); P.dot(L, 0, x + 1, y + 1); P.dot(L, 0, x + 2, y + 2); return; } if (face === 'hot') { P.dot(L, 0, x + 2, y); P.dot(L, 0, x + 1, y + 1); P.dot(L, 0, x, y + 1); P.dot(L, 0, x + 2, y + 2); return; }
    var h = face === 'flat' ? 1 : 0; for (i = 0; i < 4; i++) P.dot(L, 0, x + i, y - 1 + h + (i === 3 ? 1 : 0)); for (var r = h; r < 4; r++) for (i = 0; i < 2; i++) P.dot(E, r === 0 ? 0 : r === 3 ? 3 : i ? 0 : r === 1 ? 1 : 2, x + i, y + r); P.dot(WHITE, 4, x, y + h); P.dot(WHITE, 2, x + 2, y + 1 + h); P.dot(WHITE, 2, x + 2, y + 2); P.dot(WHITE, 1, x + 2, y + 3);
  }

  /* 사람 만들기. 저장된 꾸미기 값(머리 · 눈 · 안경 · 하의 …)을 그대로 받는다 */
  H.makePerson = function (o) {
    var ch = Object.assign({ gender: 'n', skin: '#ffe3c8', hair: '#2b2321', eyeL: '#6b4428', hairStyle: 'trident', hairLen: 'short', hairTie: '', hairBridge: '', glasses: '', glassColor: '#d4a44a', eyepatch: '', bottom: 'baji', accent: 'both', norigae: 'maedeup', house: '' }, o), hs = H.HOUSES[ch.house];
    ch.tall = ch.bottom === 'dopo' ? 2 : 0;
    var plain = !hs || ch.accent === 'norigae', hc = hs ? hs.color : '#8d8796'; if (hs && hs.id === 'baek') hc = '#e3e8f0';
    ch.hsR = ramp(hc); ch.gR = plain ? ramp('#77708a') : ch.hsR; if (hs && hs.id === 'baek' && !plain) ch.gR = ['#5f6a84', '#a3afc4', '#e3e8f0', '#fbfdff', '#ffffff'];
    ch.cR = ch.uniform ? ramp(ch.uniform) : CLOTH; ch.cD = ch.cR.slice(); ch.sR = skinRamp(ch.skin); ch.hR = ramp(ch.hair); if (ch.hair === '#2b2321') ch.hR = ['#120d1c', '#211a2c', '#372d3f', '#5b4c62', '#94849c']; ch.bR = ch.hairBridge ? ramp(ch.hairBridge) : null; ch.glR = ramp(ch.glassColor); ch.lash = [mix(ch.hair, '#140c1c', .82)]; var bl = mix(ch.skin, '#f0647c', .42); ch.blR = [bl, bl, bl, bl, bl];
    ch.pp = {}; ch.hb = {}; ch.hn = 0; return ch;
  };
  // ── 신수와 해치: 같은 붓으로 그린다 (왼쪽을 본다 · 해치는 앞) ──
  function ball(cx, cy, rx, ry) { var a = []; for (var y = -ry; y <= ry; y++) { var w = Math.round(rx * Math.sqrt(1 - y * y / ((ry + .35) * (ry + .35)))); a.push([cy + y, cx - w, cx + w]); } return a; }
  function eyeBig(P, x, y, col) { var E = ramp(col); P.dot([INK], 0, x, y); P.dot([INK], 0, x + 1, y); P.dot(WHITE, 4, x, y + 1); P.dot([INK], 0, x + 1, y + 1); P.dot(E, 2, x, y + 2); P.dot([INK], 0, x + 1, y + 2); }
  var BEAST = {
    cheong: function (P, f) {   // 새끼 청룡: 구름을 타고 꿈틀거린다
      var B = ramp('#3f9fe0'), M = ramp('#7fe0c8'), Y = ramp('#f4e3a8'), i;
      for (i = 11; i >= 0; i--) { var x = 27 + i * 1.25, y = 45 + Math.sin(i * .75 + f * 1.57) * 3, r = i > 8 ? 1 : i > 4 ? 2 : 3; P.part(B, ball(Math.round(x), Math.round(y), r, r), { soft: 1 }); if (i % 2 === 0) P.dot(M, 3, Math.round(x), Math.round(y) - r - 1); if (i < 9) P.dot(Y, 2, Math.round(x), Math.round(y) + r); }
      var tx = 42, ty = Math.round(45 + Math.sin(8.25 + f * 1.57) * 3); P.part(M, [[ty - 2, tx, tx + 1], [ty - 1, tx - 1, tx + 2], [ty, tx - 1, tx + 1], [ty + 1, tx, tx + 2]]);
      var h = f % 2; P.part(M, ball(27, 40 + h, 4, 4), { soft: 1 }); P.part(GOLD, [[32 + h, 27, 27], [33 + h, 25, 27], [34 + h, 26, 26], [35 + h, 26, 27]]); P.part(B, ball(23, 40 + h, 5, 4)); P.part(Y, [[42 + h, 16, 21], [43 + h, 17, 22]], { soft: 1 }); P.part(B, [[40 + h, 16, 20], [41 + h, 16, 20]], { soft: 1 }); P.dot([INK], 0, 16, 40 + h); eyeBig(P, 21, 38 + h, '#f0c040'); P.dot(Y, 3, 14, 43 + h); P.dot(Y, 3, 13, 44 + h); P.dot(Y, 3, 15, 42 + h); P.part(B, [[49, 29, 30], [50, 29, 30]]); P.part(B, [[49, 34, 35], [50, 34, 35]]);
    },
    ju: function (P, f) {   // 새끼 주작
      var R = ramp('#e8503a'), O2 = ramp('#ff9a3c'), Y = ramp('#ffd766'), up = f % 2;
      [[0, 0], [2, 2], [1, 4]].forEach(function (k, i) { var rows = []; for (var j = 0; j < 9; j++) rows.push([41 + k[1] + (j >> 1) * (i - 1) + (i === 0 ? -(j >> 1) : 0), 33 + j, 34 + j]); P.part([R, O2, Y][i], rows); P.dot(GOLD, 4, 42, rows[8][0]); });
      P.part(O2, [[52, 25, 26], [53, 24, 26]]); P.part(O2, [[52, 30, 31], [53, 29, 31]]); P.part(R, ball(28, 45, 7, 6)); P.part(Y, ball(25, 48, 4, 3), { soft: 1 }); P.part(R, ball(23, 38, 5, 5));
      P.part(Y, [[30, 24, 24], [31, 23, 24], [32, 22, 25]]); P.part(O2, [[30, 27, 27], [31, 26, 27], [32, 25, 26]]); P.part(GOLD, [[39, 16, 18], [40, 17, 18]]); eyeBig(P, 20, 36, '#7a2a18'); P.dot(Y, 2, 22, 40); P.dot(Y, 2, 23, 40);
      P.part(O2, up ? [[39, 32, 35], [40, 30, 35], [41, 29, 34], [42, 28, 33], [43, 28, 31]] : [[43, 28, 32], [44, 28, 34], [45, 29, 35], [46, 30, 35], [47, 32, 34]]); P.dot(Y, 3, up ? 33 : 32, up ? 40 : 46);
    },
    baek: function (P, f) {   // 새끼 백호
      var T = ['#6f7690', '#b6bfd2', '#eef1f6', '#ffffff', '#ffffff'], K = ['#1b1828', '#2a2638', '#3a3550', '#57506f', '#857ea0'], s = f % 2, rows = [];
      for (var j = 0; j < 9; j++) rows.push([46 - j, 37 + Math.round(Math.sin(j / 2.6 + s) * 1.5), 39 + Math.round(Math.sin(j / 2.6 + s) * 1.5)]); P.part(T, rows); P.dot(K, 2, rows[8][1] + 1, 38); P.dot(K, 2, rows[5][1] + 1, 41);
      [[24 - s, 0], [34 + s, 0]].forEach(function (k) { P.part(T, [[49, k[0] - 1, k[0] + 1], [50, k[0] - 1, k[0] + 1], [51, k[0] - 1, k[0] + 1], [52, k[0] - 2, k[0] + 1]], { b: -.3 }); }); P.part(T, ball(30, 46, 8, 5)); [[28, 42], [31, 42], [34, 43]].forEach(function (k) { [0, 1, 2].forEach(function (d) { P.dot(K, 2, k[0], k[1] + d); }); }); [[26 + s, 0], [36 - s, 0]].forEach(function (k) { P.part(T, [[50, k[0] - 1, k[0] + 1], [51, k[0] - 1, k[0] + 1], [52, k[0] - 1, k[0] + 1], [53, k[0] - 2, k[0] + 1]]); });
      P.part(T, ball(18, 34, 2, 2)); P.part(T, ball(27, 34, 2, 2)); P.dot(['#f0a0b0'], 0, 18, 34); P.dot(['#f0a0b0'], 0, 27, 34); P.part(T, ball(22, 39, 7, 6)); [[22, 33], [22, 34], [22, 35], [20, 34], [24, 34], [28, 39], [27, 41], [28, 37]].forEach(function (k) { P.dot(K, 2, k[0], k[1]); }); eyeBig(P, 18, 38, '#4f9fd8'); eyeBig(P, 24, 38, '#4f9fd8'); P.dot(['#e8788c'], 0, 21, 41); P.dot(K, 1, 21, 42); P.dot(['#f6b8c4'], 0, 17, 41); P.dot(['#f6b8c4'], 0, 26, 41);
    },
    hyeon: function (P, f) {   // 새끼 현무: 거북 등에 작은 뱀
      var G2 = ramp('#8fc79c'), V = ramp('#6a5fd0'), L2 = ramp('#b9b2ff'), S2 = ramp('#3f4a8a'), s = f % 2, rows = [];
      for (var j = 0; j < 12; j++) { var x = 37 + Math.round(Math.sin(j / 2.2 + f * .8) * 2); rows.push([46 - j, x, x + 2]); } P.part(S2, rows); var e = rows[11]; P.part(S2, [[e[0] - 2, e[1] - 2, e[1] + 2], [e[0] - 1, e[1] - 3, e[1] + 2], [e[0], e[1] - 2, e[1] + 2]]); P.dot(GOLD, 3, e[1] - 1, e[0] - 1); P.dot(['#e8505a'], 0, e[1] - 4, e[0]);
      [[23 - s, 52], [33 + s, 52]].forEach(function (k) { P.part(G2, [[50, k[0] - 1, k[0] + 2], [51, k[0] - 1, k[0] + 2], [52, k[0] - 2, k[0] + 2], [53, k[0] - 2, k[0] + 2]]); }); P.part(L2, [[49, 20, 38], [50, 21, 37]]); P.part(V, [[38, 26, 32], [39, 24, 34], [40, 23, 35], [41, 22, 36], [42, 21, 37], [43, 21, 37], [44, 20, 38], [45, 20, 38], [46, 20, 38], [47, 20, 38], [48, 20, 38]]);
      [[29, 41], [24, 45], [34, 45]].forEach(function (k) { for (var a = 0; a < 6; a++) P.dot(L2, 2, k[0] + [-2, -1, 1, 2, 1, -1][a], k[1] + [0, -2, -2, 0, 2, 2][a]); }); P.part(G2, ball(17, 44 + s, 5, 4)); eyeBig(P, 14, 42 + s, '#5a4fc0'); P.dot(['#f0a0a8'], 0, 17, 46 + s); P.dot(G2, 0, 13, 46 + s);
    },
    haechi: function (P, f) {   // 학당 문지기 해치 (앉은 석상, 앞모습)
      var J = ramp('#6fb3a2'), M = ['#4a7a78', '#8fc7b4', '#d5f0e2', '#f2fff6', '#ffffff'], ST = ['#55505f', '#86808f', '#b0aab2', '#d0cbd0', '#eeeaee'], i;
      P.part(ST, [[48, 13, 42], [49, 12, 43], [50, 12, 43]], { ny: [-1, -.5] }); P.part(ST, [[51, 12, 43], [52, 12, 43], [53, 12, 43]], { b: -.5 }); for (i = 15; i < 42; i += 6) P.dot(ST, 1, i, 52);
      P.part(M, [[38, 40, 43], [37, 41, 44], [36, 41, 45], [39, 39, 42], [40, 38, 41], [41, 38, 40], [42, 38, 40]]); P.part(J, ball(28, 40, 11, 8)); P.part(M, ball(28, 41, 5, 6), { soft: 1 }); [[20, 38], [22, 42], [36, 38], [34, 42], [19, 42], [37, 42]].forEach(function (k) { P.dot(J, 1, k[0], k[1]); P.dot(J, 1, k[0] + 1, k[1] + 1); P.dot(J, 1, k[0] + 2, k[1]); });
      [[19, 24], [32, 37]].forEach(function (k) { P.part(J, [[43, k[0], k[1]], [44, k[0], k[1]], [45, k[0], k[1]], [46, k[0] - 1, k[1]], [47, k[0] - 1, k[1] + 1], [48, k[0] - 1, k[1] + 1]]); P.dot(M, 3, k[0] + 1, 48); P.dot(M, 3, k[0] + 3, 48); P.dot(M, 3, k[1], 48); });
      [[15, 22], [17, 17], [22, 14], [34, 14], [39, 17], [41, 22], [41, 28], [15, 28], [18, 32], [38, 32]].forEach(function (k) { P.part(M, ball(k[0], k[1], 4, 4)); P.dot(M, 1, k[0], k[1]); P.dot(M, 1, k[0] + 1, k[1] - 1); });
      P.part(J, ball(28, 24, 12, 10)); P.part(GOLD, [[9, 28, 28], [10, 27, 28], [11, 27, 29], [12, 27, 29], [13, 26, 30], [14, 26, 30], [15, 25, 31]]); P.part(J, ball(28, 29, 8, 5), { b: .2 }); P.part(ramp('#c0563a'), [[26, 26, 30], [27, 26, 30]]); for (i = 21; i < 36; i++) P.dot(J, 0, i, 31 + (i < 23 || i > 33 ? -1 : 0)); P.dot(WHITE, 3, 23, 32); P.dot(WHITE, 3, 23, 33); P.dot(WHITE, 3, 33, 32); P.dot(WHITE, 3, 33, 33);
      [[19, 24], [32, 37]].forEach(function (k, n) { P.part(M, [[17, k[0], k[1]], [18, k[0] - (n ? 0 : 1), k[1] + (n ? 1 : 0)]]); P.part(WHITE, [[20, k[0], k[1]], [21, k[0], k[1]], [22, k[0], k[1]], [23, k[0] + 1, k[1] - 1]], { ny: [0, 0], round: 0 }); var x = n ? k[0] + 1 : k[0] + 2; if (f) { for (i = k[0]; i <= k[1]; i++) { P.dot(J, 2, i, 20); P.dot(J, 2, i, 21); P.dot([INK], 0, i, 22); } } else for (i = 0; i < 3; i++) { P.dot([INK], 0, x, 20 + i); P.dot(i === 0 ? WHITE : [INK], i === 0 ? 4 : 0, x + 1, 20 + i); P.dot([INK], 0, x + 2, 20 + i); } });
      P.part(ramp('#c0392b'), [[35, 20, 36], [36, 21, 35]]); P.part(GOLD, ball(28, 38, 2, 2)); P.dot(GOLD, 0, 28, 39);
    }
  };
  var bp = {}, bh = {};
  H.beast = function (kind, f, lit, flip) { var k = kind + f, kk = k + (flip ? 'r' : '') + (lit ? lit.key : ''); if (bh[kk]) return bh[kk]; var P = bp[k]; if (!P) { P = bp[k] = new Paper(); BEAST[kind](P, f); } return bh[kk] = P.ink(flip, lit); };
  var GLOW = ramp('#ffd766');
  /* o: view f b l r · face o blink flat happy hot m · act idle walk cast dash hurt · i 몇째 장 · lit 등불 · el 술법 빛깔 */
  H.person = function (ch, o) {
    o = o || {}; var v = o.view || 'f', act = o.act || 'idle', i = o.i || 0, face = o.face || 'o', k = v + face + act + i + (o.glow || ''), L = o.lit, kk = L ? k + L.key : k;
    if (ch.hb[kk]) return ch.hb[kk];
    var P = ch.pp[k]; if (!P) { P = ch.pp[k] = new Paper(); var q = poseOf(act, i); q.glow = o.glow ? ramp(o.glow) : GLOW; if (v === 'f') front(P, ch, q, face); else if (v === 'b') back(P, ch, q); else side(P, ch, q, face, v === 'r'); }
    if (++ch.hn > 500) { ch.hb = {}; ch.hn = 0; }
    return ch.hb[kk] = P.ink(v === 'r', L);
  };
  /* 빛의 쪽과 세기를 여덟 방향 · 세 단계로 묶는다 */
  H.litFrom = function (dx, dy, k, c) { var a = Math.round(Math.atan2(dy, dx) / .7854) & 7; k = k > .66 ? 3 : k > .33 ? 2 : 1; return { dx: Math.cos(a * .7854), dy: Math.sin(a * .7854), k: k, c: c || '#ffc878', key: 'L' + a + k + (c || '') }; };
  H.norigaeIcon = function (k, house) { var P = new Paper(), hs = H.HOUSES[house] || H.HOUSES.cheong; norigae(P, { house: hs.id, accent: 'both', norigae: k, hsR: ramp(hs.color) }, 28, 20, 0); var im = P.ink(), cv = document.createElement('canvas'); cv.width = 7; cv.height = 12; cv.getContext('2d').drawImage(im, -25, -18); return cv; };
  /* 색 하나로 칠한 그림자 모습 (괴이) */
  H.shadowOf = function (img, col) { var cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; cv.ax = img.ax; cv.ay = img.ay; var c = cv.getContext('2d'); c.drawImage(img, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = col; c.fillRect(0, 0, cv.width, cv.height); return cv; };
})(window.HD);
