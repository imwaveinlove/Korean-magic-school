/* 대화창 · 알림 · 꾸미기 · 가게 · 수첩 */
(function (H) {
  'use strict';
  var $ = H.$ = function (i) { return document.getElementById(i); };
  H.el = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  H.wait = function (ms) { return new Promise(function (r) { setTimeout(r, H.fast ? 1 : ms); }); };
  /* 받침에 맞는 조사: josa('가온','이','가') → 가온이 */
  H.josa = function (w, a, b) { var k = w.charCodeAt(w.length - 1), has = k >= 0xac00 && k <= 0xd7a3 ? (k - 0xac00) % 28 > 0 : false; return w + (has ? a : b); };
  function fill(t) { var n = (H.S && H.S.name) || '너'; return t.replace(/\{n:(.*?)\/(.*?)\}/g, function (_, a, b) { return H.josa(n, a, b); }).replace(/\{n\}/g, n).replace(/\{h\}/g, H.S && H.S.house ? H.HOUSES[H.S.house].name : '').replace(/\{dorm\}/g, H.S && H.S.house ? H.HOUSES[H.S.house].dorm : ''); }

  H.toast = function (t) { var d = H.el('div', '', fill(t)); $('toast').append(d); setTimeout(function () { d.remove(); }, 2800); };
  H.fade = function (on) { $('fade').classList.toggle('on', on); return H.wait(380); };

  // ── 대화 ──
  var advance = null, sel = 0;
  function portrait(who, face) {
    var c = $('face').getContext('2d'), ch = who === '{n}' ? H.me : who === '???' ? H.CAST['강하루'] : H.CAST[who]; c.clearRect(0, 0, 140, 160); c.imageSmoothingEnabled = false;
    if (ch) { H.polyBust(c, ch, face) || c.drawImage(H.portrait(ch, face), 0, 0); return; }
    if (c.canvas.width !== 140) { c.canvas.width = 140; c.canvas.height = 160; } c.canvas.style.imageRendering = ''; c.imageSmoothingEnabled = false;
    c.drawImage(H.portraitBack(who === '해치' ? 'baek' : 'hyeon'), 0, 0);
    if (who === '해치') { c.drawImage(H.beast('haechi', 0), 10, 11, 35, 40, 0, 4, 140, 160); return; }
    var b = H.portrait(H.CAST['서가온'], 'o', { bare: 1 }); c.drawImage(H.shadowOf(b, '#a48cf0'), 1, -1); c.drawImage(H.shadowOf(b, '#a48cf0'), -1, 0); c.drawImage(H.shadowOf(b, '#100b1c'), 0, 0);
    c.fillStyle = '#ffffff'; [[46, 65, 9], [69, 65, 12]].forEach(function (e) { c.fillRect(e[0], e[1], e[2], 3); c.fillRect(e[0] + 2, e[1] - 1, e[2] - 4, 5); });
  }
  function header(who, face) {
    var box = $('talk'), nar = !who; box.hidden = false; box.classList.toggle('nar', nar); $('choices').innerHTML = ''; $('next').hidden = true; $('line').textContent = '';
    H.spk = { ch: who === '{n}' ? H.me : H.CAST[who], face: face || 'o', typing: false };   // 맵의 도트도 같은 표정을 짓는다
    if (nar) return;
    var ch = who === '{n}' ? H.me : H.CAST[who], hs = ch && H.HOUSES[ch.house];
    box.style.setProperty('--fc', hs ? (hs.id === 'baek' ? '#c3ccd6' : hs.light) : '#b9b2c4'); box.style.setProperty('--fd', hs ? hs.dark : '#5d5768');
    $('who').textContent = fill(who); $('role').textContent = (ch && ch.role) || H.ROLE[who] || ''; portrait(who, face);
  }
  H.say = function (who, text, face) {
    text = fill(text);
    return new Promise(function (done) {
      var box = $('talk'), line = $('line'), i = 0, t;
      header(who, face); H.spk.typing = true;
      function end() { clearInterval(t); H.spk.typing = false; i = text.length; line.textContent = text; $('next').hidden = false; }
      t = setInterval(function () { i++; line.textContent = text.slice(0, i); if (i % 3 === 1 && who) H.sfx('talk'); if (i >= text.length) end(); }, 26);
      advance = function () { if (i < text.length) return end(); advance = null; box.hidden = true; done(); };
      if (H.auto) { end(); setTimeout(advance, 0); }
    });
  };
  H.ask = function (who, text, opts, face) {
    text = fill(text);
    return new Promise(function (done) {
      header(who, face); advance = null; $('line').textContent = text; sel = 0;
      var box = $('talk'), wrap = $('choices');
      opts.forEach(function (o, i) { var b = H.el('button', i ? '' : 'sel', fill(o)); b.type = 'button'; b.onclick = function (e) { e.stopPropagation(); H.sfx('ok'); wrap.innerHTML = ''; box.hidden = true; H.choosing = null; done(i); }; wrap.append(b); });
      H.choosing = { move: function (d) { sel = (sel + d + opts.length) % opts.length; [].forEach.call(wrap.children, function (b, i) { b.classList.toggle('sel', i === sel); }); }, pick: function () { wrap.children[sel] && wrap.children[sel].click(); } };
      if (H.auto) { var a = H.auto(text, opts); setTimeout(function () { wrap.children[a] && wrap.children[a].click(); }, 0); }
    });
  };
  H.advance = function () { if (H.choosing) H.choosing.pick(); else if (advance) advance(); };
  H.talking = function () { return !$('talk').hidden; };
  $('talk').addEventListener('click', function () { if (advance) advance(); });

  // ── 큰 창 ──
  H.panel = function (build, closable) {
    return new Promise(function (done) {
      var p = $('panel'), s = H.el('div', 'sheet'); p.innerHTML = ''; p.append(s); p.hidden = false;
      function close(v) { p.hidden = true; p.innerHTML = ''; H.closePanel = null; done(v); }
      H.closePanel = closable === false ? null : close; build(s, close);
      var f = s.querySelector('input,button'); if (f && !('ontouchstart' in window)) f.focus({ preventScroll: true });
    });
  };
  H.btn = function (t, fn, main) { var b = H.el('button', 'btn' + (main ? ' main' : ''), t); b.type = 'button'; b.onclick = function () { H.sfx('ok'); fn(b); }; return b; };

  // ── 꾸미기 (입학 원서 · 기숙사 거울) ──
  var OPT = {
    gender: ['성별', [['f', '여자'], ['m', '남자'], ['n', '밝히지 않음']]],
    hairStyle: ['앞머리', [['trident', '삼지창'], ['part55', '5:5'], ['part28', '2:8'], ['twoblock', '투블럭'], ['slick', '깐머리']]],
    hairLen: ['길이', [['short', '짧게'], ['bob', '단발'], ['long', '길게']]],
    hairTie: ['묶음', [['', '안 묶음'], ['braid', '댕기'], ['ponyHi', '높게'], ['ponyLo', '낮게'], ['tailUp', '양갈래'], ['tailDown', '낮은 양갈래'], ['side', '한쪽'], ['sideMini', '짧게']]],
    glasses: ['안경', [['', '없음'], ['round', '동그란'], ['square', '네모'], ['sun', '선글라스']]],
    eyepatch: ['안대', [['', '없음'], ['white', '흰색'], ['black', '검은색']]],
    bottom: ['하의', [['skirt', '치마'], ['baji', '바지']]],
    accent: ['진영 표시', [['both', '깃과 노리개'], ['collar', '깃만'], ['norigae', '노리개만']]]
  };
  var SKIN = ['#ffe3c8', '#ffd3b0', '#e8b48c', '#c48a62', '#8d5a3e'];
  H.defaultLook = function () { return { gender: 'f', skin: SKIN[0], hair: '#2b2321', eyeL: '#6b4428', hairStyle: 'trident', hairLen: 'long', hairTie: 'braid', hairBridge: '', glasses: '', glassColor: '#d4a44a', eyepatch: '', bottom: 'skirt', accent: 'both', norigae: 'maedeup' }; };
  H.lookPanel = function (S, first) {
    var L = Object.assign({}, S.look), views = ['f', 'l', 'b', 'r'], vi = 0, tick;
    return H.panel(function (s, close) {
      s.append(H.el('h2', '', first ? '입학 원서' : '거울 앞'));
      var g = H.el('div', 'look'), pv = H.el('div', 'pv'), cv = H.el('canvas'), op = H.el('div'); cv.width = 56; cv.height = 58; cv.className = 'spr'; var bu = H.el('canvas', 'port'), sub = H.el('div', 'sub'); bu.width = 140; bu.height = 160; sub.append(cv); pv.append(bu, sub); g.append(pv, op); s.append(g);
      sub.append(H.btn('아무렇게나', function () { var r = function (a) { return a[Math.random() * a.length | 0]; }; ['hairStyle', 'hairLen', 'hairTie', 'bottom'].forEach(function (k) { L[k] = r(OPT[k][1])[0]; }); L.hair = r(Object.keys(H.LOOK_COLORS.hair)); L.eyeL = r(Object.keys(H.LOOK_COLORS.eye)); L.glasses = r(['', '', '', 'round', 'square']); draw(); }));
      var name;
      if (first) { var r = H.el('label', 'opt'); r.append(H.el('span', '', '이름')); var d = H.el('div'); name = H.el('input'); name.maxLength = 6; name.value = S.name || '이해온'; name.setAttribute('aria-label', '이름'); d.append(name); r.append(d); op.append(r); }
      var sets = [];
      function row(k, label, items, sw) { var r = H.el('div', 'opt'), d = H.el('div'); r.append(H.el('span', '', label), d); items.forEach(function (it) { var b = H.el('button', sw ? 'sw' : '', sw ? '' : it[1]); b.type = 'button'; if (sw) { b.style.setProperty('--c', it[0] || '#fffaf0'); b.title = it[1]; b.setAttribute('aria-label', label + ' ' + it[1]); } b.onclick = function () { L[k] = it[0]; H.sfx('ok'); draw(); }; sets.push([b, k, it[0]]); d.append(b); }); op.append(r); }
      function pal(o) { return Object.keys(o).map(function (k) { return [k, o[k]]; }); }
      if (first) row('gender', OPT.gender[0], OPT.gender[1]);
      row('bottom', OPT.bottom[0], OPT.bottom[1]);
      if (S.house) { row('accent', OPT.accent[0], OPT.accent[1]); row('norigae', '노리개', S.nori.map(function (k) { return [k, H.NORIGAE[k].name.replace(' 노리개', '')]; })); }
      row('hairStyle', OPT.hairStyle[0], OPT.hairStyle[1]); row('hairLen', OPT.hairLen[0], OPT.hairLen[1]); row('hairTie', OPT.hairTie[0], OPT.hairTie[1]);
      row('hair', '머리색', pal(H.LOOK_COLORS.hair), 1); row('hairBridge', '브릿지', [['', '없음'], ['#ffffff', '흰색'], ['#ffd23f', '노랑'], ['#ff7aa2', '분홍'], ['#5fb8ff', '파랑'], ['#b48cff', '보라']], 1);
      row('eyeL', '눈', pal(H.LOOK_COLORS.eye), 1); row('skin', '피부', SKIN.map(function (k, i) { return [k, i + 1 + '번']; }), 1);
      row('glasses', OPT.glasses[0], OPT.glasses[1]); row('glassColor', '안경테', pal(H.LOOK_COLORS.glass), 1); row('eyepatch', OPT.eyepatch[0], OPT.eyepatch[1]);
      var ch;
      function draw() { ch = H.makePerson(Object.assign({}, L, { house: S.house })); sets.forEach(function (x) { x[0].classList.toggle('on', L[x[1]] === x[2]); }); var bc = bu.getContext('2d'); H.polyBust(bc, ch, 'o') || bc.drawImage(H.portrait(ch, 'o'), 0, 0); paint(); }
      function paint() { var c = cv.getContext('2d'), im = H.polyAt(ch, { view: views[(vi / 12 | 0) % 4], act: 'walk', t: vi * .06 }, 4); if (im) { if (cv.width !== 224) { cv.width = 224; cv.height = 232; } c.clearRect(0, 0, 224, 232); c.drawImage(im, 112 - im.ax, 214 - im.ay); return; } im = H.person(ch, { view: views[(vi / 12 | 0) % 4], act: 'walk', i: vi % 6 }); c.clearRect(0, 0, 56, 58); c.drawImage(im, 0, 1); }
      draw(); tick = setInterval(function () { vi++; paint(); }, 110);
      if (first) s.append(H.el('p', 'sm', '치마와 바지는 누구나 고를 수 있고, 입학한 뒤에도 기숙사 거울에서 바꿀 수 있습니다.'));
      var f = H.el('div', 'row foot'); if (!first) f.append(H.btn('그만두기', function () { clearInterval(tick); close(false); }));
      f.append(H.btn(first ? '원서 내기' : '이대로 입기', function () { clearInterval(tick); if (first) S.name = (name.value.trim() || '이해온'); S.look = L; H.refreshMe(); close(true); }, 1)); s.append(f);
      if (H.auto) setTimeout(function () { f.lastChild.click(); }, 0);
    }, false);
  };

  // ── 도깨비 만물상 ──
  H.shopPanel = function () {
    return H.panel(function render(s, close) {
      s.innerHTML = ''; s.append(H.el('h2', '', '두억의 만물상'), H.el('p', 'sm', '가진 엽전 ' + H.S.coin + '닢'));
      var g = H.el('div', 'grid2'); g.style.marginTop = '12px'; s.append(g);
      function item(name, desc, price, img, has, buy) { var d = H.el('div', 'item'); if (img) { var c = H.el('canvas'); c.width = c.height = 64; var k = Math.min(64 / img.width, 64 / img.height), x = c.getContext('2d'); x.imageSmoothingEnabled = false; k = k >= 1 ? Math.floor(k) : k; x.drawImage(img, (64 - img.width * k) / 2, (64 - img.height * k) / 2, img.width * k, img.height * k); d.append(c); } var t = H.el('div'); t.append(H.el('b', '', name), H.el('p', '', desc)); d.append(t); var b = H.btn(has ? '있음' : price + '닢', function () { H.S.coin -= price; buy(); H.sfx('coin'); H.save(); render(s, close); }); b.disabled = has || H.S.coin < price; d.append(b); g.append(d); }
      item('기력환', '체력을 50 되찾는다. 지금 ' + H.S.potion + '개', 12, null, false, function () { H.S.potion++; });
      Object.keys(H.NORIGAE).forEach(function (k) { if (k === 'maedeup') return; var crop = H.norigaeIcon(k, H.S.house); item(H.NORIGAE[k].name, '거울 앞에서 바꿔 단다', 25, crop, H.S.nori.indexOf(k) >= 0, function () { H.S.nori.push(k); }); });
      Object.keys(H.FURN).forEach(function (k) { var f = H.FURN[k]; item(f.name, '기숙사 방에 놓인다', f.price, f.img(), !!H.S.furn[k], function () { H.S.furn[k] = 1; }); });
      var ft = H.el('div', 'row foot'); ft.append(H.btn('나가기', function () { close(); }, 1)); s.append(ft);
    });
  };

  // ── 수첩 ──
  H.menuPanel = function () {
    return H.panel(function (s, close) {
      var S = H.S, hs = H.HOUSES[S.house];
      s.append(H.el('h2', '', S.name + (hs ? ' · ' + hs.dorm + ' 견습' : ' · 입학 전')));
      s.append(H.el('p', '', H.story.goal().text));
      var p = H.el('p', 'sm'); p.style.marginTop = '10px'; p.innerText = '수련 ' + S.lv + '단  ·  엽전 ' + S.coin + '닢  ·  기력환 ' + S.potion + '개' + (hs ? '\n권능 ' + hs.power + ': ' + hs.powerDesc : ''); s.append(p);
      if (S.clues.length) { s.append(H.el('h2', '', '출석부 조각')); S.clues.forEach(function (c) { s.append(H.el('p', 'sm', H.CLUES[c])); }); }
      var k = H.el('p', 'sm'); k.style.marginTop = '12px'; k.innerText = '이동 방향키·WASD  /  말 걸기·술법 스페이스  /  오행 1~5  /  권능 K  /  재빠른 걸음 Shift  /  기력환 H\n木은 土를, 土는 水를, 水는 火를, 火는 金을, 金은 木을 누른다. 누르는 기운으로 치면 두 배로 아프다.'; s.append(k);
      var f = H.el('div', 'row foot');
      if (S.potion) f.append(H.btn('기력환 먹기', function () { H.usePotion(); close(); }));
      f.append(H.btn(H.muted ? '소리 켜기' : '소리 끄기', function (b) { H.setMute(!H.muted); b.textContent = H.muted ? '소리 켜기' : '소리 끄기'; }), H.btn('처음 화면으로', function () { H.save(); location.reload(); }), H.btn('닫기', function () { close(); }, 1)); s.append(f);
    });
  };

  // ── 소리 ──
  var ac, bgm = new Audio(), cur = ''; bgm.loop = true; bgm.volume = 0.32; H.muted = false;
  try { H.muted = localStorage.getItem('hd-mute') === '1'; } catch (e) { }
  H.setMute = function (m) { H.muted = m; try { localStorage.setItem('hd-mute', m ? '1' : '0'); } catch (e) { } if (m) bgm.pause(); else if (cur) bgm.play().catch(function () { }); };
  H.bgm = function (n) { n = (H.BGM && H.BGM[n]) || n; if (cur === n) return; cur = n; bgm.src = 'assets/bgm/' + n + '.mp3'; if (!H.muted) bgm.play().catch(function () { }); };
  var SND = { talk: [[520, .02, .03]], ok: [[660, .05], [880, .07]], shoot: [[700, .05], [420, .06]], hit: [[220, .07]], crit: [[330, .05], [660, .09]], hurt: [[160, .14]], coin: [[990, .05], [1320, .12]], good: [[523, .09], [659, .09], [784, .16]], bad: [[200, .12], [150, .16]], power: [[392, .08], [523, .08], [784, .08], [1046, .2]], door: [[180, .06], [140, .08]] };
  H.sfx = function (n) {
    if (H.muted) return;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var t = ac.currentTime; (SND[n] || []).forEach(function (s) { var o = ac.createOscillator(), g = ac.createGain(); o.type = n === 'hurt' || n === 'bad' || n === 'hit' ? 'triangle' : 'square'; o.frequency.value = s[0]; g.gain.setValueAtTime(s[2] || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + s[1]); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + s[1]); t += s[1] * .8; }); } catch (e) { }
  };
})(window.HD);
