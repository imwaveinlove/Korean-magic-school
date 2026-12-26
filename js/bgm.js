/* 장면별 배경 음악. 새 곡은 assets/bgm/ 에 mp3 로 넣고, 오른쪽 이름만 파일 이름(확장자 빼고)으로 바꾼다. */
(function (H) {
  'use strict';
  H.BGM = {
    title: 'sasingye',     // 입학 원서
    alley: 'sasingye',     // 종로 뒷골목
    yard: 'ilsang',        // 학당의 낮
    indoor: 'ilsang',      // 부적당 · 약방 · 식당 · 기숙사
    library: 'ilsang',     // 서고
    night: 'sasingye',     // 학당의 밤
    hill: 'ilsang',        // 뒷산 (낮)
    hillnight: 'sasingye', // 뒷산 (밤)
    boss: 'sasingye'       // 우물 밑
  };
  H.bgmKey = function (map, night) {
    if (map === 'alley') return 'alley'; if (map === 'under') return 'boss';
    if (map === 'hill') return night ? 'hillnight' : 'hill';
    if (night) return 'night'; if (map === 'yard') return 'yard';
    return map === 'library' ? 'library' : 'indoor';
  };
})(window.HD);
