/* 로우폴리 인물. 사람 값(ch: 머리 · 눈 · 옷 …)을 받아 작은 WebGL 로 그린다.
   키 4.3, 발바닥 y=0, 정면 +z. 얼굴 · 앞머리 · 옷은 캔버스에 그려 모형 앞면에 비춘다. */
window.HD = window.HD || {};
(function (H) {
  'use strict';
  var mix = H.mix, HC = 2.9, SK = [1.27, 1.19, 1.1], PW = 2.45, FW = 1.48, FH = 1.24, HW = 1.64, made = [], cv, gl, pr, loc;

  // ── 행렬 ──
  function mul(a, b) { var o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
  function T(x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); }
  function RX(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
  function RY(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
  function RZ(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  var ID = T(0, 0, 0);
  function about(x, y, z, m) { return mul(T(x, y, z), mul(m, T(-x, -y, -z))); }

  // ── 그물 ──
  function Mesh() { this.p = []; this.n = []; this.u = []; this.i = []; }
  Mesh.prototype.v = function (p, n, u) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.u.push(u ? u[0] : .5, u ? u[1] : .5); return this.p.length / 3 - 1; };
  Mesh.prototype.q = function (a, b, c, d) { this.i.push(a, b, c, a, c, d); };
  function nrm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function sg(x, e) { return Math.sign(x) * Math.pow(Math.abs(x), e); }
  /* 얼굴 곡면. 볼이 가장 넓고 위로 갈수록 좁다. 머리카락은 같은 곡면을 조금 부풀린 것이라 어느 쪽에서 봐도 뜨지 않는다 */
  function ss(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function cheek(y) { return 1 + .055 * ss(.5, -.55, y) - .05 * ss(0, 1, y) + .17 * ss(-.55, -1.12, y); }
  function puff(y) { return 1.05 + .075 * ss(-.75, .35, y); }
  function onFace(p) { return [p[0] * cheek(p[1]), p[1], p[2]]; }
  function onHair(p) { var k = puff(p[1]); return [p[0] * cheek(p[1]) * k, p[1] * (p[1] > 0 ? k + .05 : 1.02), p[2] * k]; }
  /* 머리카락 겉면의 한 점: a 는 정면에서 잰 각, y 는 머리 가운데에서 잰 높이 */
  function hairAt(a, y, k) { var ky = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y / (SK[1] * (y > 0 ? 1.17 : 1.02))), PW)), 1 / PW), x = Math.sin(a), z = Math.cos(a), r = Math.pow(Math.pow(Math.abs(x / SK[0]), PW) + Math.pow(Math.abs(z / SK[2]), PW), -1 / PW) * ky * puff(y) * (k || 1); return [x * r * cheek(y), HC + y, z * r]; }
  /* 모서리가 둥근 공. half: 1 앞쪽 반, -1 뒤쪽 반, 0 전체. uv 는 정면에서 비춘 자리 */
  function ball(r, pw, half, nu, nv, c, span, fn) {
    var m = new Mesh(), id = [], a0 = half ? (half > 0 ? -Math.PI / 2 : Math.PI / 2) : -Math.PI, a1 = half ? a0 + Math.PI : Math.PI; c = c || [0, 0, 0]; span = span || [r[0], r[1]];
    for (var j = 0; j <= nv; j++) { id[j] = []; for (var i = 0; i <= nu; i++) { var f = Math.PI * (j / nv - .5), t = a0 + (a1 - a0) * i / nu, d = [Math.cos(f) * Math.sin(t), Math.sin(f), Math.cos(f) * Math.cos(t)], k = Math.pow(Math.pow(Math.abs(d[0]), pw) + Math.pow(Math.abs(d[1]), pw) + Math.pow(Math.abs(d[2]), pw), -1 / pw), p = [d[0] * k * r[0], d[1] * k * r[1], d[2] * k * r[2]], n = nrm([sg(p[0] / r[0], pw - 1) / r[0], sg(p[1] / r[1], pw - 1) / r[1], sg(p[2] / r[2], pw - 1) / r[2]]); if (fn) p = fn(p); id[j][i] = m.v([p[0] + c[0], p[1] + c[1], p[2] + c[2]], n, [p[0] / span[0] / 2 + .5, .5 - p[1] / span[1] / 2]); } }
    for (j = 0; j < nv; j++) for (i = 0; i < nu; i++) m.q(id[j][i], id[j][i + 1], id[j + 1][i + 1], id[j + 1][i]);
    return m;
  }
  /* 돌려 깎은 통. rows: [y, 반지름x, 반지름z]. uv: 정면 투영, box = [x반폭, 아래y, 위y] */
  function lathe(rows, seg, box, cap) {
    var m = new Mesh(), id = [];
    rows.forEach(function (r, j) { id[j] = []; var a = rows[Math.max(0, j - 1)], b = rows[Math.min(rows.length - 1, j + 1)], sl = (b[1] - a[1]) / ((b[0] - a[0]) || 1e-3); for (var i = 0; i <= seg; i++) { var t = (i / seg * 2 - 1) * Math.PI, p = [Math.sin(t) * r[1], r[0], Math.cos(t) * r[2]]; id[j][i] = m.v(p, nrm([Math.sin(t), -sl, Math.cos(t) * r[1] / r[2]]), [p[0] / box[0] / 2 + .5 > 1 ? 1 : p[0] / box[0] / 2 + .5, Math.cos(t) < -.05 ? .5 + .5 * (1 - (r[0] - box[1]) / (box[2] - box[1])) : .5 * (1 - (r[0] - box[1]) / (box[2] - box[1]))]); } });
    for (var j = 0; j < rows.length - 1; j++) for (var i = 0; i < seg; i++) { var up = rows[j + 1][0] > rows[j][0]; up ? m.q(id[j][i], id[j][i + 1], id[j + 1][i + 1], id[j + 1][i]) : m.q(id[j + 1][i], id[j + 1][i + 1], id[j][i + 1], id[j][i]); }
    return m;
  }
  /* 길을 따라 굵기가 바뀌는 가닥. pts: [x,y,z, 폭, 두께] */
  function tube(pts, seg, tw) {
    var m = new Mesh(), id = [], L = pts.length;
    pts.forEach(function (p, j) {
      var a = pts[Math.max(0, j - 1)], b = pts[Math.min(L - 1, j + 1)], d = nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), s = nrm(Math.abs(d[2]) > .9 ? [1, 0, 0] : [d[1] * 1, -d[0], 0]), o = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]]; id[j] = [];
      for (var i = 0; i <= seg; i++) { var t = i / seg * Math.PI * 2 + (tw || 0), c = Math.cos(t), e = Math.sin(t), n = [0, 1, 2].map(function (k) { return s[k] * c / Math.max(.3, p[3]) + o[k] * e / Math.max(.3, p[4]); }); id[j][i] = m.v([0, 1, 2].map(function (k) { return p[k] + s[k] * c * p[3] + o[k] * e * p[4]; }), nrm(n), [i / seg, j / (L - 1)]); }
    });
    for (var j = 0; j < L - 1; j++) for (var i = 0; i < seg; i++) m.q(id[j][i], id[j + 1][i], id[j + 1][i + 1], id[j][i + 1]);
    // 뒤집힌 면이 없도록 바깥을 향하게 맞춘다
    var A = m.i, P = m.p, N = m.n; for (var k = 0; k < A.length; k += 3) { var x = A[k] * 3, y = A[k + 1] * 3, z = A[k + 2] * 3, e1 = [P[y] - P[x], P[y + 1] - P[x + 1], P[y + 2] - P[x + 2]], e2 = [P[z] - P[x], P[z + 1] - P[x + 1], P[z + 2] - P[x + 2]], f = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; if (f[0] * (N[x] + N[y] + N[z]) + f[1] * (N[x + 1] + N[y + 1] + N[z + 1]) + f[2] * (N[x + 2] + N[y + 2] + N[z + 2]) < 0) { var w = A[k + 1]; A[k + 1] = A[k + 2]; A[k + 2] = w; } }
    return m;
  }
  /* 뒤로 드리운 머리. 안쪽도 보인다 */
  function curtain(len, arc, seg) {
    var m = new Mesh(), id = [], R = 9, yT = .15; for (var j = 0; j <= R; j++) { id[j] = []; for (var i = 0; i <= seg; i++) {
      var t = j / R, e = i / seg * 2 - 1, a = Math.PI + e * arc, front = ss(.72, 1, Math.abs(e)), L = len * (1 - .1 * front) - (i % 2 ? .13 : 0) * ss(.6, 1, t), y = yT - (L + yT) * t, q = hairAt(a, Math.max(y, -.32), .985 + .05 * ss(0, .3, t) + .04 * t * t), pinch = 1 - .1 * ss(.35, 1, t) * front;
      id[j][i] = m.v([q[0] * pinch, HC + y, q[2] * (1 - .16 * ss(.3, 1, t))], nrm([Math.sin(a), .05 - t * .3, Math.cos(a)]), [i / seg, tone(HC + y)]);
    } }
    for (j = 0; j < R; j++) for (i = 0; i < seg; i++) m.q(id[j + 1][i], id[j + 1][i + 1], id[j][i + 1], id[j][i]); return m;
  }
  function tone(y) { return Math.max(.01, Math.min(.99, (4.4 - y) / 3.9)); }   // 머리색은 높이로만 정해, 조각이 갈려도 이어져 보인다
  function surfZ(x, y) { x /= cheek(y); var t = 1 - Math.pow(Math.abs(x / SK[0]), PW) - Math.pow(Math.abs(y / SK[1]), PW); return t <= 0 ? 0 : SK[2] * Math.pow(t, 1 / PW); }

  // ── 그림 ──
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function path(c, p, close) { c.beginPath(); p.forEach(function (q, i) { if (!i) c.moveTo(q[0], q[1]); else if (q.length === 4) c.quadraticCurveTo(q[0], q[1], q[2], q[3]); else c.lineTo(q[0], q[1]); }); if (close) c.closePath(); }
  var FS = 512 / (2 * FW);   // 얼굴 그림 한 칸
  function faceTex(ch, face) {
    var HH = 512 * FH / FW | 0, c0 = canvas(512, HH), c = c0.getContext('2d'), skin = ch.p.skin; c.fillStyle = skin; c.fillRect(0, 0, 512, HH);
    function X(x) { return 256 + x * FS; } function Y(y) { return HH / 2 - y * FS; }
    var g = c.createLinearGradient(0, Y(-.1), 0, Y(-1.2)); g.addColorStop(0, mix(skin, '#e9b9a8', .14)); g.addColorStop(.3, mix(skin, '#fffdf6', .5)); g.addColorStop(.75, mix(skin, '#fffdf6', .25)); g.addColorStop(1, mix(skin, '#eeaa98', .35)); c.fillStyle = g; c.fillRect(0, 0, 512, HH);
    var hot = face === 'happy' || face === 'hot', line = ch.p.lash, brow = mix(ch.p.hair, '#1a1420', .5), male = ch.bust === 'm' || ch.gender === 'm', EX = .585, EY = -.56, sc = male ? 1.0 : 1.08;
    [-1, 1].forEach(function (s) { var b = c.createRadialGradient(X(s * .84), Y(-.85), 2, X(s * .84), Y(-.85), .27 * FS), k = hot ? .58 : .34; b.addColorStop(0, 'rgba(250,140,140,' + k + ')'); b.addColorStop(.6, 'rgba(250,140,140,' + k * .7 + ')'); b.addColorStop(1, 'rgba(250,140,140,0)'); c.fillStyle = b; c.fillRect(0, 0, 512, HH); });
    [-1, 1].forEach(function (s) {
      c.save(); c.translate(X(s * EX), Y(EY)); c.scale(s * FS * sc, FS * sc); c.lineJoin = c.lineCap = 'round';   // 바깥이 +x
      var bi = face === 'hot' ? .08 : face === 'sad' ? -.08 : (ch.brow || 0) * .8, by = -.37; c.strokeStyle = brow; c.lineWidth = male ? .034 : .026; path(c, [[-.17, by + bi], [.03, by - .035 + bi * .3, .2, by + .02 - bi * .4]]); c.stroke();
      if (ch.eyepatch && s > 0) { c.restore(); return; }
      c.strokeStyle = c.fillStyle = line;
      if (face === 'happy') { c.lineWidth = .062; path(c, [[-.25, .09], [0, -.17, .26, .07]]); c.stroke(); c.lineWidth = .036; path(c, [[.24, .03], [.34, -.01]]); c.stroke(); }
      else if (face === 'blink' || face === 'flat') { c.lineWidth = .06; path(c, [[-.25, .04], [0, .12, .27, .02]]); c.stroke(); c.lineWidth = .034; path(c, [[.23, .05], [.33, .1]]); c.stroke(); }
      else if (face === 'hot') { c.lineWidth = .062; path(c, [[.22, -.13], [-.17, .01], [.22, .14]]); c.stroke(); }
      else {
        var lid = (ch.sleepy ? .05 : 0) + (face === 'sad' ? .03 : 0) + (male ? .015 : 0), E = ch.eyeL, top = -.135 + lid, out = face === 'sad' ? .05 : 0;
        // 흰자와 눈동자: 윗눈꺼풀에 반듯하게 잘린 둥근 눈
        path(c, [[-.245, top], [.26, top + out], [.275, .12, .17, .19], [0, .225, -.16, .19], [-.25, .12, -.245, top]], 1); c.save(); c.clip(); c.fillStyle = '#ffffff'; c.fillRect(-1, -1, 2, 2);
        var gr = c.createLinearGradient(0, top, 0, .2); gr.addColorStop(0, mix(E, '#14102a', .5)); gr.addColorStop(.4, mix(E, '#14102a', .12)); gr.addColorStop(1, E); c.beginPath(); c.ellipse(-.005, -.02, .185, .228, 0, 0, 7); c.fillStyle = gr; c.fill(); c.save(); c.clip();
        c.fillStyle = mix(E, '#120e24', .6); c.beginPath(); c.ellipse(-.005, -.035, .07, .085, 0, 0, 7); c.fill();
        c.fillStyle = mix(E, '#ffffff', .5); path(c, [[-.25, .1], [-.16, .03, -.1, .09], [-.05, .15, .0, .09], [.06, .03, .11, .09], [.16, .14, .25, .07], [.25, .4], [-.25, .4]], 1); c.fill();
        c.restore(); c.lineWidth = .02; c.strokeStyle = mix(E, '#14102a', .5); c.beginPath(); c.ellipse(-.005, -.02, .185, .228, 0, 0, 7); c.stroke();
        c.fillStyle = 'rgba(50,36,80,.26)'; c.fillRect(-1, top - .02, 2, .075 + out); c.restore();
        c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(-.095 * s - .005, -.045 + lid * .6, .042, .046, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(.1 * s - .005, .1, .022, .022, 0, 0, 7); c.fill();
        // 윗눈꺼풀: 도톰하고 거의 반듯하게, 바깥 끝만 살짝 내려온다
        c.fillStyle = line; path(c, [[-.3, top + .035], [-.2, top - .075, 0, top - .07], [.2, top - .065 + out * .5, .385, top - .015 + out], [.33, top + .035 + out, .3, top + .05 + out], [.315, top + .1 + out, .285, top + .145 + out], [.25, top + .05 + out, .2, top + .025 + out], [0, top + .005, -.2, top + .025], [-.26, top + .03, -.3, top + .035]], 1); c.fill();
        if (!male) { c.strokeStyle = line; c.lineWidth = .028; path(c, [[.25, top - .03 + out], [.35, top - .085 + out]]); c.stroke(); }
        c.strokeStyle = mix(skin, '#b5605c', .6); c.lineWidth = .02; path(c, [[-.16, top - .125], [.03, top - .145, .2, top - .11 + out * .5]]); c.stroke(); c.strokeStyle = mix(skin, '#8a3a40', .55); c.lineWidth = .018; path(c, [[-.1, .222], [.02, .24, .14, .212]]); c.stroke();
        if (face === 'sad') { c.fillStyle = '#8fd4fb'; c.beginPath(); c.ellipse(.07, .3, .055, .08, 0, 0, 7); c.fill(); c.fillStyle = '#e4f6ff'; c.beginPath(); c.ellipse(.055, .275, .018, .028, 0, 0, 7); c.fill(); }
      }
      c.restore();
    });
    // 코 · 입
    c.fillStyle = mix(skin, '#e8757a', .55); c.beginPath(); c.ellipse(X(0), Y(-.79), .03 * FS, .02 * FS, 0, 0, 7); c.fill();
    c.save(); c.translate(X(0), Y(-.93)); c.scale(FS * 1.05, FS * 1.05); c.lineCap = c.lineJoin = 'round'; var lip = mix(skin, '#8e2f3a', .78); c.strokeStyle = lip; c.lineWidth = .03;
    if (face === 'm' || face === 'hot' || face === 'happy') { var mw = face === 'happy' ? .125 : .085, mh = face === 'happy' ? .13 : .11; c.fillStyle = '#9a3442'; path(c, [[-mw, -.03], [-mw * .5, .005, 0, -.022], [mw * .5, .005, mw, -.03], [mw * .8, mh, 0, mh], [-mw * .8, mh, -mw, -.03]], 1); c.fill(); c.stroke(); c.fillStyle = '#f49aa0'; c.beginPath(); c.ellipse(0, mh - .035, mw * .5, .028, 0, 0, 7); c.fill(); }
    else if (face === 'sad') { path(c, [[-.06, .035], [0, -.035, .06, .035]]); c.stroke(); }
    else if (ch.smile || !male) { path(c, [[-.085, -.015], [-.045, .035, 0, .0], [.045, .035, .085, -.015]]); c.stroke(); } else { path(c, [[-.065, -.006], [0, .024, .065, -.01]]); c.stroke(); }
    c.restore();
    if (ch.scar) { c.strokeStyle = mix(skin, '#9a3a3a', .6); c.lineWidth = 5; path(c, [[X(.7), Y(-.84)], [X(.96), Y(-.96)]]); c.stroke(); c.lineWidth = 3; path(c, [[X(.79), Y(-.83)], [X(.86), Y(-.97)]]); c.stroke(); }
    if (ch.beard) { c.fillStyle = mix(ch.p.hair, skin, .35); for (var i = 0; i < 90; i++) { var a = i * 2.4, r = Math.sqrt(i / 90) * .2; c.fillRect(X(Math.cos(a) * r * 1.3), Y(-1.08 + Math.sin(a) * r * .22), 3, 4); } }
    if (ch.eyepatch) { c.fillStyle = ch.eyepatch === 'white' ? '#f1eee8' : '#1b1822'; path(c, [[X(.3), Y(-.34)], [X(.6), Y(-.26), X(.92), Y(-.36)], [X(.95), Y(-.74), X(.62), Y(-.84)], [X(.3), Y(-.74), X(.3), Y(-.34)]], 1); c.fill(); c.strokeStyle = ch.eyepatch === 'white' ? '#b9b2a8' : '#3c3648'; c.lineWidth = 3; c.stroke(); }
    var P2 = canvas(512, 512); P2.getContext('2d').drawImage(c0, 0, 0, 512, 512); return P2;
  }
  /* 앞머리 아래 선. 머리 가운데를 (0,0) 으로 둔 정면 좌표 */
  var EDGE = {
    trident: [[-.84, -.72], [-.76, -.5], [-.68, -.28], [-.6, -.52, -.44, -.6], [-.4, -.4, -.3, -.14], [-.24, -.5, -.06, -.66], [.04, -.56], [.12, -.4], [.16, -.5, .22, -.58], [.3, -.36, .36, -.16], [.44, -.48, .6, -.6], [.64, -.44, .7, -.3], [.78, -.5], [.84, -.72]],
    part55: [[-.84, -.86], [-.8, -.55, -.6, -.3], [-.3, -.05, -.04, .28], [.0, .2], [.05, .28], [.3, -.05, .6, -.3], [.8, -.55, .84, -.86]],
    part28: [[-.84, -.74], [-.7, -.56], [-.66, -.44], [-.5, -.66, -.38, -.7], [-.2, -.5, .0, -.36], [.16, -.14, .3, .26], [.36, .12, .5, -.14], [.76, -.4, .84, -.84]],
    twoblock: [[-.86, -.5], [-.78, -.3], [-.66, -.4], [-.56, -.2], [-.4, -.42], [-.3, -.2], [-.12, -.44], [0, -.22], [.16, -.44], [.28, -.2], [.44, -.4], [.56, -.2], [.68, -.38], [.78, -.28], [.86, -.5]],
    slick: [[-.86, -.5], [-.84, -.1, -.6, .16], [-.3, .36, 0, .32], [.3, .36, .6, .16], [.84, -.1, .86, -.5]]
  };
  Object.keys(EDGE).forEach(function (k) { EDGE[k] = EDGE[k].map(function (q) { return q.map(function (v, i) { return i % 2 ? v * (v > 0 ? 1 : .86) + .1 : v * 1.17; }); }); });
  var HS = 512 / (2 * HW);
  function ramp(h) { var c0 = canvas(8, 256), c = c0.getContext('2d'); c.fillStyle = rampFill(c, h, 0, 256); c.fillRect(0, 0, 8, 256); return c0; }
  function rampFill(c, h, y0, y1) { var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, mix(h, '#ffffff', .08)); g.addColorStop(.3, h); g.addColorStop(.6, mix(h, '#191326', .2)); g.addColorStop(1, mix(h, '#191326', .36)); return g; }
  function curtainTex(h) { var c0 = canvas(512, 256), c = c0.getContext('2d'), i; c.fillStyle = rampFill(c, h, 0, 256); c.fillRect(0, 0, 512, 256); c.fillStyle = mix(h, '#120d1e', .55); c.fillRect(0, 128, 5, 128); c.fillRect(507, 128, 5, 128); c.globalAlpha = .35; for (i = 1; i < 9; i++) { var x = i * 57 + (i % 3) * 9; path(c, [[x - 2, 256], [x, 150 + (i % 4) * 14], [x + 2, 256]], 1); c.fill(); } return c0; }
  function hairTex(ch, back) {
    var c0 = canvas(512, 512), c = c0.getContext('2d'), h = ch.p.hair, loose = !ch.hairTie && ch.hairLen !== 'short', i; function X(x) { return 256 + x * HS; } function Y(y) { return 256 - y * HS; }
    c.fillStyle = rampFill(c, h, Y(4.4 - HC), Y(.5 - HC)); c.fillRect(0, 0, 512, 512); if (back && loose) return c0;
    if (ch.hairBridge && !back) { c.fillStyle = ch.hairBridge; path(c, [[X(-.1), Y(1.35)], [X(-.46), Y(.4), X(-.2), Y(-.5)], [X(-.3), Y(.4), X(-.1), Y(1.35)]], 1); c.fill(); }
    c.lineCap = c.lineJoin = 'round'; var ink = mix(h, '#120d1e', .55), sl = ch.hairStyle === 'slick', two = ch.hairStyle === 'twoblock';
    if (!back) {
      var e = EDGE[ch.hairStyle] || EDGE.trident, side = loose ? -1.02 : sl || two ? -.5 : -.66;
      if (two) { c.fillStyle = mix(h, '#120d1e', .4); c.fillRect(0, Y(-.02), X(-1.0), 400); c.fillRect(X(1.0), Y(-.02), 200, 400); }
      c.strokeStyle = ink;
      if (sl) { c.lineWidth = 3; c.globalAlpha = .5; for (i = -5; i <= 5; i++) { path(c, [[X(i * .18), Y(.42 - Math.abs(i) * .05)], [X(i * .23), Y(.9), X(i * .16), Y(1.34)]]); c.stroke(); } c.globalAlpha = 1; }
      else { c.lineWidth = 5; c.globalAlpha = .8; e.forEach(function (q, k) { if (k % 3 !== 1) return; var x = q.length === 4 ? q[2] : q[0], y = q.length === 4 ? q[3] : q[1]; path(c, [[X(x), Y(y)], [X(x * 1.02), Y(y + .2), X(x * .86), Y(y + .4)]]); c.stroke(); }); c.globalAlpha = 1; }
      // 얼굴 자리를 오려 낸다. 옆은 볼을 살짝 덮는 뾰족한 가닥으로 내려온다
      var L = [[-2, -2], [-2, side], [-1.34, side], [-1.24, side - .17], [-1.16, side + .05], [-1.05, side - .1]], hole = L.concat(e, L.slice().reverse().map(function (q) { return [-q[0], q[1]]; })).map(function (q) { return q.length === 4 ? [X(q[0]), Y(q[1]), X(q[2]), Y(q[3])] : [X(q[0]), Y(q[1])]; });
      path(c, hole, 1); c.lineWidth = 9; c.strokeStyle = ink; c.stroke(); c.globalCompositeOperation = 'destination-out'; c.fill(); c.globalCompositeOperation = 'source-over';
    } else {
      c.strokeStyle = ink; c.lineWidth = 4; c.globalAlpha = .4; for (i = -3; i <= 3; i++) { path(c, [[X(i * .33), Y(-.9)], [X(i * .35), Y(-.5), X(i * .26), Y(-.1)]]); c.stroke(); } c.globalAlpha = 1;
      if (two) { c.fillStyle = mix(h, '#120d1e', .4); c.fillRect(0, Y(-.02), 512, 400); }
      var p = [[-20, 540]], n = 12; for (i = 0; i <= n; i++) { var bx = -1.44 + 2.88 * i / n; p.push([X(bx), Y((i % 2 ? -.94 : -1.08) + Math.pow(Math.abs(bx) / 1.44, 4) * .36)]); } p.push([532, 540]); path(c, p, 1); c.lineWidth = 9; c.strokeStyle = ink; c.stroke(); c.globalCompositeOperation = 'destination-out'; c.fill(); c.globalCompositeOperation = 'source-over';
    }
    if (ch.eyepatch) { c.strokeStyle = ch.eyepatch === 'white' ? '#e2ddd2' : '#15121b'; c.lineWidth = 9; c.globalCompositeOperation = 'source-atop'; path(c, back ? [[X(-1.6), Y(-.3)], [X(1.6), Y(.5)]] : [[X(-1.6), Y(.5)], [X(-.3), Y(.3), X(.4), Y(-.34)]]); c.stroke(); if (!back) { path(c, [[X(.9), Y(-.4)], [X(1.6), Y(-.3)]]); c.stroke(); } c.globalCompositeOperation = 'source-over'; }
    return c0;
  }
  var BOX = [.7, .2, 1.72];
  function clothTex(ch, kind) {   // 위 절반 앞, 아래 절반 뒤
    var c0 = canvas(256, 512), c = c0.getContext('2d'), P = ch.p, k = 256 / 1.4, ky = 256 / (BOX[2] - BOX[1]); function X(x) { return 128 + x * k; } function Y(y) { return (BOX[2] - y) * ky; }
    for (var b = 0; b < 2; b++) {
      c.save(); c.translate(0, b * 256); c.beginPath(); c.rect(0, 0, 256, 256); c.clip(); var g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, mix(P.cloth, '#ffffff', .1)); g.addColorStop(.5, P.cloth); g.addColorStop(1, mix(P.cloth, '#07060c', .5)); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.lineCap = 'round';
      if (kind === 'skirt') { c.lineWidth = 3; for (var i = -6; i <= 6; i++) { c.strokeStyle = i % 2 ? mix(P.cloth, '#ffffff', .07) : mix(P.cloth, '#050409', .35); path(c, [[X(i * .06), Y(1.2)], [X(i * .115), Y(.3)]]); c.stroke(); } c.fillStyle = P.trim; c.fillRect(0, Y(.53), 256, 15); c.fillStyle = mix(P.trim, '#ffffff', .45); c.fillRect(0, Y(.53) - 6, 256, 3); }
      else {
        c.strokeStyle = mix(P.cloth, '#050409', .5); c.lineWidth = 2.5; path(c, [[X(b ? 0 : .06), Y(b ? 1.5 : 1.16)], [X(b ? 0 : .16), Y(.3)]]); c.stroke();
        if (!b) {
          c.fillStyle = '#fbf6ee'; path(c, [[X(-.17), Y(1.72)], [X(.17), Y(1.72)], [X(.02), Y(1.26)]], 1); c.fill(); c.fillStyle = P.skin; path(c, [[X(-.09), Y(1.72)], [X(.09), Y(1.72)], [X(0), Y(1.46)]], 1); c.fill();
          c.lineCap = 'butt'; c.strokeStyle = P.trim; c.lineWidth = 17; path(c, [[X(.24), Y(1.74)], [X(-.02), Y(1.3)], [X(-.12), Y(1.14)]]); c.stroke(); path(c, [[X(-.24), Y(1.74)], [X(.12), Y(1.16)]]); c.stroke(); c.strokeStyle = '#fffaf2'; c.lineWidth = 5; path(c, [[X(-.17), Y(1.74)], [X(.16), Y(1.2)]]); c.stroke();
          c.fillStyle = mix(P.trim, '#ffffff', .12); if (kind !== 'dopo') { path(c, [[X(.1), Y(1.16)], [X(.2), Y(1.12)], [X(.28), Y(.72)], [X(.17), Y(.7)]], 1); c.fill(); path(c, [[X(.1), Y(1.16)], [X(.02), Y(1.1)], [X(.03), Y(.8)], [X(.12), Y(.82)]], 1); c.fillStyle = mix(P.trim, '#000000', .16); c.fill(); path(c, [[X(.1), Y(1.2)], [X(-.1), Y(1.24)], [X(-.1), Y(1.1)]], 1); c.fillStyle = mix(P.trim, '#ffffff', .2); c.fill(); }
        } else { c.strokeStyle = P.trim; c.lineWidth = 14; path(c, [[X(-.2), Y(1.66)], [X(0), Y(1.56), X(.2), Y(1.66)]]); c.stroke(); }
        if (kind === 'dopo') { c.fillStyle = P.trim; c.fillRect(0, Y(1.1), 256, 15); c.fillStyle = mix(P.trim, '#ffffff', .5); c.fillRect(0, Y(1.1) + 3, 256, 2.5); c.fillStyle = P.trim; c.fillRect(0, Y(.4), 256, 10); if (!b) { c.fillStyle = P.trim; path(c, [[X(-.04), Y(1.08)], [X(.04), Y(1.08)], [X(.07), Y(.62)], [X(-.02), Y(.62)]], 1); c.fill(); c.fillStyle = mix(P.trim, '#ffffff', .35); c.fillRect(X(-.06), Y(1.12), .12 * k, 22); } }
      }
      c.restore();
    }
    return c0;
  }
  function flat(a, b) { var c0 = canvas(8, 64), c = c0.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, a); g.addColorStop(1, b || a); c.fillStyle = g; c.fillRect(0, 0, 8, 64); return c0; }

  // ── 셰이더 ──
  var VS = 'attribute vec3 p,n;attribute vec2 u;uniform mat4 M,V;uniform vec3 S;uniform float o;varying vec2 t;varying vec3 N;void main(){vec4 q=V*M*vec4(p,1.);N=mat3(V)*mat3(M)*n;N=normalize(N);t=u;q.xy+=normalize(N.xy+1e-5)*o*length(N.xy);if(o>0.)q.z-=.03;gl_Position=vec4(q.x*S.x,(q.y-S.z)*S.y,-q.z*.1,1.);}';
  var FSH = 'precision highp float;uniform sampler2D T;uniform vec4 C;uniform float o,g,f,a;varying vec2 t;varying vec3 N;void main(){vec4 c=texture2D(T,t,-.8);if(c.a<.5)discard;if(o>0.){gl_FragColor=vec4(C.rgb,1.);return;}vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;float d=dot(n,normalize(vec3(-.35,.75,.6)));float l=mix(.62+.42*smoothstep(-.5,.9,d),1.,f);vec3 k=c.rgb*l;if(!gl_FrontFacing)k*=.55;float s=max(dot(n,normalize(vec3(.0,.5,.87))),0.);k=mix(k,vec3(1.,.985,.96),g*(pow(s,60.)*.45+pow(s,10.)*.15));float r=1.-max(n.z,0.);k=mix(k,vec3(.8,.84,1.),g*pow(r,3.)*smoothstep(.0,1.,-n.x*.7+n.y*.6)*.5);gl_FragColor=vec4(k,1.);}';
  function boot() {
    cv = canvas(16, 16); gl = cv.getContext('webgl', { antialias: false, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: true }); if (!gl) return false; cv.addEventListener('webglcontextlost', function () { gl = null; made = []; });
    pr = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FSH]].forEach(function (k) { var s = gl.createShader(k[0]); gl.shaderSource(s, k[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); }); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr); loc = {}; ['M', 'V', 'S', 'o', 'T', 'C', 'g', 'f', 'a'].forEach(function (k) { loc[k] = gl.getUniformLocation(pr, k); }); ['p', 'n', 'u'].forEach(function (k) { loc['_' + k] = gl.getAttribLocation(pr, k); gl.enableVertexAttribArray(loc['_' + k]); }); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); return true;
  }
  function buf(t, d) { var b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; }
  function tex(c) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k[0], k[1]); }); return t; }

  // ── 조립 ── 조각마다 어느 뼈에 붙는지(b) 적는다: head, body, armL, armR, legL, legR, hair
  function build(ch) {
    var hs = H.HOUSES[ch.house], id = hs ? hs.id : '', hair = ch.hair === '#2b2321' ? '#34303f' : ch.hair, P = ch.p = { hair: hair, skin: mix(ch.skin, '#fff6ea', .35), lash: mix(hair, '#0f0b16', .82), trim: !hs || ch.accent === 'norigae' ? '#77708a' : id === 'baek' ? '#e3e8f0' : hs.color, cloth: ch.uniform || '#2a2936' }, parts = [], fx = {};
    function add(b, m, t, o) { o = o || {}; parts.push({ b: b, n: m.i.length, vp: buf(gl.ARRAY_BUFFER, new Float32Array(m.p)), vn: buf(gl.ARRAY_BUFFER, new Float32Array(m.n)), vu: buf(gl.ARRAY_BUFFER, new Float32Array(m.u)), vi: buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.i)), t: t && t.getContext ? tex(t) : t, g: o.g || 0, f: o.f || 0, two: o.two, no: o.no, line: o.line || '#17131f' }); }
    var hl = mix(hair, '#0f0b18', .78), H1 = { g: 1, line: hl }, skinT = flat(P.skin, mix(P.skin, '#e79a86', .25)), sl = mix(P.skin, '#6a2f2a', .72), HT = ramp(hair), TT = flat(mix(P.trim, '#ffffff', .15), mix(P.trim, '#000000', .2)), tie = ch.hairTie, len = ch.hairLen, dopo = ch.bottom === 'dopo', i;
    // 머리
    fx.face = {}; var C0 = [0, HC, 0], FB = [FW, FH], HB = [HW, HW], loose = !tie && len !== 'short', crop = ch.hairStyle === 'slick' || ch.hairStyle === 'twoblock';
    add('head', ball(SK, PW, 1, 24, 20, C0, FB, onFace), 'face', { f: .85, line: sl }); add('head', ball(SK, PW, -1, 14, 20, C0, FB, onFace), skinT, { line: sl });
    add('head', ball(SK, PW, 1, 26, 24, C0, HB, onHair), hairTex(ch, 0), H1); add('head', ball(SK, PW, -1, 22, 24, C0, HB, onHair), hairTex(ch, 1), H1);
    if (!loose) [-1, 1].forEach(function (s) { var q = hairAt(s * 1.5, -.72); add('head', ball([.15, .2, .13], 2.2, 0, 9, 7, [q[0] - s * .04, HC - .74, .06]), skinT, { f: .4, line: sl }); });
    function strand(b, pts, seg) { var m = tube(pts, seg || 6); for (var i = 0; i < m.u.length; i += 2) m.u[i + 1] = tone(m.p[i / 2 * 3 + 1]); add(b, m, HT, H1); }
    /* 겉면을 따라 내려오는 납작한 가닥. 뿌리는 머리 속에 묻고 끝만 살짝 뻗는다 */
    function tuft(a, y, L, out, w) { var s = Math.sign(Math.sin(a)) || 1, p = [], k = 5; for (var j = 0; j <= k; j++) { var t = j / k, q = hairAt(a, y - L * t * .5, .93 + .05 * t), f = j === k ? .02 : Math.sin(Math.PI * (.3 + t * .7)); p.push([q[0] + s * out * t * t, HC + y - L * t, q[2] - .05 * t, Math.max(.012, w * .5 * f), Math.max(.012, w * 1.15 * f)]); } strand('head', p, 8); }
    var top = HC + SK[1] * 1.17;
    if (!crop) strand('hair', [[.06, top - .1, 0, .05, .045], [-.03, top + .07, .04, .045, .035], [-.2, top + .15, .08, .035, .03], [-.36, top + .1, .09, .008, .008]], 6);
    if (len === 'short' && !tie && !crop) [-1, 1].forEach(function (s) { tuft(s * 1.78, -.2, .62, .2, .17); tuft(s * 2.1, -.4, .66, .17, .18); });
    if (loose) add('hair', curtain(len === 'long' ? 2.1 : 1.42, 2.05, 26), curtainTex(hair), { g: 1, two: 1, line: hl });
    var N = len === 'long' ? 1 : len === 'bob' ? .72 : .5;
    /* 묶은 머리: 묶은 자리는 겉면 위, 뿌리는 머리 속. 밖으로 볼록하다가 아래로 모인다 */
    function tail(a, y, out, L, w, lean) {
      var r = hairAt(a, y, .86), q = hairAt(a, y, 1.03), s = Math.sign(q[0]) || 1, nx = s * .16, p = [[r[0], r[1], r[2], w * .5, w * .5], [q[0] + nx * .2, q[1] + .03, q[2], w * .4, w * .4]], k = 9; lean = lean || 0;
      for (var j = 1; j <= k; j++) { var t = j / k, b = Math.sin(Math.min(1, t * 1.5) * Math.PI / 2), th = w * (.45 + .6 * ss(0, .35, t)) * Math.pow(1 - Math.pow(Math.max(0, (t - .35) / .65), 2.2), .8); p.push([q[0] + s * out * b - s * out * .25 * t * t, q[1] + .03 + .09 * Math.sin(Math.min(1, t * 2.4) * Math.PI) - L * Math.pow(t, 1.35), q[2] + lean * b, Math.max(.012, th), Math.max(.012, th * .8)]); }
      strand('hair', p, 10); bow(q[0] + s * .1, q[1] + w * .32, q[2] + .1, s);
    }
    function bow(x, y, z, s) { var BL = { line: mix(P.trim, '#0f0b18', .7) }; [-1, 1].forEach(function (d) { add('head', tube([[x, y, z, .05, .05], [x + d * .18, y + .1, z + .1, .16, .07], [x + d * .34, y + .13, z + .1, .15, .06], [x + d * .38, y + .13, z + .1, .02, .02]], 6), TT, BL); }); add('head', ball([.11, .11, .12], 2, 0, 8, 7, [x, y + .03, z + .1]), TT, BL); }
    if (tie === 'ponyHi') tail(2.1, .8, .6, 1.0 + N * 1.5, .42);
    if (tie === 'ponyLo') tail(2.3, -.62, .22, .5 + N * 1.0, .26, .25);
    if (tie === 'tailUp') [-1, 1].forEach(function (s) { tail(s * 1.75, .5, .5, .9 + N * 1.5, .38); });
    if (tie === 'tailDown') [-1, 1].forEach(function (s) { tail(s * 1.8, -.56, .12, .45 + N * 1.0, .29, .2); });
    if (tie === 'side' || tie === 'sideMini') tail(1.75, .3, .36, tie === 'side' ? .9 + N * 1.3 : .75, tie === 'side' ? .38 : .28);
    if (tie === 'braid') {
      var q0 = hairAt(1.25, -.6, .98), BL = .45 + N * .95, nb = len === 'long' ? 6 : 4; strand('hair', [[q0[0] - .1, q0[1] + .3, q0[2] - .1, .16, .16], [q0[0] - .1, q0[1], q0[2], .17, .17], [q0[0] - .2, q0[1] - .25, q0[2] + .06, .13, .13]], 7);
      for (i = 0; i < nb; i++) { var bt = i / (nb - 1), cx = q0[0] - .17 - bt * .1, cy = q0[1] - .12 - bt * BL, cz = q0[2] + .05 + bt * .12, rr = .15 - bt * .035; [-1, 1].forEach(function (d) { var y = cy - (d > 0 ? .07 : 0); strand('hair', [[cx + d * .19, y + .13, cz, .03, .03], [cx + d * .13, y + .03, cz + .03, rr, rr], [cx + d * .02, y - .1, cz + .04, rr * .8, rr * .9], [cx - d * .05, y - .17, cz + .02, .03, .03]], 7); }); }
      var ex = q0[0] - .27, by = q0[1] - .12 - BL - .2, ez = q0[2] + .19, BK = { line: mix(P.trim, '#0f0b18', .7) }; add('hair', ball([.13, .08, .12], 2, 0, 7, 4, [ex, by, ez]), TT, BK); add('hair', tube([[ex, by, ez, .05, .05], [ex, by - .18, ez, .13, .07], [ex, by - .36, ez, .1, .05], [ex, by - .37, ez, .01, .01]], 6), TT, BK);
    }
    if (ch.extra === 'horn') add('head', tube([[-.3, 4.0, .3, .17, .17], [-.34, 4.38, .36, .12, .12], [-.28, 4.65, .36, .06, .06], [-.22, 4.8, .34, .01, .01]], 7), flat('#fff0b4', '#d08a2a'), { line: '#5a3510' });
    if (ch.glasses) { var gc = ch.glasses === 'sun' ? '#17141c' : ch.glassColor, GT = flat(gc), sq = ch.glasses === 'square', GX = .585, GY = -.58, zz = surfZ(GX, GY) + .07, wrap = function (x, y) { return Math.min(zz + .03, surfZ(Math.min(1.1, Math.abs(x)), y) + .075); };
      [-1, 1].forEach(function (s) { var p = [], n = 20; for (i = 0; i <= n; i++) { var a = i / n * 6.2832, c = Math.cos(a), e = Math.sin(a), q = sq ? Math.pow(Math.pow(Math.abs(c), 5) + Math.pow(Math.abs(e), 5), -.2) : 1, x = s * GX + c * q * .36, y = GY + e * q * (sq ? .245 : .315); p.push([x, HC + y, wrap(x, y), .024, .024]); } add('head', tube(p, 5), GT, { no: 1, f: .3 });
        if (ch.glasses === 'sun') add('head', ball([.35, .29, .04], 2.4, 0, 12, 8, [s * GX, HC + GY, zz - .02]), flat('#3a3446', '#17141c'), { no: 1 });
        var t0 = s * (GX + .36), E0 = hairAt(s * 1.45, -.5, .9), M0 = hairAt(s * 1.1, -.5, .945); add('head', tube([[t0, HC + GY + .03, wrap(t0, GY), .022, .022], [M0[0], M0[1], M0[2], .022, .022], [E0[0], E0[1], E0[2], .022, .022]], 5), GT, { no: 1 }); });
      var b0 = GX - .36; add('head', tube([[-b0, HC + GY + .02, wrap(b0, GY), .02, .02], [0, HC + GY + .07, surfZ(0, GY) + .09, .02, .02], [b0, HC + GY + .02, wrap(b0, GY), .02, .02]], 5), GT, { no: 1 }); }
    // 몸
    var bw = ch.bust === 'm' ? 1.06 : 1; add('body', lathe([[1.55, .15, .15], [1.78, .14, .14]], 8, [1, 1, 2]), skinT, { line: sl });
    if (dopo) { add('body', lathe([[.34, .6, .48], [.62, .52, .42], [1.05, .39 * bw, .33], [1.4, .36 * bw, .29], [1.58, .27 * bw, .22], [1.68, .13, .13]], 10, BOX), clothTex(ch, 'dopo')); }
    else if (ch.bottom === 'skirt') { add('body', lathe([[.36, .7, .58], [.6, .6, .5], [.9, .47, .4], [1.16, .34, .29]], 10, BOX), clothTex(ch, 'skirt')); add('body', lathe([[.98, .47 * bw, .4], [1.2, .41 * bw, .34], [1.42, .36 * bw, .29], [1.58, .27 * bw, .22], [1.68, .13, .13]], 10, BOX), clothTex(ch, 'top')); }
    else { add('body', lathe([[.72, .38, .33], [1.0, .38, .32]], 10, BOX), flat(mix(P.cloth, '#ffffff', .06), P.cloth)); add('body', lathe([[.84, .49 * bw, .41], [1.14, .42 * bw, .35], [1.42, .36 * bw, .29], [1.58, .27 * bw, .22], [1.68, .13, .13]], 10, BOX), clothTex(ch, 'top')); }
    var CT = flat(mix(P.cloth, '#ffffff', .1), mix(P.cloth, '#07060c', .35)), ST = flat('#3a3648', '#17141f');
    [-1, 1].forEach(function (s) {
      var A = s < 0 ? 'armL' : 'armR', L = s < 0 ? 'legL' : 'legR', x = s * .2;
      add(A, tube([[s * .22, 1.52, 0, .1, .13], [s * .4, 1.34, .02, .15, .17], [s * .6, 1.06, .05, .2, .21], [s * .69, .9, .07, .225, .23]], 7), CT); add(A, tube([[s * .682, .915, .07, .235, .24], [s * .735, .82, .08, .24, .245]], 7), TT, { two: 1, line: mix(P.trim, '#0f0b18', .75) }); add(A, ball([.14, .15, .14], 2.2, 0, 7, 6, [s * .76, .74, .1]), skinT, { f: .3, line: sl });
      if (ch.bottom === 'baji') { add(L, tube([[x, .92, 0, .2, .21], [x * 1.05, .55, .01, .23, .23], [x * 1.05, .33, .01, .19, .19], [x * 1.05, .28, .01, .13, .13]], 7), CT); add(L, tube([[x * 1.05, .33, .01, .165, .165], [x * 1.05, .25, .01, .15, .15]], 7), TT, { line: mix(P.trim, '#0f0b18', .75) }); } else add(L, tube([[x, .7, 0, .13, .13], [x, .2, .01, .14, .14]], 7), flat('#fffdf8', '#d9d4de'), { line: '#5d5768' });
      add(L, ball([.19, .13, .28], 2.6, 0, 9, 6, [x * 1.08, .12, .09]), ST); add(L, tube([[x * 1.08, .12, .3, .05, .03], [x * 1.08, .2, .38, .035, .03], [x * 1.08, .27, .37, .01, .01]], 5), TT, { no: 1 });
    });
    if (ch.house && ch.accent !== 'collar') { var gm = (H.NORIGAE[ch.norigae] || H.NORIGAE.maedeup).gem, hc = id === 'baek' ? '#e3e8f0' : hs.color, yy = dopo ? 1.0 : 1.05; add('body', ball([.085, .08, .05], 2, 0, 7, 5, [-.17, yy, .41]), flat(mix(gm, '#ffffff', .3), gm), { g: .6, line: mix(gm, '#1a1020', .7) }); add('hang', tube([[-.17, yy - .07, .43, .035, .03], [-.17, yy - .14, .45, .06, .045], [-.18, yy - .42, .5, .075, .05]], 6), flat(mix(hc, '#ffffff', .25), hc), { line: mix(hc, '#0f0b18', .7) }); }
    return { parts: parts, fx: fx };
  }
  function use(part, M, o) {
    gl.uniformMatrix4fv(loc.M, false, M); [['p', part.vp, 3], ['n', part.vn, 3], ['u', part.vu, 2]].forEach(function (k) { gl.bindBuffer(gl.ARRAY_BUFFER, k[1]); gl.vertexAttribPointer(loc['_' + k[0]], k[2], gl.FLOAT, false, 0, 0); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, part.vi); gl.drawElements(gl.TRIANGLES, part.n, gl.UNSIGNED_SHORT, 0);
  }
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }

  var dead = 0;
  function keep(ch) {
    var R = ch.poly = build(ch); R.gl = gl; made.push(ch);
    if (made.length > 26) { var o = made.splice(made[0] === H.me ? 1 : 0, 1)[0], q = o.poly; o.poly = null; if (q && q.gl === gl) { q.parts.forEach(function (p) { [p.vp, p.vn, p.vu, p.vi].forEach(function (b) { gl.deleteBuffer(b); }); if (p.t !== 'face') gl.deleteTexture(p.t); }); Object.keys(q.fx.face).forEach(function (k) { gl.deleteTexture(q.fx.face[k]); }); } }
    return R;
  }
  /* 한 장 그리기. o: { w, h(픽셀), yaw, pitch, face, act:'idle|walk|cast|hurt', t(초) } → 캔버스(다음 호출 때 덮어쓴다) */
  H.poly = function (ch, o) {
    if (dead || !gl && !boot()) { dead = 1; return null; } var R = ch.poly && ch.poly.gl === gl ? ch.poly : keep(ch), w = o.w, h = o.h, t = o.t || 0, face = o.face || 'o', yaw = o.yaw || 0, px = o.zoom || h / 5.2;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (!R.fx.face[face]) R.fx.face[face] = tex(faceTex(ch, face));
    var wk = o.act === 'walk', ph = t * 9, sw = wk ? Math.sin(ph) : 0, bob = wk ? Math.abs(Math.cos(ph)) * .09 : Math.sin(t * 2.2) * .018, tilt = wk ? Math.sin(ph) * .035 : Math.sin(t * 1.1) * .012, cast = o.act === 'cast', hurt = o.act === 'hurt';
    var body = mul(T(0, bob * .6, 0), about(0, .9, 0, mul(RZ(tilt * .6), RX(hurt ? -.18 : wk ? .05 : 0)))), head = mul(T(0, bob, 0), about(0, 1.65, 0, mul(mul(RY(o.turn || 0), RZ(-tilt)), RX(hurt ? -.16 : 0)))), B = {
      body: body, head: head, hair: mul(head, about(0, 3.4, 0, mul(RZ(-tilt * 1.4), RX(wk ? -.05 + Math.cos(ph * 2) * .02 : Math.sin(t * 1.6) * .012)))), hang: mul(body, about(-.17, 1.0, .42, RZ(-sw * .25 + Math.sin(t * 2) * .05))),
      armL: mul(body, about(-.24, 1.5, 0, mul(RX(cast ? -1.45 : sw * .75), RZ(cast ? .45 : hurt ? -.6 : Math.sin(t * 2.2) * .02)))), armR: mul(body, about(.24, 1.5, 0, mul(RX(-sw * .75), RZ(hurt ? .6 : -Math.sin(t * 2.2) * .02)))),
      legL: mul(T(0, wk ? Math.max(0, -Math.cos(ph)) * .12 : 0, 0), about(0, .8, 0, RX(-sw * .6))), legR: mul(T(0, wk ? Math.max(0, Math.cos(ph)) * .12 : 0, 0), about(0, .8, 0, RX(sw * .6)))
    };
    gl.uniformMatrix4fv(loc.V, false, mul(RX(o.pitch === undefined ? .1 : o.pitch), RY(yaw))); gl.uniform3f(loc.S, px * 2 / w, px * 2 / h, o.mid === undefined ? h / px / 2 - .32 : o.mid); gl.uniform1i(loc.T, 0);
    for (var pass = 0; pass < 2; pass++) R.parts.forEach(function (p) {
      if (!pass && p.no) return; gl.bindTexture(gl.TEXTURE_2D, p.t === 'face' ? R.fx.face[face] : p.t);
      if (!pass) { var c = rgb(p.line); gl.uniform4f(loc.C, c[0], c[1], c[2], 1); gl.uniform1f(loc.o, (o.line || 1.3) / px); gl.cullFace(gl.FRONT); gl.enable(gl.CULL_FACE); }
      else { gl.uniform1f(loc.o, 0); gl.uniform1f(loc.g, p.g); gl.uniform1f(loc.f, p.f); gl.cullFace(gl.BACK); p.two ? gl.disable(gl.CULL_FACE) : gl.enable(gl.CULL_FACE); }
      use(p, B[p.b]);
    });
    return cv;
  };
  /* 대화창 · 원서의 상반신: 같은 모형을 가까이서 */
  H.polyBust = function (c, ch, face) {
    var im = H.poly(ch, { w: 560, h: 640, zoom: 166, mid: 2.6, yaw: -.22, turn: .1, pitch: .04, face: face, t: .6, line: 2.2 }); if (!im) return false;
    var k = c.canvas; if (k.width !== 560) { k.width = 560; k.height = 640; } k.style.imageRendering = 'auto'; c.imageSmoothingEnabled = false; c.clearRect(0, 0, 560, 640); c.drawImage(H.portraitBack(ch.house), 0, 0, 560, 640); c.drawImage(im, 0, 0); return true;
  };
  /* 맵에 세울 때. view: f b l r, k: 화면 배율. 결과는 캐시한 캔버스(ax, ay 는 발 자리) */
  var YAW = { f: 0, b: Math.PI, l: -.95, r: .95 }, shots = {}, nShot = 0, ids = 0;
  H.polyAt = function (ch, o, k) {
    var U = 9.4 * k, w = Math.ceil(5.4 * U), h = Math.ceil(5.3 * U), act = o.act || 'idle', n = act === 'walk' ? 12 : act === 'idle' ? 10 : 1, T = act === 'walk' ? Math.PI * 2 / 9 : 5.7, i = Math.floor((o.t || 0) / T * n) % n, key = (ch.pid || (ch.pid = ++ids)) + '|' + (o.view || 'f') + '|' + (o.face || 'o') + '|' + act + i + '|' + k, s = shots[key];
    if (s) return s; var im = H.poly(ch, { w: w, h: h, zoom: U, yaw: YAW[o.view || 'f'], pitch: .16, turn: o.view === 'l' ? .42 : o.view === 'r' ? -.42 : 0, face: o.face, act: act, t: i / n * T, line: 1.2 }); if (!im) return null;
    if (++nShot > 420) { shots = {}; nShot = 1; } s = shots[key] = canvas(w, h); s.getContext('2d').drawImage(im, 0, 0); s.ax = w / 2; s.ay = h - .32 * U; return s;
  };
})(window.HD);
