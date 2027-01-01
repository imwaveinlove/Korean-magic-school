# 캐릭터 도트 안내

`js/person.js` 하나가 사람, 새끼 신수, 해치를 모두 그립니다. 그림 파일은 없습니다.

## 크기

- 화폭 56×58, 발밑 기준점 (28, 54). 학생 키 37점, 어른(도포) 39점
- 눈은 3×4점이고 28번째 줄에서 시작합니다. 눈·입·깃·노리개는 점을 하나씩 찍습니다.

## 그리는 차례

1. `part()`로 몸의 부위를 아래층부터 쌓습니다. 점마다 재질, 면 방향, 층 번호가 남습니다.
2. `dot()`로 눈과 깃을 찍고, `fold()`로 옷 주름과 머릿결을 넣습니다.
3. `ink()`가 면 방향으로 다섯 단계 색을 고르고, 층이 겹친 자리의 그늘과 바깥 선을 그립니다. 빛은 늘 왼쪽 위에서 옵니다. 오른쪽 모습은 뒤집은 다음 칠하므로 빛이 따라 뒤집히지 않습니다.

## 부르기

```js
var ch = HD.makePerson({ house: 'cheong', bottom: 'skirt', hairStyle: 'part28', hairLen: 'long', hairTie: 'braid' });
var img = HD.person(ch, { view: 'l', act: 'walk', i: 2, face: 'happy' });
ctx.drawImage(img, x - img.ax, y - img.ay + 1);
```

| 값 | 고를 수 있는 것 |
|---|---|
| `view` | f 앞 · b 뒤 · l 왼쪽 · r 오른쪽 |
| `act` (장 수) | idle 4 · walk 6 · cast 2 · dash 1 · hurt 1 |
| `face` | o · blink · flat · happy · hot · m |
| `hairStyle` | trident · part55 · part28 · twoblock · slick |
| `hairLen` | short · bob · long |
| `hairTie` | 없음 · braid · ponyHi · ponyLo · tailUp · tailDown · side · sideMini |
| `bottom` | skirt 치마 · baji 바지 · dopo 도포 |
| `lit` | `HD.litFrom(dx, dy, 세기, 색)` 등불이 있는 쪽 |

새끼 신수와 해치는 `HD.beast('cheong' | 'ju' | 'baek' | 'hyeon' | 'haechi', 장)`으로 부릅니다.

## 지킬 것

- 걷는 장은 시간이 아니라 옮긴 거리(5.5점에 한 장)로 넘깁니다. 벽에 막히면 걸음도 멈춥니다.
- 머리끝, 치마, 노리개는 `sway`만큼 한 덩어리로 늦게 따라옵니다.
- 새 모양을 넣으면 네 방향, 걷는 여섯 장, 낮과 밤을 실제 크기로 확인합니다.
