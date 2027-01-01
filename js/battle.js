/* 전투: 오행 술법 · 권능 · 4급 부정 · 3급 우물의 목소리 */
(function (H) {
  'use strict';
  var B = H.battle = { foes: [], shots: [], fx: [], txt: [], coins: [], pools: [], el: '木', ki: 100, cool: 0, pow: 0, shield: 0, hide: 0, sneak: false, inv: 0, petCd: 2, boss: null };
  var W = function () { return H.world; };
  B.clear = function () { B.foes = []; B.shots = []; B.fx = []; B.txt = []; B.coins = []; B.pools = []; B.boss = null; B.shield = B.hide = 0; B.sneak = false; };
  B.active = function () { return B.foes.length > 0; };
  B.spawn = function (el, x, y, o) { var f = Object.assign({ el: el, x: x, y: y, hx: x, hy: y, hp: 34, max: 34, r: 9, t: Math.random() * 6, kb: [0, 0], root: 0, flash: 0, sp: 27 }, o || {}); B.foes.push(f); return f; };
  B.dmg = function () { return 10 + H.S.lv * 1.5; };
  function text(x, y, t, c, big) { B.txt.push({ x: x, y: y, t: t, c: c, life: .9, big: big }); }
  B.puff = function (x, y, c, n, sp) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, v = (sp || 50) * (.4 + Math.random()); B.fx.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: c, life: .3 + Math.random() * .4, s: 1 + Math.random() * 3 | 0 }); } };
  function near(x, y, r) { var b = null, d = r; B.foes.forEach(function (f) { if (f.dead || f.calm) return; var k = Math.hypot(f.x - x, f.y - 8 - y); if (k < d) { d = k; b = f; } }); return b; }
  var DV = { f: [0, 1], b: [0, -1], l: [-1, 0], r: [1, 0] };
  B.shoot = function () {
    var p = W().p; if (B.cool > 0) return;
    if (B.ki < 8) { B.cool = .3; text(p.x, p.y - 42, '기 부족', '#c9c4d0'); return; }
    B.ki -= 8; B.cool = .27; H.sfx('shoot');
    var t = near(p.x, p.y - 8, 170), d = DV[p.dir];
    if (t) { var dx = t.x - p.x, dy = t.y - p.y, L = Math.hypot(dx, dy) || 1; d = [dx / L, dy / L]; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'f' : 'b'; }
    p.cast = .34; B.shots.push({ x: p.x + d[0] * 18, y: p.y - 11 + d[1] * 8, vx: d[0] * 190, vy: d[1] * 190, el: B.el, dmg: B.dmg() * (B.sneak ? 2 : 1), life: 1.1, mine: 1, big: B.sneak });
    if (B.sneak) { B.sneak = false; B.hide = 0; }
  };
  B.hitFoe = function (f, dmg, el) {
    var k = el ? (H.EL[el].beat === f.el ? 2 : H.EL[f.el].beat === el ? .5 : 1) : 1;
    dmg = Math.round(dmg * k); f.flash = .12; f.aggro = 1;
    text(f.x, f.y - (f.boss ? 46 : 26), (k === 2 ? '상극! ' : '') + dmg, k === 2 ? '#ffe08a' : k < 1 ? '#a9a2b8' : '#ffffff', k === 2); H.sfx(k === 2 ? 'crit' : 'hit');
    B.puff(f.x, f.y - 9, el ? H.EL[el].c : '#fff', k === 2 ? 12 : 5);
    if (f.dummy) { if (k === 2 && !f.broken) { f.broken = true; f.dead = true; B.puff(f.x, f.y - 12, '#e8cc8c', 22, 80); W().onDummy && W().onDummy(f); } return; }
    f.hp -= dmg;
    if (f.hp <= 0) {
      if (f.boss) { f.hp = 0; if (!f.calm) { f.calm = true; B.shots = []; B.pools = []; W().onBossDown && W().onBossDown(f); } return; }
      f.dead = true; B.puff(f.x, f.y - 9, '#3d3454', 20, 70); B.puff(f.x, f.y - 9, H.EL[f.el].c, 10, 60);
      if (!f.summoned) { B.coins.push({ x: f.x, y: f.y, v: 3 + (Math.random() * 4 | 0), t: 0 }); H.gain(8); } W().onKill && W().onKill(f);
    }
  };
  B.hurt = function (d, x, y) {
    var p = W().p; if (B.inv > 0 || H.busy) return; if (B.shield > 0) { B.inv = .4; text(p.x, p.y - 42, '결계', '#ffffff'); return; }
    H.S.hp -= d; B.inv = .9; p.hurt = .35; H.sfx('hurt'); W().shake = .25; text(p.x, p.y - 42, '-' + d, '#ff8a7a');
    var L = Math.hypot(p.x - x, p.y - y) || 1; p.kx = (p.x - x) / L * 130; p.ky = (p.y - y) / L * 130;
    if (H.S.hp <= 0) { H.S.hp = 0; H.story.faint(); }
  };
  B.power = function () {
    var S = H.S, p = W().p; if (!S.house) return; if (B.pow > 0) { text(p.x, p.y - 42, '아직 ' + Math.ceil(B.pow) + '초', '#c9c4d0'); return; }
    B.pow = 10; H.sfx('power'); var hs = H.HOUSES[S.house]; text(p.x, p.y - 50, hs.power, hs.light, 1); B.fx.push({ ring: 1, x: p.x, y: p.y - 6, r: 4, c: hs.color, life: .5 });
    if (S.house === 'cheong') { S.hp = Math.min(H.maxHp(), S.hp + 30); B.foes.forEach(function (f) { if (Math.hypot(f.x - p.x, f.y - p.y) < 110) f.root = f.boss ? 1.2 : 3; }); B.puff(p.x, p.y - 8, '#8ff0ae', 26, 90); }
    if (S.house === 'ju') { B.foes.slice().forEach(function (f) { if (!f.dead && !f.calm && Math.hypot(f.x - p.x, f.y - p.y) < 90) B.hitFoe(f, f.dummy ? 1 : B.dmg() * 2.6, ''); }); B.puff(p.x, p.y - 8, '#ff8a4a', 50, 150); B.puff(p.x, p.y - 8, '#ffe08a', 24, 110); W().shake = .2; }
    if (S.house === 'baek') { B.shield = 4; B.foes.forEach(function (f) { var d = Math.hypot(f.x - p.x, f.y - p.y) || 1; if (d < 90 && !f.boss && !f.dummy) f.kb = [(f.x - p.x) / d * 220, (f.y - p.y) / d * 220]; }); }
    if (S.house === 'hyeon') { B.hide = 5; B.sneak = true; B.puff(p.x, p.y - 8, '#a79fff', 30, 70); }
  };
  function bossAI(f, dt, p) {
    f.at = (f.at === undefined ? 1.6 : f.at) - dt; f.et = (f.et || 0) + dt;
    if (f.et > 9) { f.et = 0; f.el = H.ELS[(H.ELS.indexOf(f.el) + 1 + (Math.random() * 3 | 0)) % 5]; B.puff(f.x, f.y - 24, H.EL[f.el].c, 30, 90); }
    if (f.root > 0) return;
    var dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1; if (d > 70) { f.x += dx / d * 18 * dt; f.y += dy / d * 18 * dt; }
    f.x = Math.max(60, Math.min(W().map.w - 60, f.x)); f.y = Math.max(110, Math.min(W().map.h - 40, f.y));
    if (f.at > 0) return;
    var rage = f.hp < f.max * .5, k = f.n = ((f.n || 0) + 1) % 4;
    f.at = rage ? 1.7 : 2.3;
    if (k === 1) { f.say = '출석을 부르겠습니다.'; f.st = 1.8; var n = rage ? 16 : 12, o = Math.random(); for (var i = 0; i < n; i++) { var a = (i + o) / n * 6.283; ink(f, Math.cos(a), Math.sin(a), 62); } }
    else if (k === 2) { f.say = '하나, 둘, 셋…'; f.st = 1.8; [-.28, 0, .28].forEach(function (o) { var a = Math.atan2(dy, dx) + o; ink(f, Math.cos(a), Math.sin(a), 100); }); }
    else if (k === 3) { f.say = '열두 번째는… 없습니다.'; f.st = 1.8; for (i = 0; i < (rage ? 4 : 3); i++) B.pools.push({ x: p.x + (i ? (Math.random() - .5) * 110 : 0), y: p.y + (i ? (Math.random() - .5) * 80 : 0), t: 1 + i * .18, r: 21 }); }
    else { f.say = '…네?'; f.st = 1.8; if (B.foes.length < 4) for (i = 0; i < 2; i++) B.spawn(H.ELS[Math.random() * 5 | 0], f.x + (i ? 40 : -40), f.y + 14, { hp: 18, max: 18, summoned: 1, aggro: 1 }); }
  }
  function ink(f, x, y, v) { B.shots.push({ x: f.x, y: f.y - 20, vx: x * v, vy: y * v, life: 4, foe: 1, el: f.el }); }

  B.update = function (dt) {
    var p = W().p, S = H.S;
    B.cool -= dt; B.pow = Math.max(0, B.pow - dt); B.shield -= dt; B.hide -= dt; B.inv -= dt; if (B.hide <= 0) B.sneak = false; B.ki = Math.min(100, B.ki + 24 * dt);
    B.foes.forEach(function (f) {
      f.t += dt; f.flash -= dt; f.root -= dt; f.st = (f.st || 0) - dt; if (f.dummy || f.calm) return;
      if (f.boss) return bossAI(f, dt, p);
      f.x += f.kb[0] * dt; f.y += f.kb[1] * dt; f.kb[0] *= .9; f.kb[1] *= .9; if (f.root > 0) return;
      var dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1, see = B.hide <= 0 && (d < 120 || f.aggro);
      if (see && d < 260) { f.aggro = 1; var v = f.sp * (1 + .5 * Math.sin(f.t * 3)); H.move(f, dx / d * v * dt, dy / d * v * dt); }
      else { f.aggro = 0; H.move(f, Math.cos(f.t * .7) * 10 * dt + (f.hx - f.x) * .3 * dt, Math.sin(f.t * .9) * 8 * dt + (f.hy - f.y) * .3 * dt); }
    });
    B.foes.forEach(function (f) { if (!f.dead && !f.dummy && !f.calm && Math.abs(f.x - p.x) < f.r + 4 && Math.abs(f.y - p.y) < f.r) B.hurt(f.boss ? 14 : 9, f.x, f.y); });
    B.shots.forEach(function (s) {
      s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.mine) { for (var i = 0; i < B.foes.length; i++) { var f = B.foes[i]; if (!f.dead && !f.calm && Math.abs(f.x - s.x) < f.r + 5 && s.y < f.y + 4 && s.y > f.y - (f.boss ? 56 : 26)) { s.life = 0; if (!f.dummy && !f.boss) f.kb = [s.vx * .35, s.vy * .35]; B.hitFoe(f, s.dmg, s.el); break; } } }
      else if (Math.abs(p.x - s.x) < 7 && Math.abs(p.y - 8 - s.y) < 9) { s.life = 0; B.hurt(10, s.x, s.y); }
    });
    B.pools.forEach(function (q) { q.t -= dt; if (q.t <= 0) { q.dead = 1; B.puff(q.x, q.y, '#8a6ae0', 18, 80); if (Math.hypot(p.x - q.x, (p.y - q.y) * 1.5) < q.r) B.hurt(16, q.x, q.y); } });
    B.coins.forEach(function (c) { c.t += dt; var d = Math.hypot(p.x - c.x, p.y - c.y); if (c.t > .4 && d < 60) { c.x += (p.x - c.x) * 6 * dt; c.y += (p.y - c.y) * 6 * dt; } if (c.t > .4 && d < 10) { c.dead = 1; S.coin += c.v; H.sfx('coin'); text(p.x, p.y - 42, '+' + c.v + '닢', '#ffe08a'); } });
    // 새끼 신수와 동무들도 거든다
    if (B.foes.some(function (f) { return !f.dummy && !f.calm; }) && !H.busy) W().party.forEach(function (m, i) {
      m.cd = (m.cd === undefined ? 1 + i * .5 : m.cd) - dt; if (m.cd > 0) return; var f = near(m.x, m.y - 6, 130); if (!f || f.dummy) return; m.cd = m.pet ? 2.4 : 1.9;
      var L = Math.hypot(f.x - m.x, f.y - m.y) || 1; B.shots.push({ x: m.x, y: m.y - 7, vx: (f.x - m.x) / L * 150, vy: (f.y - m.y) / L * 150, el: H.HOUSES[m.house].el, dmg: m.pet ? 4 : 6, life: 1, mine: 1, tiny: 1 });
    });
    B.fx.forEach(function (e) { e.life -= dt; if (e.ring) e.r += 190 * dt; else { e.x += e.vx * dt; e.y += e.vy * dt; e.vx *= .94; e.vy *= .94; } });
    B.txt.forEach(function (t) { t.life -= dt; t.y -= 18 * dt; });
    function keep(o) { return !o.dead && (o.life === undefined || o.life > 0); }
    B.foes = B.foes.filter(keep); B.shots = B.shots.filter(keep); B.fx = B.fx.filter(keep); B.txt = B.txt.filter(keep); B.coins = B.coins.filter(keep); B.pools = B.pools.filter(keep);
  };

  var gw = {}, bossImg, bossFlash;
  B.drawFoe = function (c, f) {
    var x = Math.round(f.x), y = Math.round(f.y);
    c.fillStyle = 'rgba(10,6,20,.35)'; c.fillRect(x - (f.boss ? 18 : 8), y - 2, f.boss ? 36 : 16, 3);
    if (f.dummy) { var im = gw['d' + f.el] || (gw['d' + f.el] = H.art.dummy(f.el)); c.drawImage(im, x - im.ax + (f.flash > 0 ? 1 : 0), y - im.ay); }
    else if (f.boss) {
      bossImg = bossImg || H.shadowOf(H.person(H.CAST['서가온'], {}), '#120d1e'); bossFlash = bossFlash || H.shadowOf(bossImg, '#efe8ff'); B.rim = B.rim || H.shadowOf(bossImg, '#a48cf0'); var fl = Math.round(Math.sin(f.t * 2) * 3) - 4;
      // 검은 물에서 상반신만 솟아 있다
      var w = bossImg.width * 2, top = y - 92 + fl, n = Math.min(46, 46 - (fl >> 1)), i;
      [[24, 9, '#0b0815'], [19, 6, H.EL[f.el].c], [18, 5, '#120d1e']].forEach(function (e, k) { c.fillStyle = e[2]; var g = k === 1 ? Math.round(Math.sin(f.t * 3) * 2) : 0; for (var r = -e[1]; r <= e[1]; r++) { var q = Math.round((e[0] + g) * Math.sqrt(1 - r * r / ((e[1] + .4) * (e[1] + .4)))); c.fillRect(x - q, y + r, q * 2, 1); } });
      for (i = 0; i < 11; i++) { c.fillStyle = i % 3 ? '#120d1e' : H.EL[f.el].c; var h = 10 + Math.sin(f.t * 5 + i * 2) * 7; c.fillRect(x - 27 + i * 5, Math.round(y - h), 4, Math.round(h)); }
      [[-1, 0], [1, 0], [0, -1]].forEach(function (o) { c.drawImage(B.rim, 0, 0, 56, n, x - w / 2 + o[0], top + o[1], w, n * 2); }); c.drawImage(f.flash > 0 ? bossFlash : bossImg, 0, 0, 56, n, x - w / 2, top, w, n * 2);
      c.fillStyle = H.EL[f.el].c; c.fillRect(x - 12, top + 74, 6, 6); c.fillRect(x + 6, top + 74, 6, 6); c.fillStyle = '#fff'; c.fillRect(x - 11, top + 75, 2, 3); c.fillRect(x + 7, top + 75, 2, 3);
      for (i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#1c1530' : '#120d1e'; c.fillRect(x - 20 + i * 5 - (i > 4 ? 1 : 0), y - 2 - Math.round(Math.abs(Math.sin(f.t * 2.4 + i)) * 3), 5, 5); }
    } else { var fr = (f.t * 4 | 0) % 2, k = f.el + fr, g = gw[k] || (gw[k] = H.art.gwi(H.EL[f.el].c, fr)); if (f.flash > 0) g = gw[k + 'w'] || (gw[k + 'w'] = H.shadowOf(g, '#fff')); c.drawImage(g, x - 12, y - 22); if (f.root > 0) { c.fillStyle = '#4f9a5c'; for (var r = 0; r < 5; r++) c.fillRect(x - 9 + r * 4, y - 6 - (r % 2) * 3, 2, 8); } }
  };
  B.drawFoeTop = function (c, f) {
    if (f.boss) { if (f.st > 0) H.bubble(c, Math.round(f.x), Math.round(f.y) + 24, f.say); return; }
    var x = Math.round(f.x), y = Math.round(f.y) - (f.dummy ? 40 : 30);
    c.fillStyle = '#17111d'; c.fillRect(x - 7, y - 7, 14, 14); H.art.han(c, f.el, x, y + 1, H.EL[f.el].c, 12);
    if (!f.dummy && !f.boss && f.hp < f.max) { c.fillStyle = '#17111d'; c.fillRect(x - 10, y + 8, 20, 3); c.fillStyle = '#e4574c'; c.fillRect(x - 9, y + 9, 18 * f.hp / f.max, 1); }
  };
  B.drawLow = function (c) { B.pools.forEach(function (q) { var k = 1 - q.t; c.fillStyle = 'rgba(138,106,224,.28)'; c.beginPath(); c.ellipse(q.x, q.y, q.r, q.r * .66, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(20,10,40,.7)'; c.beginPath(); c.ellipse(q.x, q.y, Math.max(0, q.r * k), Math.max(0, q.r * .66 * k), 0, 0, 7); c.fill(); }); B.coins.forEach(function (o) { var x = o.x | 0, y = (o.y - 3 - Math.abs(Math.sin(o.t * 5)) * 3) | 0; c.fillStyle = '#5a3a1a'; c.fillRect(x - 3, y - 3, 7, 7); c.fillStyle = '#e0b354'; c.fillRect(x - 2, y - 3, 5, 7); c.fillRect(x - 3, y - 2, 7, 5); c.fillStyle = '#5a3a1a'; c.fillRect(x - 1, y - 1, 3, 3); }); };
  B.drawShots = function (c) {
    B.shots.forEach(function (s) { var x = Math.round(s.x), y = Math.round(s.y), col = H.EL[s.el].c, k = s.tiny ? 2 : s.big ? 6 : 4;
      if (s.foe) { c.fillStyle = col; c.fillRect(x - 4, y - 4, 8, 8); c.fillStyle = '#120d1e'; c.fillRect(x - 3, y - 3, 6, 6); c.fillStyle = '#fff'; c.fillRect(x - 1, y - 1, 2, 2); return; }
      c.fillStyle = col + '66'; c.fillRect(x - s.vx * .04 - k, y - s.vy * .04 - k / 2, k * 2, k); c.fillStyle = col; c.fillRect(x - k, y - k / 2, k * 2, k); c.fillRect(x - k / 2, y - k, k, k * 2); c.fillStyle = '#fff'; c.fillRect(x - k / 2, y - k / 2, k, k); });
    B.fx.forEach(function (e) { if (e.ring) { c.strokeStyle = e.c; c.globalAlpha = Math.max(0, e.life * 2); c.lineWidth = 3; c.beginPath(); c.ellipse(e.x, e.y, e.r, e.r * .7, 0, 0, 7); c.stroke(); c.globalAlpha = 1; } else { c.fillStyle = e.c; c.fillRect(e.x | 0, e.y | 0, e.s, e.s); } });
  };
  B.drawText = function (c) { B.txt.forEach(function (t) { c.globalAlpha = Math.min(1, t.life * 3); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (o) { H.art.han(c, t.t, Math.round(t.x) + o[0], Math.round(t.y) + o[1], '#17111d', 12, t.big); }); H.art.han(c, t.t, Math.round(t.x), Math.round(t.y), t.c, 12, t.big); c.globalAlpha = 1; }); };
})(window.HD);
