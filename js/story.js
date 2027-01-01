/* 이야기 1막 「열두 번째 이름」. 단계(step)마다 할 일 · 사람 자리 · 장면을 정한다.
   세계관 용어(사방신 · 권속 · 괴이 · 틈 · 土의 자리)는 DayNightStory 를 따른다. */
(function (H) {
  'use strict';
  var T = H.story = {}, say = H.say, ask = H.ask, wait = H.wait, W = H.world || null;
  function S() { return H.S; } function world() { return H.world; }
  H.CLUES = {
    book: '낡은 출석부. 첫 입학생은 열두 명인데 열두 번째 줄이 먹으로 지워져 있다. 먹 밑으로 성 한 글자가 비친다. 「서」',
    stele: '우물가 비석. 「…가운데라는 뜻의 옛말이 제 이름이라며, 첫 글자를 땅에 크게 쓰고 웃던 아이였다.」 이끼 아래 남은 글자는 「가」',
    drug: '약방의 묵은 처방전. 「손이 늘 차다. 이름 끝에 따뜻할 온(溫) 자를 쓰면서. 생강차를 자주 먹일 것.」'
  };
  function clueLeft() { return ['book', 'stele', 'drug'].filter(function (k) { return S().clues.indexOf(k) < 0; }); }
  function npc(name, x, y, fn, o) { return Object.assign({ npc: 1, name: name, ch: H.CAST[name], x: x, y: y, fn: fn, view: 'f' }, o || {}); }
  function spot(x, y, label, fn, o) { return Object.assign({ x: x, y: y, label: label, fn: fn, verb: '살피기' }, o || {}); }
  function lines(a) { return async function () { for (var i = 0; i < a.length; i++) await say(a[i][0], a[i][1], a[i][2]); }; }
  function next(n) { S().step = n; H.sfx('good'); }
  function reward(c, xp, t) { S().coin += c; H.gain(xp); H.toast((t || '배움을 얻었다') + ' · 엽전 ' + c + '닢'); H.sfx('coin'); }

  T.goal = function () {
    var s = S().step, X = 440, dorm = { map: 'dorm', x: 62, y: 98 };
    switch (s) {
      case 0: return { text: '골목 끝의 돌짐승을 살펴보자', map: 'alley', x: 440, y: 196 };
      case 1: return { text: '마당 가운데 사방 제단으로 가자', map: 'yard', x: X, y: 412 };
      case 2: return Object.assign({ text: '{h} 훈장님께 인사하자'.replace('{h}', H.HOUSES[S().house].name) }, MENTOR[S().house].pos);
      case 3: return { text: '첫 수업! 부적당(동북쪽)으로 가자', map: 'class', x: 144, y: 88 };
      case 4: return { text: '수련터에서 박무진 훈장님을 만나자', map: 'yard', x: 700, y: 436 };
      case 5: return { text: '저녁밥 먹으러 식당(동남쪽)으로', map: 'dining', x: 144, y: 96 };
      case 6: return Object.assign({ text: '기숙사로 돌아가 자리에 눕자' }, dorm);
      case 7: return { text: '제단 앞에 누가 있다. 나가 보자', map: 'yard', x: 470, y: 432 };
      case 8: return { text: '뒷산 우물가에서 하루를 찾자', map: 'hill', x: 392, y: 204 };
      case 9: return { text: '약방(서남쪽)의 백란을 도와주자', map: 'clinic', x: 144, y: 116 };
      case 10: return { text: '서고(서북쪽)의 사계에게 물어보자', map: 'library', x: 144, y: 92 };
      case 11: var c = clueLeft(); if (!c.length) return { text: '조각이 모였다. 사계에게 돌아가자', map: 'library', x: 144, y: 92 }; return Object.assign({ text: '지워진 이름의 조각을 찾자 (' + (3 - c.length) + '/3) · ' + { book: '서고의 책장', stele: '뒷산 비석', drug: '약방의 약장' }[c[0]] }, { book: { map: 'library', x: 60, y: 140 }, stele: { map: 'hill', x: 420, y: 176 }, drug: { map: 'clinic', x: 238, y: 80 } }[c[0]]);
      case 12: return Object.assign({ text: '밤을 기다리자. 기숙사 자리에 눕기' }, dorm);
      case 13: if (world().map && world().map.id === 'under') return { text: '상극으로 몰아붙여 이름을 부를 틈을 만들자' }; return { text: '동무들과 뒷산 우물로 가자', map: 'hill', x: 360, y: 172 };
      case 14: return { text: '학당 마당으로 돌아가자', map: 'yard' };
      default: return { text: S().night ? '밤 순찰: 뒷산의 부정을 퇴마하자' : '자유 시간: 수업 · 만물상 · 방 꾸미기' };
    }
  };

  var MENTOR = {
    cheong: { name: '손유민', pos: { map: 'yard', x: 784, y: 402 }, hi: [['손유민', '어서 와요. 청룡 훈장 손유민입니다. 낮에는 본부에서 일하고, 틈날 때 이리로 와요.'], ['손유민', '첫날이라 떨리죠? 저도 처음부터 잘했던 건 아니니까요.', 'happy'], ['손유민', '청룡의 권능은 생장과 추적. 다친 것을 살리고, 달아난 것을 끝까지 따라가는 힘이에요.']] },
    ju: { name: '서태현', pos: { map: 'yard', x: 490, y: 594 }, hi: [['서태현', '왔구나! 주작 훈장 서태현이다. 밤에는 본부 소나무팀이고.', 'happy'], ['서태현', '주작은 드러내고 태우는 쪽이야. 겁나게 들리지만, 사람 말고 사람한테 붙은 것만 골라 태운다. 그게 정화야.'], ['서태현', '잘못된 건 바로잡고, 살아 있는 사람은 살아가게 하는 거지.']] },
    baek: { name: '박무진', pos: { map: 'yard', x: 166, y: 402 }, hi: [['박무진', '왔냐. 백호 훈장 박무진이다. 앉을 데는 없으니 서서 들어라.'], ['박무진', '백호는 선을 긋는다. 안에 둘 사람과 밖에 둘 것을 나누는 거지. 그걸 결계라고 한다.'], ['박무진', '세상 일이 그렇게 깔끔하게만 되지는 않더라만, 긋는 연습은 해 둬야지.']] },
    hyeon: { name: '이정', pos: { map: 'yard', x: 490, y: 198 }, hi: [['이정', '어이쿠, 새 얼굴이네. 현무 훈장 이정이야. 구백 살쯤 됐는데 티 안 나지?', 'happy'], ['이정', '현무는 가라앉히고 지우는 쪽이야. 이길 수 없는 건 가두고, 들키면 곤란한 건 숨기고.'], ['이정', '숨는 게 비겁한 것 같아? 천만에. 숨어 있다 던진 한 수가 제일 아파.']] }
  };

  // ── 서장 ──
  T.intro = async function () {
    await say('', '2030년 가을, 서울 종로.');
    await say('', '우편함에 붉은 실로 묶은 한지 한 통이 들어 있었다.\n보낸 곳은 「이계협정본부 서천 부설 서천학당」.');
    await say('', '함께 온 검은 한복은 맞춘 것처럼 몸에 맞았다.\n깃에는 아직 아무 색도 없었다.');
    await say('{n}', '골목 끝, 돌짐승 앞으로 오라고 했는데….');
    H.toast(H.touch ? '왼쪽 원으로 움직이고 오른쪽 단추로 말 걸기' : '방향키로 움직이고 스페이스로 말 걸기');
  };
  async function haechiGate() {
    await say('해치', '멈추어라! 지도에도 없는 문 앞을 기웃거리는 자가 누구냐.');
    await say('{n}', '돌이… 말을 했어.', 'm');
    await say('해치', '돌이라니! 이 몸은 학당의 문을 지키는 신령 해치다. 옳고 그름을 가리는 눈이 있지.');
    var a = await ask('해치', '어디 물어보자. 한밤에 우물 속에서 네 이름을 부르는 소리가 들리면 어찌하겠느냐?', ['대답하지 않는다', '누구냐고 되묻는다', '도망친다']);
    await say('해치', ['흠, 조심스럽군. 오래 살 상이야.', '되묻는다고? 간이 큰 녀석이로고. 이름을 묻는 건 나쁘지 않다.', '껄껄! 솔직해서 좋다. 도망도 재주니라.'][a]);
    await say('해치', '{n}. 입학 명부에 있는 이름이다. 들어가거라.\n이름을 잘 간수하고.');
    await H.fade(true); world().go('yard'); S().step = 1; world().p.dir = 'b'; await wait(200); await H.fade(false);
    await say('', '돌담이 물결처럼 갈라지고, 골목에 없던 하늘이 열렸다.');
    await say('윤새솔', '와, 새 얼굴이다! 너도 오늘 입학이지? 난 윤새솔. 난 지난주에 들어와서 선배야. 일주일 선배!', 'happy');
    await say('윤새솔', '여긴 네 방위에 네 기숙사가 있어. 북쪽이 현무재, 남쪽이 주작재, 동쪽이 청룡재, 서쪽이 백호재.');
    await say('윤새솔', '깃이 아직 비었네. 가운데 제단에 사계 님이 계셔. 거기서 네 색이 정해져!');
  }

  // ── 입학식 ──
  var QUIZ = [
    ['길에서 다친 새를 보았어요. 가장 먼저 무엇을 하겠어요?', ['품에 안고 상처를 싸맨다', '누가 그랬는지 큰 소리로 따진다', '다른 것이 다가오지 못하게 곁을 지킨다', '왜 다쳤는지 둘레를 가만히 살핀다']],
    ['동무가 말 못 할 비밀을 품고 있는 것 같아요.', ['말할 때까지 곁에 있는다', '솔직하게 물어본다', '누가 캐묻지 못하게 막아 준다', '모르는 척해 준다']],
    ['학당에서 가장 가 보고 싶은 곳은요?', ['약초가 자라는 뒷산', '불을 다루는 수련터', '아무나 못 들어가는 문 앞', '오래된 책이 있는 서고']]
  ], ORDER = ['cheong', 'ju', 'baek', 'hyeon'];
  function godsPanel(rec) {
    return H.panel(function (s, close) {
      var pick = rec; s.append(H.el('h2', '', '누구의 권속이 되겠습니까'), H.el('p', 'sm', '물음에 답한 결에 가까운 신이 표시되어 있습니다. 드물게 다른 신을 택하는 이도 있습니다. 고르는 것은 당신입니다.'));
      var g = H.el('div', 'gods'); g.style.marginTop = '16px'; var f = H.el('div', 'row foot'), go = H.btn('', function () { close(pick); }, 1);
      function upd() { [].forEach.call(g.children, function (b, i) { b.classList.toggle('on', ORDER[i] === pick); b.setAttribute('aria-pressed', ORDER[i] === pick); }); go.textContent = H.josa(H.HOUSES[pick].name + '의 권속', '이', '가') + ' 된다'; }
      ORDER.forEach(function (k) { var h = H.HOUSES[k], b = H.el('button'); b.type = 'button'; b.style.setProperty('--c', h.color); b.style.setProperty('--l', h.light); var i1 = H.el('img', 'g'), i2 = H.el('img', 'e'); i1.src = 'assets/gods/' + h.img + '.webp'; i1.alt = ''; i2.src = 'assets/emblems/' + h.img + '.webp'; i2.alt = ''; b.append(i1, i2, H.el('b', '', h.name), H.el('span', '', h.dir + ' · ' + h.el + ' · ' + h.virtue), H.el('span', '', '권능 ' + h.power), H.el('span', '', h.powerDesc)); if (k === rec) b.append(H.el('em', '', '가까운 결')); b.onclick = function () { pick = k; H.sfx('ok'); upd(); }; g.append(b); });
      s.append(g); f.append(go); s.append(f); upd(); if (H.auto) setTimeout(function () { close(H.autoHouse || pick); }, 0);
    }, false);
  }
  async function ceremony() {
    await say('사계', '어서 와요, {n} 님. 본부에서 명부를 맡고 있는 사계예요.', 'happy');
    await say('사계', '좋은 소식과 나쁜 소식이 있어요. 좋은 소식은 오늘부터 이 학당의 학생이라는 것. 나쁜 소식은, 사실 저도 이 학당을 다 알지는 못한다는 것.');
    await say('사계', '이 제단을 봐요. 북에 현무, 동에 청룡, 남에 주작, 서에 백호. 그런데 가운데가 비었지요.');
    await say('사계', '흙(土)의 신이 앉던 자리예요. 신이 사라진 뒤로 이 자리는 사람이 메우고 있어요. 그래서 학당이 있는 거고요.');
    await say('사계', '세 가지만 물을게요. 정답은 없어요.');
    var pt = [0, 0, 0, 0]; for (var i = 0; i < QUIZ.length; i++) pt[await ask('사계', QUIZ[i][0], QUIZ[i][1])] += 1 + i * .01;
    var rec = ORDER[pt.indexOf(Math.max.apply(null, pt))], h = await godsPanel(rec), hs = H.HOUSES[h], p = world().p;
    S().house = h; H.refreshMe(); H.sfx('power'); p.dir = 'f'; H.battle.puff(p.x, p.y - 10, hs.color, 60, 110); H.battle.puff(p.x, p.y - 10, hs.light, 40, 80); H.battle.fx.push({ ring: 1, x: p.x, y: p.y - 8, r: 4, c: hs.color, life: .6 });
    for (i = 0; i < 40; i++) { H.battle.update(.02); await wait(16); }
    world().syncParty([]); document.getElementById('els').classList.remove('off');
    await say('', H.josa(hs.name, '이', '가') + ' 숨을 불어넣었다.\n빈 깃에 빛이 스미고, 몸속에서 다섯 기운이 한꺼번에 눈을 떴다.');
    await say('사계', '각성을 축하해요. 이제 {n:은/는} {h}의 견습 권속이에요. 깃과 노리개의 색이 그 표시고요.', 'happy');
    await say('사계', '그리고 이 아이. 권속마다 하나씩 맡아 기르는 새끼 신수예요. 벌써 뒤에 붙었네요.');
    await say('', H.josa(hs.pet, '이', '가') + ' 옷자락을 물고 따라온다.');
    await say('사계', '{h} 훈장님은 {dorm} 앞에 계세요. 인사부터 드리세요.');
    next(2);
  }
  async function mentor() {
    var m = MENTOR[S().house]; await lines(m.hi)();
    await say(m.name, { cheong: '각성한 사람은 오행을 다섯 다 부려요. 다섯 기운은 서로를 살리고 또 누르죠. 그건 수업에서 배울 거예요.', ju: '각성하면 다섯 기운을 다 쓸 수 있다. 어떤 기운이 어떤 기운을 누르는지, 그것만 외워도 반은 간다.', baek: '각성했으니 다섯 기운이 다 손에 있을 거다. 뭘 언제 꺼낼지가 문제지. 그건 내 수업에서 몸으로 배워라.', hyeon: '각성했으니 다섯 기운을 다 부릴 수 있어. 근데 순서를 모르면 불에다 쇠를 던지는 꼴이 되거든.' }[S().house]);
    if (S().house === 'hyeon') await say('이정', '자, 첫 수업이 부적술인데 마침 선생이 나네? 부적당에서 보자.', 'happy'); else await say(m.name, S().house === 'cheong' ? '첫 수업은 부적당에서 하는 부적술이에요. 선생이 이정 님이라… 말에 휘말리지만 마세요.' : S().house === 'ju' ? '첫 수업은 부적당에서 부적술. 이정 님 농담은 반만 믿고.' : '첫 수업은 부적당이다. 이정 그 양반 말은 흘려들어.');
    S().potion++; reward(10, 10, '기력환 하나를 받았다'); next(3);
  }

  // ── 수업 ──
  async function classTal() {
    var first = S().step === 3;
    if (first) {
      await say('이정', '자, 붓 들고. 부적이 왜 듣는 줄 알아? 종이가 용해서가 아니야.');
      await say('이정', '믿음의 수만큼 이야기는 만들어진다. 신도 괴이도 사람 이야기에서 났어. 부적은 그 이야기를 한 획으로 줄여 쓴 거지.');
      await say('이정', '그러니 망설이지 말고 한 번에 그어. 망설이면 이야기가 끊기거든.');
    } else { if (S().cls.tal) return say('이정', '오늘 종이는 다 썼어. 한숨 자고 다시 와.'); await say('이정', '한 장 더? 좋지. 오늘은 다른 부적이야.', 'happy'); }
    var r = await H.talisman(first ? 0 : 1 + (Math.random() * 3 | 0));
    if (first && !r) { await say('이정', '먹이 말랐네. 괜찮아, 나도 처음 백 년은 그랬어. 다시.'); while (!r) r = await H.talisman(0); }
    await say('이정', ['오늘은 붓이 말을 안 듣네. 내일 다시 하자.', '비뚤비뚤한데 살아 있어. 이런 게 의외로 세.', '제법인데? 손이 기억하기 시작했어.', '하, 얘 진짜 재밌네. 한 번에 됐어.'][r], r > 1 ? 'happy' : 'o');
    S().cls.tal = 1; if (r) reward(4 + r * 4, 10 + r * 6);
    if (first) { await say('이정', '다음은 오행 실기. 수련터에 박무진이 기다려. 몸 쓰는 수업이니까 각오하고.'); next(4); }
  }
  async function classEl() {
    var first = S().step === 4;
    if (first) {
      await say('박무진', '왔냐. 허수아비 다섯이다. 하나씩 다른 기운을 묶어 놨다.');
      await say('박무진', '나무는 흙을 움켜쥐고, 흙은 물을 막고, 물은 불을 끄고, 불은 쇠를 녹이고, 쇠는 나무를 벤다. 이걸 상극이라고 한다.');
      await say('박무진', '머리 위 글자를 보고 그걸 누르는 기운으로 쳐라. 다른 걸로는 백날 쳐도 안 부서진다.');
      H.toast(H.touch ? '아래에서 오행을 고르고 술법 단추' : '숫자 1~5로 오행을 고르고 스페이스로 술법');
    } else { if (S().cls.el) return say('박무진', '허수아비도 쉬어야지. 내일 와라.'); await say('박무진', '또 왔냐. 기특한 놈. 다시 세워 뒀다.'); }
    H.battle.clear(); [[692, 484], [718, 500], [744, 482], [770, 500], [796, 484]].forEach(function (p, i) { H.battle.spawn(H.ELS[(i * 2 + (first ? 0 : Math.random() * 5 | 0)) % 5], p[0], p[1], { dummy: 1, r: 11 }); });
    var left = 5; world().onDummy = function () { left--; if (!left) { world().onDummy = null; H.run(classElEnd); } };
  }
  async function classElEnd() {
    var first = S().step === 4; await wait(500); S().cls.el = 1;
    await say('박무진', first ? '다섯 개 다 제대로 눌렀군. 처음치고 헛손질이 적다.' : '손이 빨라졌다. 그 정도면 됐다.', 'happy'); reward(12, 24);
    if (first) { await say('박무진', '싸움에서 제일 중요한 게 뭔지 아냐.'); await say('{n}', '…상극이요?'); await say('박무진', '밥이다. 식당 가라. 류재헌이 안 먹은 놈은 귀신같이 찾아낸다.'); next(5); }
  }
  async function dinner() {
    await say('류재헌', '밥은 먹었습니까. 안 먹었으면 앉으세요.');
    await say('', '미역국에 갓 지은 밥, 계란말이 두 점.\n검은 한복을 입은 아이들이 한 상에 둘러앉았다.');
    await say('강하루', '네가 {n}? 난 주작재 강하루! 치마 예쁘지? 바지보다 뛰기 편하다니까.', 'happy');
    await say('차단비', '백호재 차단비. 그 계란말이 안 먹으면 나 줘.');
    await say('문이안', '…현무재, 문이안. 저기, 다들. 오늘 아침 출석 때 이상한 거 못 느꼈어?');
    await say('윤새솔', '또 시작이다. 이안이는 귀가 너무 밝아.');
    await say('문이안', '우리 반은 열한 명이잖아. 그런데 대답이 열두 번 들렸어.\n마지막은… 우물 쪽에서.');
    await say('강하루', '에이, 메아리겠지! 내가 오늘 밤에 가서 확인하고 온다.', 'happy');
    await say('차단비', '밤에 뒷산은 금지야.');
    await say('강하루', '그러니까 몰래 가지.');
    await say('류재헌', '다 들립니다, 강하루 학생. 그릇 비우고 일찍 자세요.');
    S().hp = H.maxHp(); next(6);
  }

  // ── 첫 밤 ──
  async function bed() {
    var s = S().step;
    if (s === 6) {
      await say('', '이불에서 햇볕 냄새가 났다. 눈을 감자마자 잠이 쏟아졌다.'); await H.fade(true); S().night = true; next(7); world().go('dorm', [70, 112]); await wait(500); await H.fade(false);
      await say('우물의 목소리', '…출석을 부르겠습니다.'); await say('우물의 목소리', '하나. 둘. 셋. …열하나.'); await say('우물의 목소리', '…네?');
      await say('{n}', '방금, 누가 대답했지?', 'm'); await say('', '창밖 제단 앞에 등불 하나가 흔들리고 있다.'); return;
    }
    if (s === 12) {
      await say('', '밤이 될 때까지 잠깐 눈을 붙였다.'); await H.fade(true); S().night = true; S().hp = H.maxHp(); next(13); world().go('yard', [440, 432]); await wait(500); await H.fade(false);
      await say('윤새솔', '다 모였지? 새 부적 열 장, 주먹밥 네 개.'); await say('차단비', '주먹밥은 왜.'); await say('윤새솔', '류재헌 사자님이 말없이 주고 가셨어. 아무것도 묻지 않겠다고.');
      await say('문이안', '우물의 그건 3급일 거야. 말은 하지만 대화는 안 되고, 같은 말만 되풀이해. 때려서 끝날 상대가 아니야.'); await say('{n}', '그래서 이름을 가져가는 거야. 불러 주려고.'); return;
    }
    if (s >= 15) {
      var a = await ask('', S().night ? '아침까지 잘까?' : '무엇을 할까?', S().night ? ['아침까지 잔다', '그만둔다'] : ['밤까지 쉰다', '그만둔다']); if (a) return;
      await H.fade(true); S().night = !S().night; S().hp = H.maxHp(); if (!S().night) S().cls = {}; world().go('dorm', [70, 112]); await wait(400); await H.fade(false); H.toast(S().night ? '밤이 깊었다. 뒷산에 부정이 모인다' : '아침이 밝았다. 수업이 다시 열린다'); return;
    }
    S().hp = H.maxHp(); await say('', '잠깐 누워 숨을 골랐다. 몸이 가벼워졌다.');
  }
  async function nightMeet() {
    await say('윤새솔', '{n}! 너도 들었어? 그 목소리.'); await say('윤새솔', '하루가 없어. 주작재 창문은 열려 있고 신발도 없고. 진짜로 간 거야, 우물에!', 'sad');
    await say('윤새솔', '훈장님들은 본부에 큰 틈이 열려서 다 나가셨대. 류재헌 사자님께는 쪽지를 남겼어. 기다릴까?');
    await ask('{n}', '기다리는 동안 하루가 무슨 일을 당하면….', ['우리가 먼저 가자', '같이 가 줘']);
    await say('윤새솔', '좋아. 추적은 청룡이 잘해. 맡겨 둬! 뒷산 길은 북쪽 담장 옆이야.'); S().seen.saesol = 1; next(8);
  }
  async function findHaru() {
    if (H.battle.foes.some(function (f) { return Math.hypot(f.x - 392, f.y - 200) < 130; })) return say('윤새솔', '잠깐, 부정이 너무 가까워! 저것들부터 물리치자.');
    await say('윤새솔', '하루야! 강하루! 정신 차려!'); await say('???', '…누구 부르는 거야?', 'flat'); await say('윤새솔', '장난치지 마. 너 부르잖아.');
    await say('???', '나? 내 이름이…. 이상하다. 분명히 있었는데. 우물에서 누가 이름을 묻길래, 대답했더니.', 'sad');
    await say('우물의 목소리', '하나 찾았습니다. 하나 찾았습니다. 아닙니다. 아닙니다. 이 이름이 아닙니다.');
    await say('{n}', '우물 속에서 뭔가가 이름을 가져갔어. 그런데 찾는 이름이 아니라고….'); await say('류재헌', '거기까지. 세 사람 다 뒤로 물러서세요.');
    await say('류재헌', '우물은 제가 임시로 막겠습니다. 약방으로 가세요. 꾸중은 밥 먹인 뒤에 하겠습니다.');
    await H.fade(true); S().night = false; S().hp = H.maxHp(); next(9); world().go('clinic'); await wait(500); await H.fade(false); await say('', '다음 날 아침, 약방.');
  }
  // ── 이름 찾기 ──
  async function clinic() {
    if (S().step !== 9) { if (S().step < 9) return say('백란', '다친 데 없으면 나가요. 다치면 그때 오고.', 'flat'); if (S().cls.brew) return say('백란', '오늘 솥은 식었어요. 내일 와요.', 'flat'); await say('백란', '손이 비었으면 좀 도와요. 약재 순서만 지키면 돼요.'); var q = await H.brew(3); S().cls.brew = 1; S().potion++; await say('백란', q === 3 ? '깔끔하네. 약사 할래요?' : '쓸 만해요. 하나 가져가요.', 'happy'); return reward(4 + q * 4, 8 + q * 6, '기력환 하나를 달였다'); }
    await say('백란', '왔어요? 여기, 이름 없는 환자.', 'flat'); await say('???', '안녕. 우리 아는 사이야?'); await say('백란', '기도 멀쩡하고 칠정도 고른데 이름 자리만 비었어요. 이대로 두면 사람들이 이 아이를 잊어요. 그다음엔 본인이 자기를 잊고.');
    await say('백란', '우선 붙들어 둘 약을 달여야겠네요. 손 비었으면 거들어요. 살리는 차례대로 넣으면 돼요.'); await H.brew(3);
    await say('백란', '됐어요. 사흘은 버텨요. 이름은 내가 못 고쳐요. 그건 가져간 쪽한테 받아 와야지.'); await say('백란', '우물에 떠도는 이야기라면 사계가 알 거예요. 이 학당에서 제일 오래된 귀니까. 서고로 가 봐요.'); reward(12, 20, '첫 약을 달였다'); S().cls.brew = 1; next(10);
  }
  async function library() {
    var s = S().step;
    if (s === 10) {
      await say('사계', '올 줄 알았어요. 좋은 소식과 나쁜 소식, 어느 쪽부터 들을래요?'); await say('사계', '나쁜 소식부터 할게요. 우물의 것은 3급, 화(禍)예요. 아이들이 우물 괴담을 지어 전한 게 이백 년. 그만큼 자랐어요.');
      await say('사계', '좋은 소식은, 그 괴담에 씨앗이 있다는 거예요. 첫 입학생 가운데 하나가 수업 중에 열린 틈으로 떨어졌어요. 옛 교실째로.');
      await say('사계', '학당은 그 일을 덮으려고 출석부에서 아이의 이름을 지웠고요. 부를 이름이 없으니 보내 줄 수도 없었던 거지요.', 'sad'); await say('{n}', '그래서 남의 이름을 가져가서 맞춰 보는 거군요. 자기 이름인지 아닌지.');
      await say('사계', '저도 그 이름은 몰라요. 다만 지운 것에도 자국은 남아요. 이 서고의 책장, 우물가 비석, 약방의 묵은 약장. 세 곳을 찾아봐요.'); next(11); return;
    }
    if (s === 11 && !clueLeft().length) {
      await say('사계', '세 조각을 다 찾았네요. 그럼 이어 보세요. 글자는 부르는 사람이 골라야 힘이 생겨요.');
      for (; ;) { var a = await ask('사계', '성은 무엇이었나요?', ['이', '서', '한']), b = await ask('사계', '이름의 첫 글자는요?', ['나', '다', '가']), c = await ask('사계', '끝 글자는요?', ['온', '람', '을']); if (a === 1 && b === 2 && c === 0) break; await say('사계', '…책장이 조용하네요. 그 이름은 아닌가 봐요. 수첩에서 조각을 다시 읽어 봐요.'); H.sfx('bad'); }
      H.sfx('power'); await say('', '서가온.\n소리 내어 읽자, 서고의 책장이 일제히 바스락거렸다.'); await say('사계', '서가온. …가온은 가운데라는 옛말이에요. 비어 있는 가운데 자리라니, 이름도 참.');
      await say('사계', '우물은 자정에만 바닥을 드러내요. 말리지 않을게요. 대신 혼자 가지 마세요.'); reward(15, 30, '지워진 이름을 찾았다'); next(12); return;
    }
    if (s === 11) return say('사계', '남은 자국은 ' + clueLeft().map(function (k) { return { book: '이 서고의 책장', stele: '뒷산 비석', drug: '약방의 약장' }[k]; }).join(', ') + '에 있을 거예요.');
    if (s >= 15) return say('사계', '새 사서가 생겨서 편해졌어요. 이백 년 치 책을 다 읽었더라고요.', 'happy');
    return say('사계', s < 10 ? '서고는 조용히. 책도 귀가 있어요.' : '이름을 부를 때는 또박또박. 그것만 기억해요.');
  }
  function clue(k, pre) { return async function () { if (S().clues.indexOf(k) >= 0) return say('', H.CLUES[k]); await say('', pre); await say('', H.CLUES[k]); S().clues.push(k); H.toast('출석부 조각 ' + S().clues.length + '/3'); H.sfx('good'); }; }

  // ── 우물 밑 ──
  async function enterWell() {
    await say('차단비', '결계 줄 묶었어. 내가 위쪽을 잡고 내려갈게.'); await say('문이안', '바닥이 보인다. 물이 아니라… 교실이야.');
    await H.fade(true); world().go('under'); await wait(400); await H.fade(false); await bossIntro();
  }
  var phase = 0;
  function bossSetup() { phase = 0; var b = H.battle.spawn('水', 200, 130, { boss: 1, hp: 760, max: 760, r: 15, calm: true }); H.battle.boss = b; world().onBossDown = function () { H.run(bossDown); }; }
  async function bossIntro() {
    await say('', '책상 열두 개가 가지런히 놓여 있다. 열한 개는 먼지가 앉았고, 하나만 깨끗하다.'); await say('우물의 목소리', '출석을 부르겠습니다.'); await say('우물의 목소리', '하나, 둘, 셋….  열두 번째는 없습니다. 없습니다. 없습니다.');
    await say('윤새솔', '온다! 머리 위 글자를 봐. 기운이 계속 바뀌어!'); H.battle.boss.calm = false; H.battle.inv = 1;
  }
  async function bossDown() {
    var b = H.battle.boss; H.battle.foes = [b];
    if (phase === 0) {
      phase = 1; await say('차단비', '쓰러졌나?'); await say('우물의 목소리', '출석을 부르겠습니다. 출석을 부르겠습니다.'); await say('문이안', '다시 일어나. 이야기로 된 거라 때려서는 안 사라져.', 'sad'); await say('문이안', '한 번만 더 틈을 만들면, 그때 불러. 진짜 이름을.');
      b.hp = b.max * .6; b.calm = false; H.battle.inv = 1.2; return;
    }
    var a = await ask('{n}', '지금이다. 이름을 부르자.', ['서가람!', '서가온!', '강하루!']);
    if (a !== 1) { await say('우물의 목소리', '아닙니다. 아닙니다. 그 이름이 아닙니다.'); H.sfx('bad'); H.S.hp = Math.max(20, H.S.hp - 20); await say('윤새솔', '수첩의 조각을 떠올려 봐! 다시 틈을 만들자!'); b.hp = b.max * .3; b.calm = false; H.battle.inv = 1.2; return; }
    H.sfx('power'); await say('{n}', '서가온.'); await say('우물의 목소리', '…….'); await say('{n}', '열두 번째, 서가온. 있으면 대답해 줘.'); await say('우물의 목소리', '……네.');
    for (var i = 0; i < 5; i++) { H.battle.puff(b.x, b.y - 26, ['#8a6ae0', '#ffe9b0', '#fff', '#f0c65a', '#fff'][i], 40, 120); for (var j = 0; j < 12; j++) { H.battle.fx.forEach(function (e) { e.x += e.vx * .016; e.y += e.vy * .016; e.life -= .016; }); await wait(16); } }
    H.battle.foes = []; H.battle.boss = null; S().seen.gaon = 1; world().refresh();
    await say('서가온', '네. 서가온, 여기 있습니다.', 'sad'); await say('서가온', '이백 년 동안 제 차례를 기다렸어요. 아무도 안 불러 주길래, 내가 먼저 부르면 누가 대답해 줄까 싶어서.');
    await say('윤새솔', '하루 이름은 돌려줄 거지?'); await say('서가온', '그럼요. 미안하다고 전해 주세요. 제 것이 아닌 건 처음부터 알았어요. 그래도 누가 대답해 준 게 기뻐서.');
    await say('서가온', '사람들이 저를 무서워하는 이야기만 지어서 그 모양이 됐나 봐요. 이제는 어떻게 되는 걸까요?'); var c = await ask('{n}', '이야기는 바뀔 수 있어.', ['내가 새로 써 줄게', '이제부터 네가 직접 써']);
    await say('서가온', c ? '직접…. 그건 생각해 본 적이 없어요. 첫 줄은 무엇으로 할까요.' : '그럼 첫 줄은 이걸로 해 주세요. 「대답 잘하는 아이가 있었다.」', 'happy');
    await say('서가온', '아, 하나 알려 줄게요. 틈으로 떨어질 때 아래에서 누가 저를 받아 주었어요. 흙냄새가 나는 손이었어요.'); await say('서가온', '그 손이 그랬어요. 가운데 자리는 빈 게 아니라, 비워 둔 거라고.'); await say('{n}', '…비워 둔 거라고?', 'm');
    await H.fade(true); S().night = false; S().hp = H.maxHp(); next(14); world().go('yard', [440, 440]); await wait(600); await H.fade(false); await epilogue();
  }
  async function epilogue() {
    await say('', '아침 출석. 사계가 새 출석부를 펼쳤다.'); await say('사계', '윤새솔.'); await say('윤새솔', '네!', 'happy'); await say('사계', '강하루.'); await say('강하루', '네! 강하루, 완전 있습니다!', 'happy');
    await say('사계', '…{n}.'); await ask('사계', '{n} 님?', ['네!']); await say('사계', '그리고 열두 번째. 서가온.'); await say('서가온', '네.', 'happy');
    await say('', '무서운 이야기 하나가 끝나고, 다정한 이야기 하나가 시작되었다.\n우물의 괴이는 서고를 지키는 신령이 되었다.'); await say('박무진', '밤에 뒷산을 간 놈들은 반성문 열 장이다. …잘했다.'); await say('손유민', '저 아이가 말한 흙냄새 나는 손, 본부에도 알려야겠어요. 土의 신을 만난 마지막 사람일지도 모르니까.');
    await say('', '1막 「열두 번째 이름」 끝.\n학당 생활은 계속됩니다.'); next(15); S().coin += 60; H.toast('엽전 60닢을 받았다. 만물상에 들러 보자');
  }
  T.faint = function () {
    H.run(async function () {
      await H.fade(true); var u = world().map.id === 'under'; S().hp = H.maxHp(); H.battle.clear(); world().go('clinic', [70, 150]); await wait(500); await H.fade(false);
      await say('백란', '불법시술하기 전에 얌전히 누워요.', 'flat'); await say('백란', u ? '동무들이 업고 왔어요. 우물은 그대로 있으니까, 숨 고르고 다시 가요.' : '기를 다 썼네요. 눌러야 할 기운을 잘 보고 싸워요. 약은 공짜예요, 오늘만.');
    });
  };

  // ── 막힌 문 ──
  T.gateCheck = function (e) {
    var s = S().step;
    if (e.to === 'hill' && s < 8) return lines([['해치', s < 2 ? '입학도 안 한 꼬마가 뒷산부터? 제단으로 가거라!' : '뒷산은 아직 안 된다. 대숲에 부정이 드나들어.']]);
    if (e.door && s < 2) return lines([['', '문이 잠겨 있다. 입학식부터 치러야 할 것 같다.']]);
    if (e.to === 'dorm' && e.house !== S().house) { var h = H.HOUSES[e.house]; return lines([['', h.dorm + '의 문에 ' + h.han + ' 문양이 떠올랐다.\n「다른 권속은 들이지 않는다.」']]); }
    if (e.to === 'yard' && world().map.id === 'hill' && s === 8) return lines([['윤새솔', '하루를 두고 갈 순 없어. 우물은 길을 따라 북서쪽이야!']]);
    if (s === 7 && e.door) return lines([['', '밤에는 문이 잠겨 있다. 제단 쪽에서 등불이 흔들린다.']]);
    return null;
  };

  // ── 누가 어디에 있나 ──
  var CHAT = {
    '윤새솔': { 2: '우리 색 정해진 거 봐! 잘 어울린다.', 3: '부적당은 동북쪽이야. 이정 님 수업은 웃기긴 해.', 9: '하루 옆에 있어 줬어? 난 자꾸 내가 못 말린 것 같아서….', 11: '조각 찾는 거지? 뒷산 비석은 낮에도 부정이 나오니까 조심해.', 15: '가온이랑 같이 도시락 먹기로 했어. 신령도 계란말이 좋아하더라!' },
    '강하루': { 2: '치마든 바지든 교복이야. 기숙사 거울에서 언제든 바꿔 입으면 돼!', 15: '내 이름 불러 봐. …헤헤. 그냥 듣고 싶어서.' },
    '차단비': { 2: '깃만 달았어. 노리개는 싸울 때 걸리적거려서.', 9: '강하루, 바보. …빨리 이름 찾아 줘.', 11: '돌에 새긴 글은 잘 안 지워져. 비석부터 봐.', 15: '밤 순찰 갈 거면 불러. 결계는 내가 칠 테니까.' },
    '문이안': { 2: '…노리개에서 가끔 소리가 나. 너는 안 들려?', 9: '대답하면 안 됐는데. 말해 줄걸.', 11: '서고 왼쪽 아래 책장. 거기서 종이 우는 소리가 나.', 15: '이제 출석 부를 때 열두 번 들려. 딱 맞아.' }
  };
  function chat(n) { var c = CHAT[n], s = S().step, k = Object.keys(c).map(Number).filter(function (q) { return q <= s; }).pop() || 2; return function () { return say(n, c[k], s >= 15 ? 'happy' : 'o'); }; }
  var haechiImg;
  T.place = function (id) {
    var s = S().step, n = [], sp = [], party = [], night = S().night, haru = s >= 9 && s < 14; haechiImg = haechiImg || H.beast('haechi', 0);
    if (id === 'alley') n.push({ npc: 1, fixed: 1, name: '해치', img: haechiImg, beast: 'haechi', h: 50, x: 440, y: 196, fn: haechiGate, mark: s === 0, label: '돌짐승 살펴보기' });
    if (id === 'yard') {
      n.push({ npc: 1, fixed: 1, name: '해치', img: haechiImg, beast: 'haechi', h: 50, x: 384, y: 700, label: '해치에게 말 걸기', fn: lines([['해치', s < 2 ? '제단은 마당 한가운데다. 주작재를 돌아서 가거라.' : night ? '밤에 돌아다니는 걸 봤지만… 이 몸은 돌이라 못 본 걸로 하겠다.' : '이름은 잘 간수하고 있느냐, {n}.']]) });
      if (!night || s === 1) {
        if (s >= 2) { Object.keys(MENTOR).forEach(function (k) { var m = MENTOR[k], own = k === S().house; if (m.name === '이정' && (s === 3 || s >= 5)) return; if (m.name === '박무진' && s >= 4) return; n.push(npc(m.name, m.pos.x, m.pos.y, s === 2 && own ? mentor : lines([own ? m.hi[2] : m.hi[1]]), { mark: s === 2 && own })); });
          if (s >= 4) n.push(npc('박무진', 700, 436, s === 4 || s >= 5 ? classEl : null, { mark: s === 4 })); }
        if (s === 1 || s === 14) n.push(npc('사계', 440, 412, s === 1 ? ceremony : lines([['사계', '잘했어요.']]), { mark: s === 1 }));
        n.push(npc('윤새솔', s === 1 ? 474 : 560, s === 1 ? 652 : 402, s === 1 ? lines([['윤새솔', '제단은 저기 가운데! 주작재 옆으로 돌아가면 돼.']]) : chat('윤새솔')));
        if (s >= 2) { n.push(npc('차단비', 250, 330, chat('차단비'), { view: 'r' }), npc('문이안', 214, 236, chat('문이안'))); if (!haru) n.push(npc('강하루', 380, 600, chat('강하루'))); }
        if (s >= 14) n.push(npc('서가온', 474, 420, lines([['서가온', '낮의 마당은 이렇게 생겼구나. 이백 년 만이에요.', 'happy']])));
        if (s >= 3) n.push(npc('두억', 318, 584, async function () { if (!S().seen.shop) { await say('두억', '어서 옵쇼! 도깨비 보부상 두억이올시다. 방에 놓을 물건, 허리에 달 물건, 없는 것만 빼고 다 있수다.', 'happy'); S().seen.shop = 1; } await H.shopPanel(); }, { r: 48, h: 30, fixed: 1, label: '만물상 구경하기' }));
      } else {
        if (s === 7) n.push(npc('윤새솔', 474, 432, nightMeet, { mark: 1 }));
      }
      if (s === 8) party = ['윤새솔']; if (s === 13) party = ['윤새솔', '차단비', '문이안'];
    }
    if (id === 'class') { if (!night) { n.push(npc('이정', 144, 88, s === 3 || s >= 5 ? classTal : lines([['이정', '수련터로 가 봐. 여긴 지금 먹 냄새뿐이야.']]), { mark: s === 3, fixed: 1 })); } }
    if (id === 'dining') { if (!night) { n.push(npc('류재헌', 144, 96, s === 5 ? dinner : async function () { S().hp = H.maxHp(); await say('류재헌', '밥은 먹었습니까. 안 먹었으면 앉으세요.'); H.toast('든든하다. 체력이 가득 찼다'); }, { mark: s === 5 })); if (s === 5) n.push(npc('윤새솔', 112, 128, dinner, { view: 'l' }), npc('강하루', 176, 128, dinner, { view: 'r' }), npc('차단비', 112, 172, dinner, { view: 'l' }), npc('문이안', 176, 172, dinner, { view: 'r' })); } }
    if (id === 'clinic') { n.push(npc('백란', 144, 116, night ? lines([['백란', '이 시간에 멀쩡한 얼굴로 오면 쫓아내요.', 'flat']]) : clinic, { mark: s === 9 })); if (haru) n.push(npc('강하루', 72, 146, lines([['???', '여기 이불 폭신하다. 근데 나, 언제부터 여기 있었지?', 'flat']]), { label: '이름 잃은 학생 살피기' })); if (s === 11) sp.push(spot(238, 82, '묵은 약장 뒤지기', clue('drug', '맨 아래 서랍이 뻑뻑하다. 힘껏 당기자 누렇게 바랜 종이가 딸려 나왔다.'), { mark: S().clues.indexOf('drug') < 0, h: 40 })); }
    if (id === 'library') { if (!night) n.push(npc('사계', 144, 92, library, { mark: s === 10 || (s === 11 && !clueLeft().length) })); if (s >= 15) n.push(npc('서가온', 200, 116, lines([['서가온', '어서 와요. 찾는 책 있어요? 제목을 모르면 이야기를 말해 줘요. 제가 찾을게요.', 'happy'], ['서가온', '흙냄새 나는 손 이야기도 찾고 있어요. 언젠가 같이 읽어요.']]))); if (s === 11) sp.push(spot(60, 144, '책장 살피기', clue('book', '맨 아랫단에서 종이 우는 소리가 난다. 표지가 닳은 출석부다.'), { mark: S().clues.indexOf('book') < 0, h: 50 })); }
    if (id === 'dorm') { sp.push(spot(62, 96, S().step === 6 || S().step === 12 ? '자리에 눕기' : '이부자리', bed, { mark: s === 6 || s === 12, r: 34, h: 44, verb: '눕기' }), spot(86, 82, '거울 보기', function () { return H.lookPanel(S(), false); }, { r: 24, h: 40 })); }
    if (id === 'hill') {
      if (s === 8) { party = ['윤새솔']; n.push(npc('강하루', 392, 204, findHaru, { mark: 1, view: 'l', label: '하루에게 다가가기' })); }
      if (s === 13) { party = ['윤새솔', '차단비', '문이안']; sp.push(spot(360, 172, '우물 아래로 내려가기', enterWell, { mark: 1, r: 40, h: 56, verb: '내려가기' })); }
      else if (s !== 8) sp.push(spot(360, 172, '우물 들여다보기', lines([['', s >= 14 ? '맑은 물에 하늘이 비친다. 이제 아무 소리도 나지 않는다.' : '류재헌의 결계 줄이 우물을 감고 있다. 안에서 희미하게 숫자를 세는 소리가 난다.']]), { r: 34, h: 56 }));
      if (s === 11) sp.push(spot(420, 176, '비석 읽기', clue('stele', '이끼를 긁어내자 글씨가 드러났다.'), { mark: S().clues.indexOf('stele') < 0, h: 40 }));
    }
    if (id === 'under') { party = ['윤새솔', '차단비', '문이안']; if (S().seen.gaon) n.push(npc('서가온', 200, 150, lines([['서가온', '…네.']]))); }
    return { npcs: n, spots: sp, party: party };
  };
  T.enter = function (id) {
    if (id === 'under') bossSetup();
    if (id === 'hill') {
      var s = S().step, pts = [[560, 470], [420, 446], [300, 430], [185, 380], [195, 262], [330, 222], [400, 226], [540, 285]]; if (s === 12 || s === 14) pts = [];
      if (!S().night) pts = pts.filter(function (_, i) { return i % 2 === 0; });
      var hard = s >= 15 ? 1 + S().lv * .12 : 1; pts.forEach(function (p, i) { H.battle.spawn(H.ELS[Math.random() * 5 | 0], p[0], p[1], { hp: 34 * hard, max: 34 * hard }); });
      if (s >= 15 && S().night) { var left = pts.length; world().onKill = function () { if (--left === 0) { reward(25, 20, '밤 순찰을 마쳤다'); } }; }
    }
  };
  // 이야기 도중 저장하고 나간 뒤 이어질 때를 위한 안전장치: 14단계 마당에서는 마무리 장면을 다시 연다
  var place = T.place; T.place = function (id) { if (S().step === 14 && id === 'yard' && !H.busy) setTimeout(function () { if (S().step === 14 && !H.busy) H.run(epilogue); }, 60); return place(id); };
})(window.HD);
