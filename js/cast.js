/* 등장인물. canon: DayNightStory 의 인물 / 나머지는 이 게임에서 새로 지은 인물 */
(function (H) {
  'use strict';
  var C = {
    // ── DayNightStory 의 본부 사람들 (학당에 파견 나옴) ──
    '손유민': { bust: 'm', role: '청룡 훈장 · 3품 야차', house: 'cheong', bottom: 'dopo', hair: '#e8c874', eyeL: '#3f7fd9', hairStyle: 'part28', eyepatch: 'black' },
    '서태현': { bust: 'm', scar: 1, role: '주작 훈장 · 2품 야차', house: 'ju', bottom: 'dopo', hair: '#6b4428', eyeL: '#e8b62a', hairStyle: 'trident' },
    '박무진': { bust: 'm', beard: 1, role: '백호 훈장 · 2품 야차', house: 'baek', bottom: 'dopo', hair: '#9b9ca3', eyeL: '#4fae8a', hairStyle: 'part28' },
    '이정': { bust: 'm', role: '현무 훈장 · 1품 야차', house: 'hyeon', bottom: 'dopo', hair: '#d9dbe4', eyeL: '#d8443a', hairStyle: 'part55', glasses: 'round', glassColor: '#c9ccd2' },
    '백란': { bust: 'm', role: '약방지기 · 2품 약사', house: 'baek', bottom: 'dopo', hair: '#f3e7c4', eyeL: '#b9a04a', hairStyle: 'part55', hairLen: 'long' },
    '류재헌': { bust: 'm', role: '식당 담당 · 3품 사자', house: 'baek', bottom: 'dopo', hair: '#2b2321', eyeL: '#4fae8a', hairStyle: 'slick', glasses: 'square', glassColor: '#c9ccd2' },
    '사계': { bust: 'm', role: '서고지기 · 2품 사자', house: 'hyeon', bottom: 'dopo', hair: '#25222c', eyeL: '#3f7fd9', hairStyle: 'part28', hairLen: 'bob' },
    // ── 학당의 학생들 (새 인물) ──
    '윤새솔': { role: '청룡재 견습', house: 'cheong', gender: 'f', bottom: 'baji', accent: 'both', norigae: 'nabi', hair: '#5b3a24', eyeL: '#4fae8a', hairStyle: 'trident', hairLen: 'short', hairTie: 'ponyHi' },
    '강하루': { role: '주작재 견습', house: 'ju', gender: 'm', bottom: 'skirt', accent: 'both', norigae: 'maedeup', hair: '#dcb990', eyeL: '#d8743a', hairStyle: 'part55' },
    '차단비': { role: '백호재 견습', house: 'baek', gender: 'f', bottom: 'baji', accent: 'collar', hair: '#2b2321', eyeL: '#9097a0', hairStyle: 'part28', hairLen: 'bob' },
    '문이안': { role: '현무재 견습', house: 'hyeon', gender: 'm', bottom: 'skirt', accent: 'norigae', norigae: 'bakjwi', hair: '#4a4468', eyeL: '#9a6ad8', hairStyle: 'trident', hairLen: 'bob', glasses: 'round', glassColor: '#d4a44a' },
    '두억': { bust: 'm', role: '도깨비 보부상', house: 'cheong', bottom: 'baji', accent: 'collar', hair: '#c0563a', eyeL: '#e8b62a', skin: '#f0b48c', hairStyle: 'twoblock', extra: 'horn', uniform: '#6b4a35' },
    '서가온': { role: '첫 번째 출석부의 학생', gender: 'n', bottom: 'skirt', accent: 'collar', hair: '#3b2a22', eyeL: '#e8b62a', hairStyle: 'trident', hairLen: 'long', hairTie: 'braid', house: '' }
  };
  H.CAST = {};
  Object.keys(C).forEach(function (n) { var p = H.makePerson(C[n]); p.name = n; p.role = C[n].role; H.CAST[n] = p; });
  H.ROLE = { '해치': '학당 문지기 신령', '???': '이름을 잃은 학생', '우물의 목소리': '3급 괴이 · 화(禍)' };
})(window.HD);
