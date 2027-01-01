/* 화면 · 조작 · 이동 · 저장 */
(function (H) {
  'use strict';
  var $ = H.$, cv = $('game'), c = cv.getContext('2d'), VW = 320, VH = 180, K = 1, B = H.battle, KEY = 'seocheon-hakdang-v1';
  var keys = {}, stick = [0, 0], light = document.createElement('canvas'), lc = light.getContext('2d'), time = 0, hot = null;
  H.busy = 0;
  H.maxHp = function () { return 100 + H.S.lv * 8; };
  H.newState = function () { return { v: 1, name: '', look: H.defaultLook(), house: '', step: 0, lv: 1, xp: 0, hp: 108, coin: 20, potion: 2, nori: ['maedeup'], furn: {}, clues: [], night: false, map: 'alley', pos: null, cls: {}, seen: {} }; };
  H.refreshMe = function () { H.me = H.makePerson(Object.assign({}, H.S.look, { house: H.S.house })); H.me.role = H.S.house ? H.HOUSES[H.S.house].dorm + ' 견습' : '입학생'; };
  H.save = function () { var S = H.S, w = H.world; if (!S || !w.map) return; S.map = w.map.id; S.pos = [Math.round(w.p.x), Math.round(w.p.y)]; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  H.load = function () { try { var s = JSON.parse(localStorage.getItem(KEY)); return s && s.v === 1 ? Object.assign(H.newState(), s) : null; } catch (e) { return null; } };
  H.gain = function (n) { var S = H.S; S.xp += n; while (S.xp >= 30 + S.lv * 20) { S.xp -= 30 + S.lv * 20; S.lv++; S.hp = H.maxHp(); H.toast('수련이 깊어졌다 · ' + S.lv + '단'); H.sfx('good'); } };
  H.usePotion = function () { var S = H.S; if (!S.potion || S.hp >= H.maxHp()) return; S.potion--; S.hp = Math.min(H.maxHp(), S.hp + 50); H.toast('기력환을 먹었다. 남은 것 ' + S.potion + '개'); H.sfx('good'); };
  /* 이야기 장면 하나를 돌리는 동안 조작을 멈춘다 */
  H.run = async function (fn) { if (H.busy) return; H.busy++; try { await fn(); } catch (e) { console.error(e); } finally { H.busy--; H.world.refresh(); H.save(); } };

  var w = H.world = { p: { x: 0, y: 0, dir: 'f', t: 0, kx: 0, ky: 0 }, map: null, npcs: [], spots: [], party: [], trail: [], shake: 0, props: [], solids: [] };
  w.refresh = function () { if (!w.map) return; var r = H.story.place(w.map.id); w.npcs = r.npcs; w.spots = r.spots; w.syncParty(r.party || []); };
  w.syncParty = function (names) { var hs = H.S.house, want = names.map(function (n) { return { id: n, ch: H.CAST[n], house: H.CAST[n].house }; }); if (hs) want.unshift({ id: 'pet', pet: 1, house: hs }); w.party = want.map(function (q) { var old = w.party.find(function (o) { return o.id === q.id; }); return old || Object.assign({ x: w.p.x, y: w.p.y, dir: 'f' }, q); }); };
  w.go = function (id, pos, keep) {
    var m = H.getMap(id, id === 'dorm' ? H.S.house : ''); w.map = m; B.clear(); w.onKill = w.onDummy = w.onBossDown = null;
    w.props = m.props.slice(); w.solids = m.solids.slice();
    if (id === 'dorm') Object.keys(H.S.furn).forEach(function (k) { var f = H.FURN[k]; if (!f) return; w.props.push({ img: f.img(), x: f.x, y: f.y, lamp: f.lamp }); if (f.solid) w.solids.push([f.x - f.solid[0] / 2, f.y - f.solid[1], f.solid[0], f.solid[1]]); });
    pos = pos || m.spawn; w.p.x = pos[0]; w.p.y = pos[1]; w.p.kx = w.p.ky = 0; w.trail = []; w.party.forEach(function (q) { q.x = pos[0]; q.y = pos[1]; });
    w.refresh(); H.story.enter(id); H.bgm(H.bgmKey(id, H.S.night));
    $('els').classList.toggle('off', !H.S.house || !!m.indoor); H.save();
  };
  w.goFade = async function (id, pos) { H.busy++; H.sfx('door'); await H.fade(true); w.go(id, pos); await H.fade(false); H.busy--; };

  function blocked(x, y) { var a = w.solids; if (x < 5 || y < 6 || x > w.map.w - 5 || y > w.map.h - 1) return true; for (var i = 0; i < a.length; i++) { var s = a[i]; if (x + 4 > s[0] && x - 4 < s[0] + s[2] && y > s[1] && y - 4 < s[1] + s[3]) return true; } return false; }
  H.blocked = blocked;
  H.move = function (o, dx, dy) { if (!blocked(o.x + dx, o.y)) o.x += dx; if (!blocked(o.x, o.y + dy)) o.y += dy; };

  // ── 조작 ──
  var MAP = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', KeyW: 'u', KeyS: 'd', KeyA: 'l', KeyD: 'r' };
  addEventListener('keydown', function (e) {
    if (!$('panel').hidden) { if (e.code === 'Escape' && H.closePanel) H.closePanel(); return; }
    if (!H.S || !w.map) return;
    if (H.talking()) { if (H.choosing && MAP[e.code]) { H.choosing.move(MAP[e.code] === 'u' || MAP[e.code] === 'l' ? -1 : 1); e.preventDefault(); } else if (/^(Space|Enter|KeyE|KeyJ)$/.test(e.code) && !e.repeat) { H.advance(); e.preventDefault(); } return; }
    if (MAP[e.code]) { keys[MAP[e.code]] = 1; e.preventDefault(); }
    if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; }
    if (/^(Space|Enter|KeyE)$/.test(e.code)) { act(); keys.fire = 1; e.preventDefault(); }
    if (e.code === 'KeyJ') keys.fire = 1;
    if (/^Shift/.test(e.code) || e.code === 'KeyL') dash(); if (e.code === 'KeyK') pow(); if (e.code === 'KeyH') H.usePotion();
    if (e.code === 'Escape' || e.code === 'KeyI') menu(); if (/^Digit[1-5]$/.test(e.code)) setEl(+e.code[5] - 1);
  });
  addEventListener('keyup', function (e) { if (MAP[e.code]) keys[MAP[e.code]] = 0; if (/^(Space|Enter|KeyE|KeyJ)$/.test(e.code)) keys.fire = 0; });
  addEventListener('blur', function () { keys = {}; stick = [0, 0]; });
  function act() { if (H.busy) return; if (hot) { keys.fire = 0; var h = hot; var p = w.p; if (h.npc && !h.fixed) { var dx = p.x - h.x, dy = p.y - h.y; h.view = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'f' : 'b'; } H.run(h.fn); return true; } }
  function dash() { var p = w.p; if (H.busy || p.dashCd > 0) return; p.dash = .17; p.dashCd = .7; B.inv = Math.max(B.inv, .25); B.puff(p.x, p.y - 2, '#d8d0e4', 6, 30); }
  function pow() { if (!H.busy && canCast()) B.power(); }
  function canCast() { return H.S.house && !w.map.indoor; }
  function menu() { if (!H.busy) H.run(H.menuPanel); }
  function setEl(i) { B.el = H.ELS[i]; [].forEach.call($('els').children, function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); }
  H.ELS.forEach(function (e, i) { var b = H.el('button', i ? '' : 'on', e); b.type = 'button'; b.tabIndex = -1; b.style.setProperty('--c', H.EL[e].c); b.prepend(H.el('small', '', i + 1)); b.onclick = function () { setEl(i); b.blur(); }; $('els').append(b); });
  $('menuBtn').onclick = function () { $('menuBtn').blur(); menu(); };
  if (matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window) H.touch = true;
  (function () { var s = $('stick'), k = s.firstElementChild, id = null; function mv(e) { var r = s.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, L = Math.hypot(x, y), m = Math.min(L, 44); if (L < 8) { stick = [0, 0]; } else stick = [x / L, y / L]; k.style.transform = 'translate(' + (L ? x / L * m : 0) + 'px,' + (L ? y / L * m : 0) + 'px)'; } s.onpointerdown = function (e) { id = e.pointerId; s.setPointerCapture(id); mv(e); }; s.onpointermove = function (e) { if (e.pointerId === id) mv(e); }; s.onpointerup = s.onpointercancel = function () { id = null; stick = [0, 0]; k.style.transform = ''; }; })();
  $('bAct').onpointerdown = function (e) { e.preventDefault(); if (!act()) keys.fire = 1; }; $('bAct').onpointerup = $('bAct').onpointercancel = $('bAct').onpointerleave = function () { keys.fire = 0; };
  $('bDash').onpointerdown = dash; $('bPow').onpointerdown = pow;

  function resize() { var d = window.devicePixelRatio || 1, pw = innerWidth * d, ph = innerHeight * d, s = Math.max(1, Math.round(Math.min(pw / 300, ph / 190))); if (pw < ph) s = Math.max(1, Math.round(pw / 230)); VW = Math.ceil(pw / s); VH = Math.ceil(ph / s); K = s; cv.width = VW * K; cv.height = VH * K; light.width = VW; light.height = VH; cv.style.width = VW * s / d + 'px'; cv.style.height = VH * s / d + 'px'; c.imageSmoothingEnabled = false; }
  addEventListener('resize', resize); resize();

  // ── 한 틱 ──
  function update(dt) {
    var p = w.p, dx = 0, dy = 0; p.dashCd = (p.dashCd || 0) - dt; p.hurt = (p.hurt || 0) - dt; p.cast = (p.cast || 0) - dt; w.shake -= dt;
    if (!H.busy) { dx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + stick[0]; dy = (keys.d ? 1 : 0) - (keys.u ? 1 : 0) + stick[1]; }
    var L = Math.hypot(dx, dy); p.moving = L > .1;
    if (p.moving) { dx /= L; dy /= L; if (!(p.cast > 0)) p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'f' : 'b'; p.last = [dx, dy]; p.t += dt; }
    var sp = 82; if (p.dash > 0) { p.dash -= dt; sp = 270; if (!p.moving) { var dv = { f: [0, 1], b: [0, -1], l: [-1, 0], r: [1, 0] }[p.dir]; dx = dv[0]; dy = dv[1]; } }
    var ox = p.x, oy = p.y; H.move(p, (dx * sp + p.kx) * dt, (dy * sp + p.ky) * dt); p.walk = (p.walk || 0) + Math.hypot(p.x - ox, p.y - oy); if (p.moving && Math.hypot(p.x - ox, p.y - oy) < sp * dt * .2) p.moving = false; p.kx *= .85; p.ky *= .85;
    // 따라오는 동무와 새끼 신수
    var tl = w.trail[0]; if (!tl || Math.hypot(tl[0] - p.x, tl[1] - p.y) > 2) { w.trail.unshift([p.x, p.y]); if (w.trail.length > 70) w.trail.pop(); }
    w.party.forEach(function (q, i) { var t = w.trail[Math.min(w.trail.length - 1, 8 + i * 9)]; if (!t) return; var ax = t[0] - q.x, ay = t[1] - q.y, d = Math.hypot(ax, ay); q.moving = d > 1.5; if (q.moving) { var v = Math.min(d, Math.max(70, d * 5) * dt); q.x += ax / d * v; q.y += ay / d * v; q.walk = (q.walk || 0) + v; q.dir = Math.abs(ax) > Math.abs(ay) ? (ax > 0 ? 'r' : 'l') : ay > 0 ? 'f' : 'b'; } });
    hot = null;
    if (!H.busy) {
      var best = 30; w.npcs.concat(w.spots).forEach(function (n) { var d = Math.hypot(n.x - p.x, (n.y - p.y) * 1.1); if (d < (n.r || 30) && d < best) { best = d; hot = n; } });
      if (keys.fire && !hot && canCast()) B.shoot();
      B.update(dt);
      if (!H.busy) for (var i = 0; i < w.map.exits.length; i++) { var e = w.map.exits[i]; if (p.x + 4 > e.x && p.x - 4 < e.x + e.w && p.y > e.y && p.y - 6 < e.y + e.h && (!e.door || dy < -.3)) { var g = H.story.gateCheck(e); if (g) { p.y += e.door ? 3 : e.to === 'yard' ? -8 : 10; keys = {}; stick = [0, 0]; H.run(g); } else w.goFade(e.to, e.at); break; } }
    }
  }
  // ── 그리기 ──
  function drawPerson(ch, x, y, o) {
    var q = H.polyAt && H.polyAt(ch, { view: o.view, face: o.face, act: o.act === 'dash' ? 'walk' : o.act, t: time + (ch.pid || 0) * .7 }, K);
    if (q) {
      var Xp = Math.round(x * K) / K, Yp = Math.round(y * K) / K, wt = H.S && w.map && w.map.wet ? w.map.wet(x, y) : 0;
      if (wt) { c.save(); c.globalAlpha *= wt * .7; c.translate(Xp, Yp + 1); c.scale(1, -.8); c.drawImage(q, -q.ax / K, -q.ay / K, q.width / K, q.height / K); c.restore(); }
      c.fillStyle = 'rgba(20,12,40,.28)'; c.beginPath(); c.ellipse(Xp, Yp - 1, 10, 3.6, 0, 0, 7); c.fill(); c.drawImage(q, Xp - q.ax / K, Yp - q.ay / K + 1, q.width / K, q.height / K); return;
    }
    var im = H.person(ch, o), X = Math.round(x), Y = Math.round(y), L = Math.round(x - im.ax), wet = H.S && w.map && w.map.wet ? w.map.wet(x, y) : 0, r;
    if (wet) { c.globalAlpha = wet; for (r = 0; r < 34; r++) c.drawImage(im, 0, im.ay - 1 - r, im.width, 1, L + (r > 4 ? Math.round(Math.sin(time * 2.2 + r * .55) * (r / 20)) : 0), Y + 1 + r, im.width, 1); c.globalAlpha = 1; }   // 젖은 바닥에 비친 모습
    c.fillStyle = 'rgba(20,12,40,.3)'; c.fillRect(X - 9, Y - 2, 18, 3); c.fillRect(X - 7, Y - 3, 14, 5); c.drawImage(im, L, Y - im.ay + 1);
  }
  function pose(o, k) { return o.moving ? { act: 'walk', i: (o.walk / 4 | 0) % 6 } : { act: 'idle', i: ((time + k * .37) / .45 | 0) % 4 }; }
  /* 밤에는 가장 가까운 등불(또는 날아가는 술법)이 비추는 쪽이 밝아진다 */
  function litAt(x, y) {
    if (!w.map || !(H.S.night && !w.map.indoor || w.map.night)) return null; var b = null, bk = .12;
    w.props.forEach(function (q) { if (!q.lamp) return; var d = Math.hypot(q.x - x, q.y - y), k = 1 - d / (q.lamp * 1.25); if (k > bk) { bk = k; b = [q.x - x, q.y - 18 - (y - 20), '#ffc878']; } });
    B.shots.forEach(function (s) { var d = Math.hypot(s.x - x, s.y - (y - 14)), k = 1.1 - d / 60; if (d > 6 && k > bk) { bk = k; b = [s.x - x, s.y - (y - 18), H.EL[s.el].c]; } });
    return b && H.litFrom(b[0], b[1], bk, b[2]);
  }
  /* 말하는 사람은 대사의 표정을 짓고, 글자가 나오는 동안 입을 움직인다 */
  function mood(ch, k) { var q = H.spk; if (!q || q.ch !== ch || !ch || !H.talking()) return blink(k); return q.face !== 'o' ? q.face : q.typing && (time * 7 | 0) % 2 ? 'm' : blink(k); }
  function blink(k) { return ((time * .9 + k * .77) % 3.6) < .13 ? 'blink' : 'o'; }
  H.bubble = function (g, x, y, t) { g.font = '12px Galmuri11'; var W2 = Math.ceil(g.measureText(t).width) + 12; x = Math.round(x); y = Math.round(y); g.fillStyle = '#17111d'; g.fillRect(x - W2 / 2 - 1, y - 18, W2 + 2, 18); g.fillStyle = '#f5ecd7'; g.fillRect(x - W2 / 2, y - 17, W2, 16); g.fillRect(x - 2, y - 1, 4, 2); H.art.han(g, t, x, y - 8, '#241c28', 12); };
  var petals = []; for (var i = 0; i < 26; i++) petals.push([Math.random(), Math.random(), Math.random() * 6]);
  var cloudI;
  function drawClouds(cx, cy) {   // 마당 위로 흘러가는 구름 그림자
    cloudI = cloudI || H.art.cv(170, 70, function (r) { [[60, 36, 48, 22], [104, 30, 42, 20], [84, 48, 60, 16]].forEach(function (b) { H.art.blob(r, b[0], b[1], b[2], b[3], '#16204a'); }); });
    c.globalAlpha = .1; for (var i = 0; i < 5; i++) { var x = (time * 9 + i * 260) % 1300 - 200, y = i * 173 % 640; if (x < cx + VW && x + 170 > cx && y < cy + VH && y + 70 > cy) c.drawImage(cloudI, Math.round(x), y); } c.globalAlpha = 1;
  }
  function draw() {
    var m = w.map, p = w.p, S = H.S, bo = B.boss, fx = bo ? p.x + Math.max(-VW * .3, Math.min(VW * .3, (bo.x - p.x) / 2)) : p.x, fy = bo ? p.y + Math.max(-VH * .35, Math.min(VH * .35, (bo.y - 74 - p.y) / 2)) : p.y, cx = Math.round(fx - VW / 2), cy = Math.round(fy - 12 - VH / 2);
    cx = m.w <= VW ? Math.round((m.w - VW) / 2) : Math.max(0, Math.min(m.w - VW, cx)); cy = m.h <= VH ? Math.round((m.h - VH) / 2) : Math.max(0, Math.min(m.h - VH, cy));
    if (w.shake > 0) { cx += Math.round(Math.sin(time * 90) * 2); }
    w.cam = [cx, cy]; c.setTransform(K, 0, 0, K, 0, 0); c.fillStyle = m.indoor ? '#17111d' : '#0b0d1c'; c.fillRect(0, 0, VW, VH); c.setTransform(K, 0, 0, K, -cx * K, -cy * K);
    c.drawImage(m.bg, 0, 0); if (m.anim) m.anim(c, time); B.drawLow(c);
    var L = []; w.props.forEach(function (q) { if (!q.flat && q.x + 260 > cx && q.y + 10 > cy && q.x - 530 < cx + VW && q.y - 160 < cy + VH) L.push([q.y, function () { var over = !m.indoor && q.y > p.y + 4 && q.y - q.img.height < p.y - 6 && Math.abs(q.x - q.img.ax + q.img.width / 2 - p.x) < q.img.width / 2 && q.img.height > 40; if (over) c.globalAlpha = .55; c.drawImage(q.frames ? q.frames[(time * 4 + q.x | 0) % q.frames.length] : q.img, q.x - q.img.ax, q.y - q.img.ay); c.globalAlpha = 1; }]); });
    w.npcs.forEach(function (n, k) { L.push([n.y, function () { if (n.img) { if (n.beast) { var bi = H.beast(n.beast, blink(k + 2) === 'blink' ? 1 : 0, litAt(n.x, n.y)); c.fillStyle = 'rgba(20,12,40,.3)'; c.fillRect(n.x - 17, n.y - 2, 34, 4); c.drawImage(bi, n.x - bi.ax, n.y - bi.ay + 1); return; } c.drawImage(n.img, Math.round(n.x) - n.img.ax, Math.round(n.y) - n.img.ay); return; } drawPerson(n.ch, n.x, n.y, Object.assign({ view: n.view || 'f', face: n.face || mood(n.ch, k + 1), lit: litAt(n.x, n.y) }, pose(n, k + 1))); }]); });
    B.foes.forEach(function (f) { L.push([f.y, function () { B.drawFoe(c, f); }]); });
    w.party.forEach(function (q, k) { L.push([q.y - .5, function () { if (q.pet) { var im = H.beast(q.house, q.moving || q.house === 'cheong' || q.house === 'ju' ? (time * 7 | 0) % (q.house === 'cheong' ? 4 : 2) : (time * 1.5 | 0) % 2, litAt(q.x, q.y), q.dir === 'r'), hop = q.moving ? Math.abs(Math.sin(time * 12)) * 3 : Math.sin(time * 2.4) > .9 ? 1 : 0, fly = q.house === 'cheong' || q.house === 'ju' ? 4 + Math.sin(time * 3) * 1.5 : 0; c.fillStyle = 'rgba(20,10,30,.25)'; c.fillRect(Math.round(q.x) - 7, Math.round(q.y) - 2, 14, 3); c.drawImage(im, Math.round(q.x) - im.ax, Math.round(q.y - hop - fly) - im.ay + 1); } else drawPerson(q.ch, q.x, q.y, Object.assign({ view: q.dir, face: mood(q.ch, k + 5), lit: litAt(q.x, q.y) }, pose(q, k + 5))); }]); });
    L.push([p.y, function () { if (B.inv > 0 && p.hurt <= 0 && !(p.dash > 0) && (time * 16 | 0) % 2 && !H.busy) return; if (B.hide > 0) c.globalAlpha = .4; drawPerson(H.me, p.x, p.y, Object.assign({ view: p.dir, face: p.hurt > 0 ? 'hot' : p.cast > 0 ? 'm' : mood(H.me, 0), lit: litAt(p.x, p.y) }, p.hurt > 0 ? { act: 'hurt' } : p.dash > 0 ? { act: 'dash' } : p.cast > 0 ? { act: 'cast', i: p.cast > .17 ? 0 : 1, glow: H.EL[B.el].c } : pose(p, 0))); c.globalAlpha = 1; if (B.shield > 0) { c.strokeStyle = (time * 8 | 0) % 2 ? '#ffffff' : '#cfe0f0'; c.lineWidth = 2; c.beginPath(); c.ellipse(Math.round(p.x), Math.round(p.y) - 18, 20, 25, 0, 0, 7); c.stroke(); } }]);
    L.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (q) { q[1](); }); B.drawShots(c);
    if (m.over) m.over(c, time, cx, cy, VW, VH);
    if (m.outdoor && !S.night) drawClouds(cx, cy);
    // 계절마다 다른 꽃잎 · 눈 · 낙엽 · 반딧불
    var sea = m.seasonAt ? m.seasonAt(p.x, p.y) : 'forest';
    if (m.outdoor) petals.forEach(function (q) { var t = time * .02 + q[0], x = cx + ((t + Math.sin(time + q[2]) * .02) % 1) * VW, y = cy + ((time * .05 + q[1]) % 1) * VH; if (S.night) { if (Math.sin(time * 2 + q[2] * 3) > 0) { c.fillStyle = '#d9ff8a'; c.fillRect(x | 0, y | 0, 1, 1); } } else if (sea === 'winter') { c.fillStyle = '#ffffff'; c.fillRect(x | 0, y | 0, q[2] > 3 ? 2 : 1, q[2] > 3 ? 2 : 1); } else if (sea === 'autumn') { c.fillStyle = ['#cf4a2e', '#f5cf4f', '#ea7440'][q[2] | 0] || '#e0ad30'; c.fillRect(x | 0, y | 0, 3, Math.sin(time * 4 + q[2]) > 0 ? 2 : 1); } else if (sea === 'spring') { c.fillStyle = q[2] > 3 ? '#ffd9e6' : '#f3aecb'; c.fillRect(x | 0, y | 0, 2, Math.sin(time * 3 + q[2]) > 0 ? 2 : 1); } else if (q[2] > 3) { c.fillStyle = 'rgba(255,250,200,.7)'; c.fillRect(x | 0, cy + VH - (y - cy) | 0, 1, 1); } });
    // 밤
    if (S.night && !m.indoor || m.night) {
      lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, VW, VH); lc.fillStyle = m.id === 'under' ? 'rgba(14,8,40,.62)' : 'rgba(12,16,62,.6)'; lc.fillRect(0, 0, VW, VH); lc.globalCompositeOperation = 'destination-out';
      var pts = w.props.filter(function (q) { return q.lamp; }).map(function (q) { return [q.x, q.y - 18, q.lamp]; }).concat(m.lights || [], [[p.x, p.y - 16, 78]], B.shots.map(function (s) { return [s.x, s.y, 26]; }));
      pts.forEach(function (q) { var x = q[0] - cx, y = q[1] - cy, r = q[2] + Math.sin(time * 5 + q[0]) * 1.5; if (x < -r || y < -r || x > VW + r || y > VH + r) return; var g = lc.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,.92)'); g.addColorStop(.45, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); lc.fillStyle = g; lc.fillRect(x - r, y - r, r * 2, r * 2); });
      c.drawImage(light, cx, cy); w.props.forEach(function (q) { if (q.lamp) { var R = q.lamp * .8, gg = c.createRadialGradient(q.x, q.y - 18, 0, q.x, q.y - 18, R); gg.addColorStop(0, 'rgba(255,196,110,.3)'); gg.addColorStop(1, 'rgba(255,196,110,0)'); c.fillStyle = gg; c.fillRect(q.x - R, q.y - 18 - R, R * 2, R * 2); } });
    }
    (m.labels || []).forEach(function (l) { H.art.han(c, l[2], l[0], l[1], '#6a5230', 12); });
    B.foes.forEach(function (f) { B.drawFoeTop(c, f); });
    w.npcs.concat(w.spots).forEach(function (n) { if (n.mark) { var y = Math.round(n.y - (n.h || 38) + Math.sin(time * 5) * 2), x = Math.round(n.x); c.fillStyle = '#17111d'; c.fillRect(x - 3, y - 10, 7, 13); c.fillStyle = '#ffd23f'; c.fillRect(x - 2, y - 9, 5, 7); c.fillRect(x - 1, y, 3, 2); } });
    if (hot && !H.busy) H.bubble(c, hot.x, hot.y - (hot.mark ? (hot.h || 38) + 12 : (hot.h || 37)), hot.label || (hot.name + '에게 말 걸기'));
    B.drawText(c);
    // 목적지 화살표
    var g = H.story.goal(), tg = target(g); if (tg && !H.busy) { var ddx = tg[0] - p.x, ddy = tg[1] - p.y, dd = Math.hypot(ddx, ddy); if (dd > 74) { var a = Math.atan2(ddy, ddx), ax = Math.round(p.x + Math.cos(a) * 36), ay = Math.round(p.y - 17 + Math.sin(a) * 36); c.save(); c.translate(ax, ay); c.rotate(a); c.fillStyle = '#17111d'; c.beginPath(); c.moveTo(8, 0); c.lineTo(-5, -7); c.lineTo(-5, 7); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(5, 0); c.lineTo(-3, -4); c.lineTo(-3, 4); c.fill(); c.restore(); } }
  }
  function target(g) { if (!g.map) return null; if (g.map === w.map.id) return g.x ? [g.x, g.y] : null; var ex = w.map.exits.find(function (e) { return e.to === g.map && (!e.house || e.house === H.S.house); }) || (w.map.id !== 'yard' && w.map.exits[0]); return ex ? [ex.x + ex.w / 2, ex.y + ex.h / 2] : null; }
  function hud() {
    var S = H.S, g = H.story.goal(); $('hud').hidden = H.talking() && innerWidth < 700; $('touch').hidden = !H.touch || !!H.busy;
    $('hp').style.width = S.hp / H.maxHp() * 100 + '%'; $('ki').style.width = B.ki + '%'; set('place', w.map.name + ' · ' + (S.night || w.map.night ? '밤' : '낮')); set('goaltxt', g.text); set('hname', S.name + ' · ' + S.lv + '단 · ' + S.coin + '닢');
    if (S.house && $('crest').hidden) { var hs = H.HOUSES[S.house]; $('crest').src = 'assets/emblems/' + hs.img + '.webp'; $('crest').hidden = false; document.documentElement.style.setProperty('--hc', hs.color); document.documentElement.style.setProperty('--hd', hs.dark); }
    $('bosswrap').hidden = !B.boss; if (B.boss) set('bossname', '우물의 목소리 · ' + B.boss.el); if (B.boss) $('bosshp').style.width = B.boss.hp / B.boss.max * 100 + '%';
    set('bAct', hot ? '말 걸기' : '술법'); if (hot && hot.verb) set('bAct', hot.verb);
  }
  function set(id, t) { var e = $(id); if (e.textContent !== t) e.textContent = t; }

  // ── 첫 화면: 낮과 밤이 번갈아 드는 학당 ──
  var tprops, tch;
  function drawTitle() {
    c.setTransform(K, 0, 0, K, 0, 0); var k = (Math.sin(time * .16 - .6) + 1) / 2, mix = H.mix, hz = Math.round(VH * .78);
    var T = [mix('#6db4e8', '#0a1030', k), mix('#ffd9b0', '#3a2f78', k)]; for (var y = 0; y < hz; y += 6) { c.fillStyle = mix(T[0], T[1], y / hz); c.fillRect(0, y, VW, 6); }
    if (k > .4) { var q = H.art.rng(3); c.fillStyle = 'rgba(255,255,255,' + (k - .4) * 1.4 + ')'; for (var i = 0; i < 70; i++) c.fillRect(q() * VW | 0, q() * hz * .8 | 0, 1, 1); }
    var r = function (x, y, a, b, col) { c.fillStyle = col; c.fillRect(x, y, a, b); }; H.art.blob(r, VW * .8 | 0, VH * (.2 + k * .5) | 0, 13, 13, '#fff2c0'); H.art.blob(r, VW * .2 | 0, VH * (.72 - k * .5) | 0, 11, 11, '#f4f0ff'); H.art.blob(r, (VW * .2 | 0) + 5, (VH * (.72 - k * .5) | 0) - 3, 9, 9, mix(T[0], T[1], .3));
    [[.52, 26, '#8fb0c8', '#1f2a5e', 47], [.6, 20, '#6b93a4', '#192250', 31], [.67, 14, '#4d7d78', '#121a3e', 23]].forEach(function (g, j) { c.fillStyle = mix(g[2], g[3], k); for (var x = 0; x < VW; x++) { var h = Math.sin(x / g[4] + j * 2) * g[1] * .6 + Math.sin(x / (g[4] * .37) + j) * g[1] * .3; c.fillRect(x, VH * g[0] - h | 0, 1, VH); } });
    tprops = tprops || [H.art.hanok({ w: 170, body: 44, roof: 40, acc: '#e0b354', sign: '西天學堂' }), H.art.hanok({ w: 100, body: 36, acc: '#2f9be6', tile: ['#17384f', '#23566f', '#337891', '#6fb3c4'] }), H.art.hanok({ w: 100, body: 36, acc: '#ea4a32', tile: ['#4a1d24', '#743036', '#97464a', '#cf8074'] }), H.art.tree('blossom', 0), H.art.tree('maple', 1), H.art.tree('snowpine', 1), H.art.tree('myrtle', 2), H.art.stoneLamp(), H.art.cv(90, 26, function (r) { [[26, 17, 22, 7], [48, 12, 20, 10], [66, 17, 20, 7]].forEach(function (b) { H.art.blob(r, b[0], b[1], b[2], b[3], '#ffffff'); }); })];
    c.globalAlpha = .55 - k * .4; for (i = 0; i < 4; i++) c.drawImage(tprops[8], Math.round((time * (3 + i) + i * 150) % (VW + 100)) - 90, Math.round(VH * (.1 + i * .11))); c.globalAlpha = 1;
    var x, gy = hz + 14 | 0, mx = VW / 2 | 0; c.fillStyle = mix('#5e9a55', '#1b2f3c', k); c.fillRect(0, gy - 4, VW, VH);
    for (i = 0; i < 260; i++) { c.fillStyle = mix(i % 2 ? '#82bb6b' : '#47804a', i % 2 ? '#2b4a50' : '#142533', k); c.fillRect(H.art.hash(i, 1, 1) * VW | 0, gy - 3 + H.art.hash(i, 2, 1) * (VH - gy) | 0, 3, 1); }
    c.fillStyle = mix('#a89d86', '#34344f', k); c.fillRect(mx - 27, gy, 54, VH); c.fillRect(0, gy + 11, VW, 14); for (y = gy; y < VH; y += 7) for (x = mx - 26 - y % 2 * 5; x < mx + 24; x += 13) { c.fillStyle = mix(H.art.hash(x - mx, y - gy, 1) > .5 ? '#cfc5b0' : '#d9d0bd', '#4a4a68', k); c.fillRect(Math.max(mx - 26, x), y, 12, 6); } for (x = -(mx % 15); x < VW; x += 15) { c.fillStyle = mix('#cfc5b0', '#4a4a68', k); c.fillRect(x, gy + 12, 14, 12); }
    function put(im, x, y) { c.drawImage(im, x - im.ax | 0, y - im.ay | 0); } put(tprops[1], mx - 156, gy + 3); put(tprops[2], mx + 156, gy + 3); put(tprops[0], mx, gy + 5); put(tprops[3], mx + 112, gy + 14); put(tprops[5], mx - 112, gy + 14); put(tprops[4], mx - 224, gy + 16); put(tprops[6], mx + 224, gy + 16); put(tprops[7], mx - 36, gy + 16); put(tprops[7], mx + 36, gy + 16);
    if (k > .3) { c.fillStyle = 'rgba(12,14,56,' + (k - .3) * .6 + ')'; c.fillRect(0, gy - 90, VW, VH); c.fillStyle = 'rgba(255,196,110,' + (k - .3) * .4 + ')'; [[mx - 36, gy + 2], [mx + 36, gy + 2]].forEach(function (l) { c.beginPath(); c.arc(l[0], l[1], 16, 0, 7); c.fill(); }); }
    tch = tch || ['윤새솔', '강하루', '차단비', '문이안'].map(function (n) { return H.CAST[n]; }); tch.forEach(function (ch, i) { drawPerson(ch, mx + [-100, -66, 66, 100][i], gy + 20 + (i % 3 ? 5 : 0), { face: ((time + i) % 4) < .4 ? 'happy' : blink(i) }); });
  }
  var last = 0;
  function loop(ts) { var dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; time += dt; if (H.S && w.map) { update(dt); draw(); hud(); } else drawTitle(); requestAnimationFrame(loop); }
  H._tick = function (dt) { time += dt; update(dt); };   // 자동 시험용

  function begin() { $('title').hidden = true; $('hud').hidden = false; H.refreshMe(); }
  $('tNew').onclick = async function () { if (H.load() && !H.auto) { var yes = await H.panel(function (s, close) { s.append(H.el('h2', '', '새로 입학할까요?'), H.el('p', '', '이어하던 기록이 지워집니다.')); var f = H.el('div', 'row foot'); f.append(H.btn('그만두기', function () { close(false); }), H.btn('새로 입학하기', function () { close(true); }, 1)); s.append(f); }); if (!yes) return; } H.sfx('ok'); H.S = H.newState(); H.bgm('title'); await H.lookPanel(H.S, true); begin(); H.S.hp = H.maxHp(); w.go('alley'); H.run(H.story.intro); };
  $('tCont').onclick = function () { H.S = H.load(); H.sfx('ok'); begin(); var m = H.S.map, pos = H.S.pos; if (m === 'under') { m = 'hill'; pos = [360, 206]; } if (H.S.hp <= 0) H.S.hp = H.maxHp(); w.go(m, pos); };
  $('tCont').hidden = !H.load();
  addEventListener('contextmenu', function (e) { e.preventDefault(); });
  var ready = document.fonts ? Promise.race([Promise.all(['12px Galmuri11', 'bold 12px Galmuri11'].map(function (f) { return document.fonts.load(f, '서천西天'); })), new Promise(function (r) { setTimeout(r, 2500); })]) : Promise.resolve();
  ready.catch(function () { }).then(function () { requestAnimationFrame(loop); });
})(window.HD);
