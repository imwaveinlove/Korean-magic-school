/* 검은 한복 교복 덧그리기.
   키트(js/vendor/jj-sprite.js)는 고치지 않는다. 키트가 그린 머리·얼굴 위에 옷만 새로 얹는다.
   몸 아래로 두 줄을 더 써서(23줄 → 25줄) 치마와 바지 주름이 보이게 한다. */
window.HD = window.HD || {};
(function (H) {
  'use strict';
  var J = window.JJ;

  H.HOUSES = {
    cheong: { id: 'cheong', name: '청룡', han: '靑龍', dir: '동', el: '木', virtue: '인(仁)', color: '#2f9be6', dark: '#1c5f9c', light: '#a9dcff', power: '생장', powerDesc: '상처를 아물리고, 둘레의 괴이를 뿌리로 묶는다', img: 'cheongryong', dorm: '청룡재', pet: '새끼 청룡' },
    ju: { id: 'ju', name: '주작', han: '朱雀', dir: '남', el: '火', virtue: '예(禮)', color: '#ea4a32', dark: '#98261a', light: '#ffc0a4', power: '정화', powerDesc: '둘레를 불길로 태워 오염을 떼어 낸다', img: 'jujak', dorm: '주작재', pet: '새끼 주작' },
    baek: { id: 'baek', name: '백호', han: '白虎', dir: '서', el: '金', virtue: '의(義)', color: '#eef2f6', dark: '#98a4b2', light: '#ffffff', power: '결계', powerDesc: '잠시 어떤 공격도 막는 결계를 친다', img: 'baekho', dorm: '백호재', pet: '새끼 백호' },
    hyeon: { id: 'hyeon', name: '현무', han: '玄武', dir: '북', el: '水', virtue: '지(智)', color: '#7a6ff0', dark: '#463ca0', light: '#c9c4ff', power: '은폐', powerDesc: '기척을 지운다. 숨은 채 던진 첫 술법은 두 배로 아프다', img: 'hyeonmu', dorm: '현무재', pet: '새끼 현무' }
  };
  var NONE = { color: '#8d8796', dark: '#5d5768', light: '#c9c4d0' };

  // 글자: K 외곽선 C 옷 c 그림자 h 밝은 면 N 동정(흰 깃) G 깃·고름·단 g 어두운 단 S 손 B 신 . 빈칸
  var TOP = {
    f: ['....KCGNNGCK....', '...KCCGNGGCCK...', '..KCCcCGGCcCCK..', '..KSCcCgGCcCSK..'],
    b: ['....KCGGGGCK....', '...KCCCCCCCCK...', '..KCCcCCCCcCCK..', '..KSCcCCCCcCSK..'],
    s: ['.....KGNCCK.....', '....KCGCCCCK....', '....KCCGcCcK....', '....KCGCcSSK....']
  };
  var LOW = {
    skirt: {
      f: ['...KhCCCGCChK...', '..KCCcCCGCcCCK..', '..KCCcCCCGcCCK..', '.KCChCCcCCChCCK.', '.KGGGGGGGGGGGGK.', '..KKBBKKKKBBKK..'],
      b: ['...KhCCCCCChK...', '..KCCcCCCCcCCK..', '..KCCcCChCcCCK..', '.KCChCCcCCChCCK.', '.KGGGGGGGGGGGGK.', '..KKBBKKKKBBKK..'],
      s: ['....KCGCCCCK....', '...KCCGCCcCCK...', '...KCCCCCcCCK...', '..KCCCcCCCcCCK..', '..KGGGGGGGGGGK..', '...KKBBKKBBKK...']
    },
    baji: {
      f: ['...KCCCCGCCCK...', '...KCCCCGCCCK...', '..KCCCcKKcCCCK..', '..KCChK..KhCCK..', '...KGGK..KGGK...', '...KBBK..KBBK...'],
      b: ['...KCCCCCCCCK...', '...KCCCCCCCCK...', '..KCCCcKKcCCCK..', '..KCChK..KhCCK..', '...KGGK..KGGK...', '...KBBK..KBBK...'],
      s: ['....KCGCCCCK....', '....KCCCCCCK....', '....KCCCcCCK....', '.....KhCCCK.....', '.....KGGGGK.....', '....KBBBBK......']
    },
    dopo: {   // 어른들이 입는 긴 겉옷
      f: ['...KCCCCGCCCK...', '...KCcCCGCcCK...', '..KCCcCCKCcCCK..', '..KCCcCCKCcCCK..', '..KGGGGGKGGGGK..', '...KBBK..KBBK...'],
      b: ['...KCCCCCCCCK...', '...KCcCCCCcCK...', '..KCCcCCcCcCCK..', '..KCCcCCcCcCCK..', '..KGGGGGGGGGGK..', '...KBBK..KBBK...'],
      s: ['....KCGCCCCK....', '....KCCCCcCK....', '...KCCCCCcCCK...', '...KCCCCCcCCK...', '...KGGGGGGGGK...', '....KBBBKBBK....']
    }
  };
  var SIDE_STEP = ['....KChKCCK.....', '....KGGKGGK.....', '...KBBK.KBBK....'];
  var HAIR = { H: 1, s: 1, h: 1, u: 1, R: 1, G: 1, n: 1, A: 1, a: 1 };

  // 노리개: 매듭 · 패물 · 술. 모양마다 패물 두 줄이 다르다.
  H.NORIGAE = {
    maedeup: { name: '매듭 노리개', gem: '#f0c65a', shape: ['XX', 'XX'] },
    nabi: { name: '나비 노리개', gem: '#ffd9e6', shape: ['X.X', '.X.'] },
    bakjwi: { name: '박쥐 노리개', gem: '#b58cff', shape: ['X.X', 'XXX'] },
    horibyeong: { name: '호리병 노리개', gem: '#7fe0b4', shape: ['.X.', 'XXX'] },
    dal: { name: '달항아리 노리개', gem: '#ffffff', shape: ['XXX', 'XXX'] }
  };

  function lower(ch, view, frame) {
    var rows = (LOW[ch.bottom] || LOW.baji)[view].slice();
    if (!frame) return rows;
    if (ch.bottom === 'baji') {
      if (view === 's') { if (frame === 1) { rows[3] = SIDE_STEP[0]; rows[4] = SIDE_STEP[1]; rows[5] = SIDE_STEP[2]; } return rows; }
      var L = frame === 1, up = [];   // 한쪽 다리를 한 칸 들기
      for (var i = 3; i <= 5; i++) {
        var cur = rows[i], next = rows[i + 1] || '................';
        up.push(L ? next.slice(0, 8) + cur.slice(8) : cur.slice(0, 8) + next.slice(8));
      }
      return rows.slice(0, 3).concat(up);
    }
    // 치마·겉옷: 발이 번갈아 나오고 자락이 한 칸 흔들림
    var foot = rows[5];
    rows[5] = frame === 1 ? foot.slice(0, 8).replace(/B/g, 'K') + foot.slice(8) : foot.slice(0, 8) + foot.slice(8).replace(/B/g, 'K');
    if (ch.bottom === 'skirt') rows[4] = frame === 1 ? rows[4].slice(1) + '.' : '.' + rows[4].slice(0, -1);
    return rows;
  }

  function render(ch, o) {
    var view = o.view, kf = { view: view, face: o.face || 'o' };
    var base = J.sprite(ch, kf), grid = J._grid(ch, kf);
    var W = base.width, cv = document.createElement('canvas');
    cv.width = W; cv.height = 25;
    var c = cv.getContext('2d');
    var hs = H.HOUSES[ch.house] || NONE, plain = ch.accent === 'norigae';
    var cloth = ch.uniform || '#39333f';
    var pal = {
      K: '#15111b', C: cloth, c: J.shade(cloth, -0.32), h: J.shade(cloth, 0.16), N: '#f8f4ea', S: ch.skin, B: '#1d1822',
      G: plain ? '#6b6475' : hs.color, g: plain ? '#4c4656' : hs.dark
    };
    c.drawImage(base, 0, 0, W, 15, 0, 0, W, 15);
    var rows = TOP[view].concat(lower(ch, view, o.frame || 0));
    var x0 = view === 'f' ? 8 : view === 'b' ? 7 : 5;
    if (view === 'b') rows = rows.map(function (r) { return r.slice(0, 8) + r.slice(9); });   // 뒷모습은 폭이 홀수
    function put(x, y, col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
    rows.forEach(function (r, i) { for (var x = 0; x < r.length; x++) if (r[x] !== '.') put(x0 + x, 15 + i, pal[r[x]]); });
    // 노리개
    if (ch.accent !== 'collar' && ch.house && view !== 'b') {
      var nr = H.NORIGAE[ch.norigae] || H.NORIGAE.maedeup, nx = view === 'f' ? x0 + 4 : x0 + 7, w = nr.shape[0].length, sx = nx - (w > 2 ? 1 : 0);
      put(nx, 18, hs.color); if (w === 2) put(nx + 1, 18, hs.color);
      nr.shape.forEach(function (r, j) { for (var k = 0; k < w; k++) if (r[k] === 'X') put(sx + k, 19 + j, nr.gem); });
      put(nx, 21, hs.color); put(nx + 1, 21, hs.light); put(nx, 22, hs.color); put(nx + 1, 22, hs.color);
    }
    // 긴 머리는 옷 앞으로
    var tmp = document.createElement('canvas'); tmp.width = W; tmp.height = base.height;
    var tc = tmp.getContext('2d', { willReadFrequently: true }); tc.drawImage(base, 0, 0);
    var img = tc.getImageData(0, 0, W, base.height).data;
    for (var y = 15; y < grid.length; y++) for (var x = 0; x < W; x++) {
      var k = grid[y][x], keep = HAIR[k];
      if (k === 'O' && !keep) {
        var hair = (HAIR[grid[y][x - 1]] || HAIR[grid[y][x + 1]] || (grid[y - 1] && HAIR[grid[y - 1][x]]) || (grid[y + 1] && HAIR[grid[y + 1][x]]));
        var tx = x - x0, r = rows[y - 15];
        keep = hair && (!r[tx] || r[tx] === '.' || r[tx] === 'K');
      }
      if (keep) { var q = (y * W + x) * 4; if (img[q + 3]) put(x, y, 'rgb(' + img[q] + ',' + img[q + 1] + ',' + img[q + 2] + ')'); }
    }
    // 덧붙임: 도깨비 뿔 · 신령의 뾰족 귀 같은 것
    if (ch.extra === 'horn' && view !== 'b') { var hx = view === 'f' ? 15 : 12; put(hx, 0, '#e9c46a'); put(hx, 1, '#e9c46a'); put(hx + 1, 1, '#b98a35'); put(hx, 2, '#e9c46a'); put(hx + 1, 2, '#b98a35'); }
    var out = cv;
    if (o.flip) {
      out = document.createElement('canvas'); out.width = W; out.height = 25;
      var f = out.getContext('2d'); f.translate(W, 0); f.scale(-1, 1); f.drawImage(cv, 0, 0);
    }
    out.ax = o.flip ? W - base.ax : base.ax;
    return out;
  }

  /* 한복을 입은 사람. 키트 옵션 + house · bottom(skirt|baji|dopo) · accent(collar|norigae|both) · norigae */
  H.makePerson = function (o) {
    var ch = J.makeCharacter(Object.assign({}, o, { towel: false, cloth: '#39333f' }));
    ['house', 'bottom', 'accent', 'norigae', 'extra', 'uniform'].forEach(function (k) { ch[k] = o[k]; });
    ch.bottom = ch.bottom || 'baji'; ch.accent = ch.accent || 'both';
    ch.hb = {};
    return ch;
  };
  /* view: f b l r */
  H.person = function (ch, o) {
    o = o || {};
    var v = o.view || 'f', real = v === 'l' || v === 'r' ? 's' : v;
    var key = v + (o.face || 'o') + (o.frame || 0);
    return ch.hb[key] || (ch.hb[key] = render(ch, { view: real, flip: v === 'r', face: o.face, frame: o.frame }));
  };
  /* 색 하나로 칠한 그림자 모습 (괴이) */
  H.shadowOf = function (img, col) {
    var cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; cv.ax = img.ax;
    var c = cv.getContext('2d'); c.drawImage(img, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = col; c.fillRect(0, 0, cv.width, cv.height);
    return cv;
  };
})(window.HD);
