/* 서천학당 사람 도트. 그림 파일 없이 부위마다 층을 나눠 직접 그린다.
   점마다 재질(다섯 단계 색)과 면의 방향을 함께 적어 두어, 밤에는 등불 쪽 가장자리가 밝아진다.
   (층 · 면 방향 · 발 디딤을 다루는 방식은 Wet Pixels 를 참고했고 그림과 코드는 새로 만들었다)
   화폭 56×58, 발밑 기준점 (28, 54). 학생 키 33점, 어른 35점. */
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
        var near = at(x, y + 1) || at(x, y - 1) || at(x + 1, y) || at(x - 1, y); if (!near || near.g) continue; if (near.w) { near = null; [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(function (d) { var v = at(x + d[0], y + d[1]); if (v && !v.w && !v.g) near = v; }); if (!near) continue; } col = P.black ? '#0a0810' : mix(near.r[0], INK, .62);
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
  var GAIT = [[4, 0], [0, 0], [-4, 0], [-3, 2], [0, 2], [3, 1]], BOB = [1, 0, 0, 1, 0, 0];
  function poseOf(act, i) {
    if (act === 'walk') { var a = GAIT[i % 6], b = GAIT[(i + 3) % 6]; return { act: act, bob: BOB[i % 6], A: a, B: b, sway: [1, 1, 0, -1, -1, 0][i % 6], arm: Math.round(-a[0] * .7), lag: [0, -1, -1, 0, -1, -1][i % 6] }; }
    if (act === 'dash') return { act: act, bob: 2, A: [5, 1], B: [-4, 1], sway: 2, arm: -3, lag: -1, lean: 1 };
    if (act === 'cast') return { act: act, bob: i ? 1 : 0, A: [3, 0], B: [-3, 0], sway: i ? 1 : 0, arm: 0, cast: i + 1, lag: 0 };
    if (act === 'hurt') return { act: act, bob: 1, A: [3, 0], B: [-2, 0], sway: -1, arm: 3, lag: -1 };
    var k = i % 4; return { act: 'idle', bob: k > 1 ? 1 : 0, A: [1, 0], B: [-1, 0], sway: k === 1 ? 1 : 0, arm: 0, lag: k === 2 ? -1 : 0 };
  }

  // ── 머리카락 그림판 ── 왼쪽 끝이 x=15, 첫 줄이 y=20. 0~3 어두움→밝음, * 윤기, w 흩날리는 가닥(외곽선 없음)
  var HAIR = {
    trident: ['...........ww', '.............w', '.........1222221', '.......122332232221', '.....12233322333222221', '....1223332233332233221', '...122332223333223332211', '...12333223333**2333221.1', '..1223322333332233322122', '..122332233232233233221211', '.11232223322322332332212', '1122322332123223212332212', '1.123223321.22322.23322112', '..1223.231..2232..122322.1', '..122.121...122.1..1222211', '.112..12.....2......1.2211', '..12..1...............121', '..112.................211', '...11.................11', '....1................11'],
    part55: ['', '..........1221221', '.......12223320333221', '.....122233332023333221', '....1222333322022333322', '...12223333220.0223333221', '...122333322.01.122333221', '..12233**3221.1.123332221', '..1223333221..1..12333221', '..1223332221..1..12233321', '..12233221.1.....12233221', '..1223321..1......1223321', '.112232211.........223321', '1.1223221..........123221', '..12222..............2221', '.112221...............1221', '..1221................1221', '..112.................2111', '...11.................11', '...1...................1'],
    part28: ['', '.........122222221', '.......1223322222221', '.....12233332233202221', '....12233322233320023321', '...1223332233332001233221', '...1233322333320.0.123321', '..12233223**3201....23321', '..1233223333220.....23321', '..123322333220......12321', '..12322333220.......12321', '..1232233220........12321', '.1123223220...........2221', '1.12.23221............12221', '..1221222.............1222', '.112.121..............1221', '..12..1...............121', '..112.................211', '...11.................11', '....1.................1'],
    twoblock: ['............ww', '.........1222221', '......12223322322221', '....122333223332233221', '...1223332233322333322211', '..12233322333**2333223221', '..1233322333322333322332', '..12332233322333222332221', '..1223223322332232233221', '..1122122322322232123221', '...112.12212212212.12211', '...00...1.12..1.1...100', '...00................00', '...00................00', '...00................00', '...0..................0'],
    slick: ['...............w', '.........122222221', '.......12232232232221', '.....122323223223223221', '....12232322322322332221', '...1223232**232232323221', '...122322322322322323221', '..12232212212212212232221', '..122221.0..........22221', '..1222...0............2221', '..122...0.............221', '..122...0.............221', '..122.................221', '..122.................221', '..122.................221', '..112.................211', '..11...................11']
  };
  var SIDE = {
    trident: ['...........ww', '.........w', '........122222221', '......122332232222221', '....12233322333223222221', '...1223322333322333222221', '..122332233332233332233221', '..12332233**23333223322221', '.112322333223332233223221', '1.1232233223322332233221', '...12.2332232223322332221', '...1..1223.21223322332211', '......122..1122322332221', '......12...1122322332211', '......1....112223233221', '...........11222322221', '............112223221', '............112222211', '.............112221.1', '..............1121'],
    part55: ['............ww', '', '........122222221', '......122332232222221', '....12233322333223222221', '...1223322333322333222221', '...1233223333223333223322', '....12332**33233332233222', '....123223332233322332232', '.....12332233223322332233', '.....1233223322332233222', '......12332233223322332221', '......1223223322332233221', '.......123223322332233221', '.......12232332233223221', '.......1122322233223221', '........11212232232221', '...........112222222', '.............11222.1', '..............1121'],
    twoblock: ['...........ww', '', '........122222221', '......122332232222221', '....12233322333223222221', '...1223322333322333222221', '..122332233332233332233221', '..12332233**2333322332222', '.112322333223332233223221', '1.1232233223322332232211', '...12.2332232211000111100', '...1..12.1..00000000000', '............00000000000', '.............0000000000', '.............000000000', '.............000000000', '............000000000', '.............0000000'],
    slick: ['', '', '........122222221', '......122232232222221', '.....1223233223322322221', '....122322332233223322221', '....122332233**3322332221', '.....12233223322332233221', '......1223322332233223321', '.......12233223322332232', '........1223322332233222', '.........122332233223321', '..........1223322332232', '..........112233223322', '...........11223322322', '...........1122322322', '............11222322', '.............112222', '..............1121']
  };
  var BACK = ['', '', '........1222221221', '......12233221233221', '....122333322123333221', '...12333**332123333222', '...12333332212223333322', '..12333332212212333333221', '..12333322123321233332221', '..12333221233322123333211', '..12332212333322122333211', '..12332212333332212233321', '..12322123332332212233321', '..12321233321233221233321', '..12221233221123321233321', '..12212332212212332122221', '..11212322121121232122211', '...1112321.1211.12212111', '....11.121..1..1121.11'];
  /* 뒤통수를 둥글게: 줄마다 오른쪽 끝을 맞춘다 */
  function fit(map, end) { return map.map(function (r, j) { var e = end[j]; if (!e || j < 2) return r; r = r.slice(0, e + 1).replace(/\.+$/, ''); while (r.length < e - 1) r += '332213'[r.length % 6]; return r.length >= e ? r.slice(0, e - 1) + '21' : r + '21'; }); }
  var SE = [0, 0, 17, 20, 21, 22, 23, 23, 24, 24, 24, 24, 24, 24, 23, 23, 22, 22, 21, 19]; Object.keys(SIDE).forEach(function (k) { SIDE[k] = fit(SIDE[k], k === 'twoblock' ? SE.slice(0, 11) : SE); });
  BACK = fit(BACK, [0, 0, 17, 19, 21, 22, 22, 23, 23, 23, 23, 23, 23, 23, 23, 22, 21]); BACK[15] = '...' + BACK[15].slice(3); BACK[16] = '....' + BACK[16].slice(4);
  /* 이마에 드리운 머리 그늘 */
  function browShade(P, ch) { for (var y = HT - 1; y > 0; y--) for (var x = 0; x < W; x++) { var q = P.at(x, y), u = P.at(x, y - 1); if (q && q.r === ch.sR && q.t < 0 && u && (u.r === ch.hR || u.r === ch.bR) && y < 46) q.t = 1; } }
  var FLY = { trident: [[26, 21], [25, 20], [24, 19], [23, 19], [22, 19], [21, 20], [39, 27], [40, 26], [41, 26]], part55: [[28, 20], [29, 19], [30, 19], [31, 19], [32, 20], [15, 30], [14, 31], [14, 32]], part28: [[30, 20], [31, 19], [32, 18], [33, 18], [34, 18], [35, 19], [40, 30], [41, 31], [41, 32]], twoblock: [[27, 20], [26, 19], [25, 19]], slick: [[34, 21], [35, 20], [36, 20]] };
  function fly(P, ch, hx, hy, fl) { (FLY[ch.hairStyle] || FLY.trident).forEach(function (k) { wisp(P, ch, (fl ? 55 - k[0] : k[0]) + hx, k[1] + hy); }); }
  function paint(P, R, map, hx, hy, bR) {
    var id = ++P.n;
    map.forEach(function (row, j) { for (var c = 0; c < row.length; c++) { var k = row[c]; if (k === '.') continue; var x = 15 + c + hx, y = 20 + j + hy; if (x < 0 || x >= W || y < 0 || y >= HT) continue; var r = bR && (c === 9 || c === 10 && j % 3) && k !== '0' && j < 16 ? bR : R, w = k === 'w'; if (w && P.p[y * W + x]) continue; P.p[y * W + x] = { r: r, nx: (c - 12.5) / 13 * .9, ny: (j - 9) / 11, b: 0, id: id, t: w ? 1 : k === '*' ? 4 : +k, w: w }; } });
  }
  /* 결이 흐르는 넓은 머리: 폭에 맞춰 가닥이 휘고 끝이 들쭉날쭉하다 */
  function mass(P, R, rows, n, o) {
    o = o || {}; var id = ++P.n, last = rows[rows.length - 1][0], ends = [0, 2, 1, 3, 0, 2, 1, 2, 0, 3, 1];
    rows.forEach(function (r, j) { var m = (r[1] + r[2]) / 2, h = (r[2] - r[1] + 1) / 2, pl = null; for (var x = r[1]; x <= r[2]; x++) { var l = Math.floor((x - m + h) / (2 * h) * n), e = last - ends[(l * 3 + 1) % 11]; if (r[0] > e) { pl = null; continue; } var line = pl !== null && pl !== l && (j > 4 || o.full), t = line ? (l % 3 ? 1 : 0) : r[0] >= e - 1 ? 1 : (l * 5 % 3 === 0 ? 3 : 2); if (o.dark) t = Math.max(0, t - 1); if (x === r[1] || x === r[2]) t = Math.min(t, 1); pl = l; if (r[0] < 0 || r[0] >= HT || x < 0 || x >= W) continue; P.p[r[0] * W + x] = { r: R, nx: (x - m) / h * .9, ny: -.6 + j / rows.length, b: 0, id: id, t: t }; } });
  }
  function rowsOf(y, ws, dx, sway) { return ws.map(function (w, i) { var s = (dx || 0) + Math.round((sway || 0) * i / ws.length); return [y + i, AX - w + s, AX - 1 + w + s]; }); }
  /* 묶은 머리 한 가닥: 휘어 나갔다가 물결치며 가늘어진다 */
  function tail(P, ch, x, y, n, w, o) {
    o = o || {}; var out = o.out || 0, lag = o.lag || 0, id = ++P.n, i, j, cx, ww;
    for (i = 0; i < n; i++) {
      var u = i / (n - 1); cx = x + out * Math.sin(Math.min(1, u * 2.2) * 1.57) + Math.sin(u * 5.2) * (o.braid ? .4 : 1.1) * (out < 0 ? 1 : -1) + lag * u * 2; ww = Math.max(1, w * (u < .15 ? .6 + u * 2.6 : 1 - Math.pow(u, 2.4) * .8)); var a = Math.round(cx - ww / 2), b = Math.round(cx + ww / 2) - 1;
      for (j = a; j <= b; j++) { var k = j - a, t = k === 0 ? 1 : k === b - a ? 1 : (k + (i >> 3)) % 3 === 0 ? 1 : k === 1 ? 3 : 2; if (o.braid) t = (i + Math.abs(k - (b - a) / 2)) % 3 < 1 ? 0 : k < (b - a) / 2 ? 3 : 2; if (y + i >= 0 && y + i < HT && j >= 0 && j < W) P.p[(y + i) * W + j] = { r: ch.hR, nx: (j - cx) / ww * 1.6, ny: -.5 + u, b: 0, id: id, t: t }; }
    }
    cx = Math.round(cx); if (!o.braid) { wisp(P, ch, cx + (out < 0 ? -2 : 2), y + n - 3); wisp(P, ch, cx + (out < 0 ? -3 : 3), y + n - 2); }
    else { var ey = y + n - 1; P.part(ch.gR, [[ey, cx - 1, cx + 1], [ey + 1, cx - 2, cx + 1], [ey + 2, cx - 1, cx + 1], [ey + 3, cx - 1, cx]]); P.dot(GOLD, 3, cx, ey + 1); }
    if (!o.noTie) { a = Math.round(x - w * .35); P.part(ch.gR, [[y, a - 1, a + Math.round(w * .7)], [y + 1, a - 1, a + Math.round(w * .7)]]); }
  }
  function wisp(P, ch, x, y) { if (x < 0 || y < 0 || x >= W || y >= HT || P.p[y * W + x]) return; P.p[y * W + x] = { r: ch.hR, nx: 0, ny: 0, b: 0, id: ++P.n, t: 1, w: 1 }; }
  function tieLen(ch) { return ch.hairLen === 'long' ? 27 : ch.hairLen === 'bob' ? 19 : 12; }

  // ── 얼굴 ── 눈은 세 칸 너비, 아래로 내려 앉힌다
  function eye(P, ch, x, y, s, face, col, n) {
    var L = ch.lash, E = ch.eR[col], i; n = n || 3;
    function row(t, r, yy, a, b) { for (var k = a; k <= b; k++) P.dot(r, t, x + k, yy); }
    if (face === 'blink') { row(0, L, y + 2, 0, n - 1); return; }
    if (face === 'happy') { row(0, L, y + 1, n === 2 ? 0 : 1, n === 2 ? 0 : 1); P.dot(L, 0, x, y + 2); P.dot(L, 0, x + n - 1, y + 2); return; }
    if (face === 'hot') { for (i = 0; i < 3; i++) { var d = i === 1 ? 1 : 0; P.dot(L, 0, s < 0 ? x + d * (n - 1) : x + n - 1 - d * (n - 1), y + i); if (n > 2) P.dot(L, 0, x + 1, y + i * (i === 1 ? 1 : 1)); } return; }
    row(0, L, y, 0, n - 1); if (face === 'flat') { row(0, L, y + 1, 0, n - 1); row(1, E, y + 2, 0, n - 1); row(2, E, y + 3, 0, n - 1); return; }
    row(0, E, y + 1, 0, n - 1); row(1, E, y + 2, 0, n - 1); row(2, E, y + 3, 0, n - 1); P.dot(WHITE, 3, x, y + 1); P.dot(E, 2, x + n - 1, y + 2); P.dot(E, 3, x + n - 1, y + 3); P.dot(L, 0, s < 0 ? x - 1 : x + n, y + 1);
  }
  function mouth(P, ch, x, y, face, side) {
    var R = ['#8a3348', '#c25a68', '#e88a8e'];
    if (face === 'happy') { P.dot(R, 0, x, y - 1); if (!side) P.dot(R, 0, x + 1, y - 1); P.dot(R, 2, x, y); if (!side) P.dot(R, 2, x + 1, y); } else if (face === 'm' || face === 'hot') { P.dot(R, 0, x, y); if (!side) P.dot(R, 0, x + 1, y); } else { P.dot(ch.sR, 0, x, y); if (!side) P.dot(ch.sR, 1, x + 1, y); }
  }
  function gearF(P, ch, hy) {
    var y = 36 + hy, G = ch.glR, i;
    if (ch.glasses) { [[21, 25], [30, 34]].forEach(function (e, n) { if (n && ch.eyepatch) return; for (var x = e[0]; x <= e[1]; x++) for (var k = 0; k < 5; k++) { var ed = x === e[0] || x === e[1] || k === 4; if (ch.glasses === 'sun') P.dot(SHOE, k === 0 && x < e[0] + 2 ? 4 : 1, x, y + k); else if (ed && !(k === 4 && ch.glasses === 'round' && (x === e[0] || x === e[1]))) P.dot(G, k === 4 ? 1 : 2, x, y + k); } }); for (i = 26; i < 30; i++) P.dot(G, 2, i, y + 1); }
    if (ch.eyepatch) { var K = ch.eyepatch === 'white' ? WHITE : SHOE; P.part(K, [[y - 1, 31, 34], [y, 30, 35], [y + 1, 30, 35], [y + 2, 30, 35], [y + 3, 31, 34]], { ny: [-.3, .3] }); for (i = 0; i < 12; i++) P.dot(K, 1, 30 - i, y - 2 - (i * .55 | 0)); }
  }
  function horn(P, x, hy) { P.part(GOLD, [[16 + hy, x, x], [17 + hy, x - 1, x], [18 + hy, x - 1, x + 1], [19 + hy, x - 1, x + 1], [20 + hy, x - 2, x + 1], [21 + hy, x - 2, x + 1], [22 + hy, x - 2, x + 2]]); P.dot(GOLD, 1, x, 18 + hy); P.dot(GOLD, 1, x, 20 + hy); }

  // ── 몸 ── 작고 또렷하게
  function legsFB(P, ch, q, back) {
    [[q.A, 0], [q.B, 1]].forEach(function (k) {
      var up = k[0][1], m = k[1] ? mir : function (r) { return r; }, robe = ch.bottom !== 'baji';
      if (!robe) { P.part(ch.cR, m([[47, 23, 27], [48, 22, 27], [49 - up, 22, 26], [50 - up, 22, 26]])); P.part(ch.gR, m([[51 - up, 23, 26]])); }
      else P.part(WHITE, m([[51 - up, 24, 26]]));
      P.part(SHOE, m([[52 - up, 22, 26], [53 - up, 22, 26]]), { b: .2 }); if (!back) P.dot(WHITE, 1, k[1] ? 31 : 24, 52 - up);
    });
  }
  function folds(P, rows, ks) { rows.forEach(function (r) { var w = (r[2] - r[1] + 1) / 2, m = (r[1] + r[2] + 1) / 2; ks.forEach(function (k) { P.fold(Math.round(m + k * w), r[0], -1); P.fold(Math.round(m + k * w) - 1, r[0], .4); }); }); }
  function trim(P, ch, rows) { var r = rows[rows.length - 1]; P.part(ch.gR, [r], { ny: [0, 0] }); for (var x = r[1] + 1; x < r[2]; x += 3) P.dot(GOLD, 3, x, r[0]); }
  function lower(P, ch, q, side) {
    var rows, t = ch.tall, s = side ? Math.abs(q.sway) : q.sway;
    if (ch.bottom === 'skirt') { rows = C(46, [5, 6, 7, 7, 8, 8]).map(function (r, i) { return [r[0], r[1] + (i > 2 ? s : 0), r[2] + (i > 2 ? s : 0)]; }); P.part(ch.cR, rows, { ny: [-.4, .3] }); folds(P, rows, [-.55, 0, .5]); trim(P, ch, rows); }
    else if (ch.bottom === 'dopo') { rows = C(46 - t, [5, 5, 6, 6, 6, 7, 7, 7].slice(0, 6 + t)).map(function (r, i) { return [r[0], r[1] + (i > 4 ? s : 0), r[2] + (i > 4 ? s : 0)]; }); P.part(ch.cR, rows, { ny: [-.4, .3] }); folds(P, rows, side ? [0] : [-.5, .5]); var l = rows[rows.length - 1]; for (var x = l[1]; x <= l[2]; x++) P.dot(ch.gR, 1, x, l[0]); if (!side) rows.slice(2).forEach(function (r) { P.fold(28 + (r[0] > 49 ? s : 0), r[0], -1.2); }); }
    else P.part(ch.cR, C(46, [5, 5]), { b: -.1 });
  }
  function paperCharm(P, x, y, glow) { var Y = ['#a9721f', '#e3b344', '#ffe08a', '#fff2b8', '#ffffff'], R = ['#8e1f22', '#b52a2a', '#c0392b', '#e05a4a', '#fff'], rows = [], i; for (i = 0; i < 7; i++) rows.push([y + i, x - 2, x + 2]); P.part(Y, rows, { round: .3 }); for (i = 1; i < 6; i++) P.dot(R, 2, x, y + i); [-1, 1].forEach(function (d) { P.dot(R, 2, x + d, y + 2); P.dot(R, 2, x + d, y + 4); }); [[-4, 1], [4, 3], [-4, 6], [0, -2]].forEach(function (k) { P.dot(glow, 3, x + k[0], y + k[1], 1); }); }
  function norigae(P, ch, x, y, sway) {
    if (ch.accent === 'collar' || !ch.house) return; var n = H.NORIGAE[ch.norigae] || H.NORIGAE.maedeup, g = ramp(n.gem), h = ch.hsR;
    if (ch.icon) { n.shape.forEach(function (r, j) { for (var k = 0; k < 3; k++) if (r[k] === 'X') P.dot(g, j === 0 ? 3 : j === 2 ? 1 : 2, x - 1 + k, y + 1 + j); }); for (var j = 0; j < 4; j++) { P.dot(h, 1, x - 1, y + 4 + j); P.dot(h, 3, x, y + 4 + j); P.dot(h, 2, x + 1, y + 4 + j); } P.dot(h, 2, x, y); return; }
    P.dot(g, 3, x, y); P.dot(g, 2, x + 1, y); P.dot(h, 3, x + sway, y + 1); P.dot(h, 2, x + 1 + sway, y + 1); P.dot(h, 2, x + sway, y + 2); P.dot(h, 1, x + 1 + sway, y + 2); P.dot(h, 1, x + sway, y + 3);
  }
  function armFB(P, ch, by, right, dy, cast, glow) {
    var m = right ? mir : function (r) { return r; }, y = by + dy;
    if (cast) { var h = cast === 1 ? -3 : 0; P.part(ch.cR, m([[42 + by, 21, 24], [43 + by + h, 17, 23], [44 + by + h, 16, 23], [45 + by + h, 16, 21], [46 + by + h, 17, 19]])); P.part(ch.gR, m([[43 + by + h, 15, 16], [44 + by + h, 15, 16], [45 + by + h, 15, 16]])); P.part(ch.sR, m([[43 + by + h, 12, 14], [44 + by + h, 12, 14]])); if (cast === 1) paperCharm(P, right ? 43 : 12, 33 + by, glow); else [[9, 42], [7, 44], [10, 46], [5, 43]].forEach(function (k, i) { P.dot(glow, 3 + i % 2, right ? 55 - k[0] : k[0], k[1] + by, 1); }); return; }
    P.part(ch.cR, m([[42 + y, 22, 24], [43 + y, 21, 24], [44 + y, 20, 23], [45 + y, 19, 23], [46 + y, 18, 22]])); P.part(ch.gR, m([[47 + y, 18, 21]])); P.part(ch.sR, m([[48 + y, 18, 20], [49 + y, 19, 20]]));
  }
  function torso(P, ch, by, back) {
    P.part(ch.cR, [[42 + by, 24, 31], [43 + by, 23, 32], [44 + by, 23, 32], [45 + by, 23, 32], [46 + by, 23, 32]].concat(by < 0 && ch.tall ? [[47 + by, 23, 32]] : []), { ny: [-.5, .4] });
    if (back) { for (var x = 25; x < 31; x++) P.dot(ch.gR, 2, x, 42 + by); P.fold(27, 44 + by, -1); P.fold(27, 45 + by, -1); } else {
      [[25, 42, 2], [26, 43, 2], [27, 44, 2], [28, 45, 1], [30, 42, 2], [29, 43, 1]].forEach(function (k) { P.dot(ch.gR, k[2], k[0], k[1] + by); }); [[26, 42], [27, 43], [28, 44], [29, 42], [28, 43]].forEach(function (k) { P.dot(WHITE, 3, k[0], k[1] + by); }); P.dot(ch.sR, 1, 27, 42 + by); P.dot(ch.sR, 1, 28, 42 + by);
      if (ch.bottom !== 'dopo') { P.dot(ch.gR, 3, 29, 45 + by); P.dot(ch.gR, 2, 30, 45 + by); P.dot(ch.gR, 2, 30, 46 + by); P.dot(ch.gR, 1, 30, 47 + by); }
    }
    if (ch.bottom === 'dopo') { P.part(ch.gR, [[46 + by, 23, 32]], { ny: [0, 0] }); if (!back) { P.dot(GOLD, 3, 27, 46 + by); P.dot(GOLD, 2, 28, 46 + by); P.dot(ch.gR, 2, 28, 47 + by); P.dot(ch.gR, 1, 28, 48 + by); } }
  }
  function front(P, ch, q, face) {
    var by = q.bob - ch.tall, hy = by, T = ch.hairTie, n = tieLen(ch), lift = q.act === 'walk' ? Math.round(q.arm / 3) : 0, sl = ch.hairStyle === 'slick' || ch.hairStyle === 'twoblock';
    if (T === 'ponyHi') tail(P, ch, 35, 21 + hy, n + 1, 7, { out: 7, lag: q.sway }); if (T === 'tailUp') { tail(P, ch, 19, 23 + hy, n + 1, 7, { out: -6, lag: q.sway }); tail(P, ch, 37, 23 + hy, n + 1, 7, { out: 6, lag: q.sway }); }
    if (T === 'side') tail(P, ch, 38, 27 + hy, n, 7, { out: 4, lag: q.sway }); if (T === 'sideMini') tail(P, ch, 37, 24 + hy, 9, 5, { out: 4 }); if (T === 'tailDown') { tail(P, ch, 18, 36 + hy, n - 8, 6, { lag: q.sway, out: -2 }); tail(P, ch, 38, 36 + hy, n - 8, 6, { lag: q.sway, out: 2 }); }
    if (ch.hairLen === 'long' && !T) { mass(P, ch.hR, rowsOf(30 + hy, [11, 11, 11, 11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 11, 11, 11, 10], 0, q.sway), 8, { full: 1 }); wisp(P, ch, 15 + q.sway, 50 + hy); wisp(P, ch, 41 + q.sway, 49 + hy); }
    else if (ch.hairLen === 'bob' && !T) mass(P, ch.hR, rowsOf(32 + hy, [11, 11, 11, 11, 12, 12, 12, 12, 12, 11, 10], 0, 0), 7, { full: 1 });
    else mass(P, ch.hR, rowsOf(30 + hy, [11, 11, 11, 11, 10, 10, 10, 9, 9, 8, 7], 0, 0), 6, { dark: 1, full: 1 });
    legsFB(P, ch, q); lower(P, ch, q); torso(P, ch, by); armFB(P, ch, by, 0, lift, q.cast, q.glow); armFB(P, ch, by, 1, -lift); norigae(P, ch, 25, 46 + by, q.sway);
    // 얼굴
    P.part(ch.sR, sh(C(26, [9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 8, 7, 5]), 0, hy), { ny: [0, 0], round: 0 });
    var x;
    if (sl) { P.part(ch.sR, sh([[35, 17, 18], [36, 17, 18], [37, 18, 18]], 0, hy)); P.part(ch.sR, mir(sh([[35, 17, 18], [36, 17, 18], [37, 18, 18]], 0, hy))); }
    [20, 21, 34, 35].forEach(function (k) { P.dot(ch.blR, 2, k, 39 + hy); }); if (face === 'hot' || face === 'happy') [22, 23, 32, 33].forEach(function (k) { P.dot(ch.blR, 2, k, 39 + hy); });
    eye(P, ch, 22, 36 + hy, -1, face, 0); eye(P, ch, 31, 36 + hy, 1, face, 1); mouth(P, ch, 27, 40 + hy, face);
    if (face === 'm' || face === 'hot') { P.dot(ch.lash, 0, 25, 35 + hy); P.dot(ch.lash, 0, 30, 35 + hy); P.dot(ch.lash, 0, 24, 34 + hy); P.dot(ch.lash, 0, 31, 34 + hy); }
    paint(P, ch.hR, HAIR[ch.hairStyle] || HAIR.trident, 0, hy, ch.bR); browShade(P, ch); fly(P, ch, 0, hy); gearF(P, ch, hy);
    if (T === 'tailUp') [[18, 24], [35, 24]].forEach(function (k) { P.part(ch.gR, [[k[1] + hy, k[0], k[0] + 2], [k[1] + 1 + hy, k[0], k[0] + 2]]); });
    if (ch.hairLen === 'long' && !T || ch.hairLen === 'bob' && !T) { var ln = ch.hairLen === 'long' ? 11 : 5; [0, 1].forEach(function (s) { for (var i = 0; i < ln; i++) { var a = s ? 36 : 17, b = s ? 38 : 19; for (var x2 = a; x2 <= b; x2++) if (!(i > ln - 3 && x2 === (s ? b : a))) P.dot(ch.hR, x2 === (s ? a : b) ? 0 : x2 === (s ? b : a) ? 1 : 2, x2 + (i > 6 ? q.sway : 0), 38 + i + hy); } }); }
    if (T === 'braid') tail(P, ch, 36, 38 + hy, Math.max(7, n - 15), 4, { braid: 1, noTie: 1, lag: q.sway }); if (T === 'ponyLo') tail(P, ch, 36, 38 + hy, Math.max(7, n - 14), 5, { lag: q.sway });
    if (ch.extra === 'horn') horn(P, 24, hy);
  }
  function back(P, ch, q) {
    var by = q.bob - ch.tall, hy = by, T = ch.hairTie, n = tieLen(ch), lift = q.act === 'walk' ? Math.round(q.arm / 3) : 0, L;
    legsFB(P, ch, q, 1); lower(P, ch, q); torso(P, ch, by, 1); armFB(P, ch, by, 0, -lift); armFB(P, ch, by, 1, lift, q.cast, q.glow);
    if (T === 'tailUp') { tail(P, ch, 19, 23 + hy, n + 1, 7, { out: -6, lag: q.sway }); tail(P, ch, 37, 23 + hy, n + 1, 7, { out: 6, lag: q.sway }); } if (T === 'side') tail(P, ch, 17, 27 + hy, n, 7, { out: -4, lag: q.sway }); if (T === 'sideMini') tail(P, ch, 18, 24 + hy, 9, 5, { out: -4 });
    L = ch.hairLen === 'long' && !T ? [10, 11, 11, 12, 12, 12, 12, 12, 11, 11, 11, 10] : ch.hairLen === 'bob' && !T ? [10, 11, 11, 10] : ch.hairStyle === 'twoblock' ? [] : [8, 7];
    if (L.length) mass(P, ch.hR, rowsOf(37 + hy, (L.length > 2 ? [10, 10, 10] : [8, 8, 7, 6]).concat(L.length > 2 ? L : []), 0, L.length > 9 ? q.sway : 0), 6); var x;
    paint(P, ch.hR, L.length > 2 ? BACK.slice(0, 18) : BACK, 0, hy); fly(P, ch, 0, hy, 1); if (ch.bR) for (x = 26; x < 36; x++) P.dot(ch.bR, 2, 20, x + hy);
    if (ch.hairStyle === 'twoblock') for (var y = 35; y < 40; y++) for (x = 20; x < 36; x++) if (P.at(x, y + hy)) P.dot(ch.hR, 0, x, y + hy);
    if (T === 'ponyHi') tail(P, ch, 28, 22 + hy, n + 2, 8, { lag: q.sway }); if (T === 'ponyLo') tail(P, ch, 28, 37 + hy, Math.max(8, n - 12), 6, { lag: q.sway }); if (T === 'braid') tail(P, ch, 28, 37 + hy, Math.max(8, n - 15), 5, { braid: 1, lag: q.sway }); if (T === 'tailDown') { tail(P, ch, 19, 36 + hy, n - 8, 6, { lag: q.sway, out: -2 }); tail(P, ch, 37, 36 + hy, n - 8, 6, { lag: q.sway, out: 2 }); }
    if (ch.eyepatch) for (x = 17; x < 39; x++) P.dot(ch.eyepatch === 'white' ? WHITE : SHOE, 1, x, 33 + hy - ((x - 17) >> 3)); if (ch.extra === 'horn') horn(P, 31, hy);
  }
  function side(P, ch, q, face, flip) {
    var by = q.bob - ch.tall, hy = by, hx = q.lean ? -2 : 0, T = ch.hairTie, n = tieLen(ch), robe = ch.bottom !== 'baji', tr = Math.abs(q.sway), hs = ch.hairStyle;
    function leg(k, far) { var x = 28 - k[0], up = k[1], b = far ? -.6 : 0; if (!robe) P.part(ch.cR, [[47, 25, 30], [48, Math.round((27 + x) / 2) - 2, Math.round((28 + x) / 2) + 2], [49 - up, x - 2, x + 2], [50 - up, x - 2, x + 2]], { b: b }); P.part(robe ? WHITE : ch.gR, [[51 - up, x - 1, x + 1]], { b: b }); P.part(SHOE, [[52 - up, x - 3, x + 1], [53 - up, x - 3, x + 1]], { b: b + .2 }); }
    function arm(sw, far) { var b = far ? -.6 : 0, x = 28 - sw; P.part(ch.cR, [[42 + by, 27, 29], [43 + by, 26 - (sw >> 2), 30 - (sw >> 2)], [44 + by, 26 - (sw >> 1), 30 - (sw >> 1)], [45 + by, x - 2, x + 2], [46 + by, x - 2, x + 2]], { b: b }); P.part(ch.gR, [[47 + by, x - 2, x + 1]], { b: b }); P.part(ch.sR, [[48 + by, x - 1, x + 1], [49 + by, x - 1, x]], { b: b }); }
    if (T === 'tailUp') tail(P, ch, 25, 22 + hy, n, 6, { out: 2, lag: tr });
    arm(-q.arm, 1); leg(q.B, 1); leg(q.A, 0); lower(P, ch, q, 1);
    P.part(ch.cR, [[42 + by, 25, 31], [43 + by, 24, 32], [44 + by, 24, 32], [45 + by, 24, 32], [46 + by, 24, 32]].concat(ch.tall ? [[47 + by, 24, 32]] : []), { ny: [-.5, .4] }); [[27, 42, 2], [26, 43, 2], [25, 44, 2], [24, 45, 1]].forEach(function (k) { P.dot(ch.gR, k[2], k[0], k[1] + by); }); P.dot(WHITE, 3, 26, 42 + by); P.dot(WHITE, 3, 25, 43 + by); if (ch.bottom === 'dopo') P.part(ch.gR, [[46 + by, 24, 32]], { ny: [0, 0] });
    norigae(P, ch, 24, 46 + by, tr);
    if (q.cast) { var h = q.cast === 1 ? -3 : 0; P.part(ch.cR, [[42 + by, 24, 29], [43 + by + h, 18, 29], [44 + by + h, 17, 28], [45 + by + h, 17, 24], [46 + by + h, 18, 20]]); P.part(ch.gR, [[43 + by + h, 16, 17], [44 + by + h, 16, 17], [45 + by + h, 16, 17]]); P.part(ch.sR, [[43 + by + h, 13, 15], [44 + by + h, 13, 15]]); if (q.cast === 1) paperCharm(P, 11, 33 + by, q.glow); else [[10, 42], [8, 44], [11, 46], [6, 43]].forEach(function (k, j) { P.dot(q.glow, 3 + j % 2, k[0], k[1] + by, 1); }); } else arm(q.arm, 0);
    if (ch.hairLen === 'long' && !T) mass(P, ch.hR, [].concat.apply([], [0].map(function () { var a = []; for (var i = 0; i < 20; i++) a.push([31 + i + hy, 29 + hx + (i > 10 ? 1 : 0) + Math.round(tr * i / 12), 39 + hx + Math.round(tr * i / 9) - (i > 16 ? 1 : 0)]); return a; })), 4, { full: 1 });
    else if (ch.hairLen === 'bob' && !T) mass(P, ch.hR, [[35, 27, 38], [36, 27, 39], [37, 27, 39], [38, 27, 39], [39, 27, 39], [40, 27, 39], [41, 28, 38], [42, 28, 37]].map(function (r) { return [r[0] + hy, r[1] + hx, r[2] + hx]; }), 5, { full: 1 });
    if (T === 'ponyHi') tail(P, ch, 37 + hx, 22 + hy, n + 1, 7, { out: 5, lag: tr }); if (T === 'ponyLo') tail(P, ch, 36 + hx, 37 + hy, Math.max(8, n - 12), 6, { out: 1, lag: tr }); if (T === 'braid') tail(P, ch, 35 + hx, 37 + hy, Math.max(8, n - 15), 5, { braid: 1, lag: tr });
    P.part(ch.sR, sh([[27, 19, 32], [28, 19, 32], [29, 19, 32], [30, 19, 32], [31, 19, 32], [32, 19, 32], [33, 19, 32], [34, 19, 32], [35, 19, 32], [36, 19, 32], [37, 18, 32], [38, 19, 31], [39, 19, 30], [40, 21, 28]], hx, hy), { ny: [0, 0], round: 0 }); var x;
    P.dot(ch.blR, 2, 23 + hx, 39 + hy); P.dot(ch.blR, 2, 24 + hx, 39 + hy); eye(P, ch, 20 + hx, 36 + hy, 1, face, flip ? 1 : 0, 2); mouth(P, ch, 21 + hx, 40 + hy, face, 1);
    var map = hs === 'part28' ? (flip ? SIDE.part55 : SIDE.trident) : SIDE[hs] || SIDE.trident; paint(P, ch.hR, map, hx, hy, ch.bR); browShade(P, ch); fly(P, ch, hx, hy, 0);
    if (hs === 'slick' || hs === 'twoblock') { P.part(ch.sR, sh([[35, 27, 28], [36, 27, 29], [37, 27, 28]], hx, hy)); P.dot(ch.sR, 0, 28 + hx, 36 + hy); }
    if (!T && ch.hairLen !== 'short') for (var i = 0; i < (ch.hairLen === 'long' ? 9 : 5); i++) [0, 1, 2].forEach(function (k) { P.dot(ch.hR, k === 0 ? 0 : k === 1 ? 2 : 3, 27 + k + hx, 35 + i + hy); });
    if (T === 'tailUp') tail(P, ch, 32 + hx, 22 + hy, n + 1, 7, { lag: tr, out: 2 }); if (T === 'tailDown') tail(P, ch, 31 + hx, 36 + hy, n - 8, 6, { lag: tr, out: 1 }); if (T === 'side' && !flip) tail(P, ch, 32 + hx, 27 + hy, n, 6, { lag: tr, out: 1 }); if (T === 'sideMini' && !flip) tail(P, ch, 32 + hx, 24 + hy, 9, 5, { out: 1 });
    var G = ch.glR; if (ch.glasses) { for (i = 0; i < 4; i++) { P.dot(G, 2, 23 + hx, 36 + i + hy); if (ch.glasses === 'sun') for (x = 19; x < 23; x++) P.dot(SHOE, 1, x + hx, 36 + i + hy); } for (x = 19; x < 23; x++) P.dot(G, 1, x + hx, 40 + hy); for (x = 24; x < 28; x++) P.dot(G, 1, x + hx, 36 + hy); }
    if (ch.eyepatch) { var K = ch.eyepatch === 'white' ? WHITE : SHOE; if (flip) P.part(K, sh([[35, 19, 22], [36, 19, 23], [37, 19, 23], [38, 19, 23], [39, 20, 22]], hx, hy)); for (i = 23; i < 38; i++) P.dot(K, 1, i + hx, 35 + hy - ((i - 23) >> 2)); }
    if (ch.extra === 'horn') horn(P, 25 + hx, hy);
  }

  /* 사람 만들기. 저장된 꾸미기 값(머리 · 눈 · 안경 · 하의 …)을 그대로 받는다 */
  H.makePerson = function (o) {
    var ch = Object.assign({ gender: 'n', skin: '#ffe3c8', hair: '#2b2321', eyeL: '#6b4428', hairStyle: 'trident', hairLen: 'short', hairTie: '', hairBridge: '', glasses: '', glassColor: '#d4a44a', eyepatch: '', bottom: 'baji', accent: 'both', norigae: 'maedeup', house: '' }, o), hs = H.HOUSES[ch.house];
    ch.tall = ch.bottom === 'dopo' ? 2 : 0;
    var plain = !hs || ch.accent === 'norigae', hc = hs ? hs.color : '#8d8796'; if (hs && hs.id === 'baek') hc = '#e3e8f0';
    ch.hsR = ramp(hc); ch.gR = plain ? ramp('#77708a') : ch.hsR; if (hs && hs.id === 'baek' && !plain) ch.gR = ['#5f6a84', '#a3afc4', '#e3e8f0', '#fbfdff', '#ffffff'];
    ch.cR = ch.uniform ? ramp(ch.uniform) : CLOTH; ch.cD = ch.cR.slice(); var sk = mix(ch.skin, '#fff8f4', .4); ch.sR = [mix(sk, '#7a3a50', .5), mix(sk, '#c98a8e', .38), sk, mix(sk, '#ffffff', .4), '#ffffff'];
    var hb = ch.hair === '#2b2321' ? '#3a3644' : ch.hair; function hair(b) { return [mix(b, '#0d0918', .66), mix(b, '#1c1434', .32), b, mix(b, '#fff8f0', .2), mix(mix(b, '#ffe9b8', .6), '#ffffff', .35)]; } ch.hR = hair(hb); ch.bR = ch.hairBridge ? hair(ch.hairBridge) : null;
    ch.glR = ramp(ch.glassColor); ch.lash = [mix(hb, '#0c0814', .88)]; ch.eR = [ch.eyeL, ch.eyeR || ch.eyeL].map(function (e) { return [mix(e, '#0c0818', .72), mix(e, '#150c28', .3), mix(e, '#ffffff', .18), mix(e, '#ffffff', .6)]; }); var bl = mix(sk, '#f0647c', .3); ch.blR = [bl, bl, bl, bl, bl];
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
    var P = ch.pp[k]; if (!P) { P = ch.pp[k] = new Paper(); P.black = 1; var q = poseOf(act, i); q.glow = o.glow ? ramp(o.glow) : GLOW; if (v === 'f') front(P, ch, q, face); else if (v === 'b') back(P, ch, q); else side(P, ch, q, face, v === 'r'); }
    if (++ch.hn > 500) { ch.hb = {}; ch.hn = 0; }
    return ch.hb[kk] = P.ink(v === 'r', L);
  };
  /* 빛의 쪽과 세기를 여덟 방향 · 세 단계로 묶는다 */
  H.litFrom = function (dx, dy, k, c) { var a = Math.round(Math.atan2(dy, dx) / .7854) & 7; k = k > .66 ? 3 : k > .33 ? 2 : 1; return { dx: Math.cos(a * .7854), dy: Math.sin(a * .7854), k: k, c: c || '#ffc878', key: 'L' + a + k + (c || '') }; };
  H.norigaeIcon = function (k, house) { var P = new Paper(), hs = H.HOUSES[house] || H.HOUSES.cheong; norigae(P, { icon: 1, house: hs.id, accent: 'both', norigae: k, hsR: ramp(hs.color) }, 28, 20, 0); var im = P.ink(), cv = document.createElement('canvas'); cv.width = 7; cv.height = 12; cv.getContext('2d').drawImage(im, -25, -18); return cv; };
  /* 색 하나로 칠한 그림자 모습 (괴이) */
  H.shadowOf = function (img, col) { var cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; cv.ax = img.ax; cv.ay = img.ay; var c = cv.getContext('2d'); c.drawImage(img, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = col; c.fillRect(0, 0, cv.width, cv.height); return cv; };
})(window.HD);
