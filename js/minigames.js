/* 수업: 부적 쓰기 · 약재 달이기 */
(function (H) {
  'use strict';
  var EL = H.EL = {
    木: { c: '#5fd08a', beat: '土', gen: '火', herb: '오미자', taste: '신맛' }, 火: { c: '#ff6a4a', beat: '金', gen: '土', herb: '씀바귀', taste: '쓴맛' },
    土: { c: '#f0c65a', beat: '水', gen: '金', herb: '감초', taste: '단맛' }, 金: { c: '#e4ecf4', beat: '木', gen: '水', herb: '생강', taste: '매운맛' }, 水: { c: '#6fb2ff', beat: '火', gen: '木', herb: '함초', taste: '짠맛' }
  };
  H.ELS = ['木', '火', '土', '金', '水'];
  /* 부적: 한붓그리기. 4×6 격자 위의 점을 순서대로 잇는다 (끌기 또는 방향키) */
  var TAL = [
    { name: '등불부', desc: '어둠을 밝히는 부적', p: 'DDRRUURDDDLLLDRRR', s: [0, 0] },
    { name: '평안부', desc: '마음을 가라앉히는 부적', p: 'RRRDLLLDRRRDLLLDRRR', s: [0, 0] },
    { name: '벽사부', desc: '부정한 것을 물리치는 부적', p: 'DRDLDRRUURDDDLLLDRRR', s: [0, 0] },
    { name: '봉인부', desc: '틈을 여미는 부적', p: 'RDDLDRRUUURDDDDLLLDRRR', s: [0, 0] }
  ];
  var DIR = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
  H.talisman = function (idx) {
    var T = TAL[idx % TAL.length], pts = [T.s.slice()];
    T.p.split('').forEach(function (d) { var l = pts[pts.length - 1]; pts.push([l[0] + DIR[d][0], l[1] + DIR[d][1]]); });
    return H.panel(function (s, close) {
      var at = 0, miss = 0, t0 = performance.now(), down = false, over = false, timer, limit = 14 + pts.length;
      s.append(H.el('h2', '', '부적술 · ' + T.name)); var g = H.el('div', 'tal'), cv = H.el('canvas'); cv.width = 150; cv.height = 200; g.append(cv); var side = H.el('div'); side.append(H.el('p', '', T.desc), H.el('p', 'sm', '빛나는 점에서 시작해 붉은 선을 따라 한 번에 긋는다. 마우스나 손가락으로 끌거나, 방향키를 순서대로 누른다. 획이 어긋나면 먹이 번진다.')); var info = H.el('p'); info.style.marginTop = '14px'; side.append(info); g.append(side); s.append(g);
      var c = cv.getContext('2d'); function X(p) { return 33 + p[0] * 28; } function Y(p) { return 42 + p[1] * 25; }
      function draw() {
        c.fillStyle = '#f0c65a'; c.fillRect(0, 0, 150, 200); c.fillStyle = '#e0b040'; for (var i = 0; i < 200; i += 7) c.fillRect((i * 37) % 140, i, 9, 1);
        c.strokeStyle = '#b02a20'; c.lineWidth = 2; c.strokeRect(5, 5, 140, 190); c.strokeRect(9, 9, 132, 182); H.art.han(c, '勅令', 75, 23, '#b02a20', 12, 1);
        c.strokeStyle = 'rgba(176,42,32,.28)'; c.lineWidth = 5; line(pts); c.lineCap = 'square'; c.strokeStyle = '#b01c14'; c.lineWidth = 6; line(pts.slice(0, at + 1));
        var n = pts[at + 1], p = pts[at]; c.fillStyle = '#fff'; c.fillRect(X(p) - 4, Y(p) - 4, 8, 8); c.fillStyle = '#b01c14'; c.fillRect(X(p) - 2, Y(p) - 2, 4, 4);
        if (n) { c.fillStyle = '#1b1720'; c.fillRect(X(n) - 3, Y(n) - 3, 6, 6); }
        for (i = 0; i < miss; i++) { c.fillStyle = 'rgba(27,16,24,.65)'; H.art.blob(function (x, y, w, h) { c.fillRect(x, y, w, h); }, 24 + (i * 47) % 104, 50 + (i * 71) % 120, 5, 4); }
      }
      function line(a) { if (a.length < 2) return; c.beginPath(); a.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](X(p), Y(p)); }); c.stroke(); }
      function left() { return Math.max(0, limit - (performance.now() - t0) / 1000); }
      function tell() { if (!over) info.textContent = '남은 시간 ' + Math.ceil(left()) + ' · 번진 먹 ' + miss; }
      function step(ok) { if (over) return; if (ok) { at++; H.sfx('talk'); if (at === pts.length - 1) finish(true); } else { miss++; H.sfx('bad'); } draw(); tell(); }
      function finish(done) { over = true; clearInterval(timer); removeEventListener('keydown', key, true); var score = done ? (miss === 0 ? 3 : miss <= 2 ? 2 : 1) : 0; info.textContent = ['먹이 말라 버렸다.', '삐뚤지만 힘은 깃들었다.', '제법 반듯하다.', '한 획도 번지지 않았다!'][score]; H.sfx(score ? 'good' : 'bad'); var f = H.el('div', 'row foot'); f.append(H.btn('마치기', function () { close(score); }, 1)); s.append(f); if (H.auto) setTimeout(function () { close(score); }, 0); }
      function key(e) { var d = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', w: 'U', s: 'D', a: 'L', d: 'R' }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) step(T.p[at] === d); }
      addEventListener('keydown', key, true);
      function pos(e) { var r = cv.getBoundingClientRect(), k = Math.min(r.width / 150, r.height / 200); return [(e.clientX - r.left - (r.width - 150 * k) / 2) / k, (e.clientY - r.top - (r.height - 200 * k) / 2) / k]; }
      var warned = false;
      cv.onpointerdown = function (e) { var p = pos(e); if (Math.hypot(p[0] - X(pts[at]), p[1] - Y(pts[at])) < 18) { down = true; warned = false; cv.setPointerCapture(e.pointerId); } };
      cv.onpointerup = cv.onpointercancel = function () { down = false; };
      cv.onpointermove = function (e) {
        if (!down || over) return; var p = pos(e), a = pts[at], n = pts[at + 1]; if (!n) return;
        if (Math.hypot(p[0] - X(n), p[1] - Y(n)) < 9) { warned = false; return step(true); }
        var dx = X(n) - X(a), dy = Y(n) - Y(a), L = Math.hypot(dx, dy), off = Math.abs((p[0] - X(a)) * dy - (p[1] - Y(a)) * dx) / L, al = ((p[0] - X(a)) * dx + (p[1] - Y(a)) * dy) / L;
        if ((off > 15 || al < -15 || al > L + 15) && !warned) { warned = true; down = false; step(false); }
      };
      timer = setInterval(function () { tell(); if (left() <= 0 && !over) finish(false); }, 200); draw(); tell();
      if (H.auto) while (!over) step(true);
    }, false);
  };

  /* 약재: 상생 고리의 빈칸 채우기 */
  H.brew = function (rounds) {
    return H.panel(function (s, close) {
      var n = 0, miss = 0; rounds = rounds || 3; next();
      function next() {
        s.innerHTML = ''; var st = Math.random() * 5 | 0, chain = [0, 1, 2, 3, 4].map(function (i) { return H.ELS[(st + i) % 5]; }), hide = n === 0 ? [2] : n === 1 ? [1, 3] : [1, 2, 4], k = 0;
        s.append(H.el('h2', '', '약재 달이기 ' + (n + 1) + ' / ' + rounds), H.el('p', '', '서로 살리는 차례(상생)대로 넣어야 약이 된다.'), H.el('p', 'sm', '나무는 불을 지피고, 재는 흙이 되고, 흙에서 쇠가 나고, 쇠에 물이 맺히고, 물은 나무를 키운다.'));
        var row = H.el('div', 'chain'), sp = chain.map(function (e, i) { if (i) row.append(H.el('i', '', '›')); var x = H.el('span', hide.indexOf(i) >= 0 ? 'q' : '', hide.indexOf(i) >= 0 ? '?' : e); row.append(x); return x; }); s.append(row);
        var h = H.el('div', 'herbs'), msg = H.el('p', 'sm', ' '); msg.style.marginTop = '12px';
        ['土', '水', '木', '金', '火'].forEach(function (e) { var b = H.el('button', 'btn', EL[e].herb); b.type = 'button'; b.append(H.el('small', '', EL[e].taste + ' · ' + e)); b.onclick = function () { pick(e); }; h.append(b); }); s.append(h, msg);
        function pick(e) { var i = hide[k]; if (i === undefined) return; if (chain[i] === e) { sp[i].textContent = e; sp[i].className = 'done'; k++; H.sfx('ok'); if (k === hide.length) { n++; H.sfx('good'); setTimeout(function () { n < rounds ? next() : close(miss === 0 ? 3 : miss <= 2 ? 2 : 1); }, H.auto ? 0 : 600); } } else { miss++; H.sfx('bad'); msg.textContent = '솥이 부글거린다. ' + EL[e].taste + '은 여기에 맞지 않는다.'; } }
        if (H.auto) hide.slice().forEach(function (i) { pick(chain[i]); });
      }
    }, false);
  };
})(window.HD);
