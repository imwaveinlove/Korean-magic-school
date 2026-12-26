# 서천학당 · 낮과 밤의 이야기 외전

2030년 종로, 사방신을 따르는 아이들의 마법학교를 돌아다니는 도트 RPG입니다. 이야기는 DayNightStory의 세계관을, 캐릭터 도트는 honyang-spa-land의 도트 키트를 씁니다.

## 실행

빌드가 없는 정적 사이트입니다.

```bash
python3 -m http.server 8000   # http://localhost:8000
```

## 조작

| 동작 | 키보드 | 휴대폰 |
|---|---|---|
| 이동 | 방향키 · WASD | 왼쪽 원 |
| 말 걸기 · 술법 | 스페이스 (술법만 쓸 때는 J) | 큰 단추 |
| 오행 고르기 | 1~5 | 아래 막대 |
| 권능 | K | 권능 |
| 재빠른 걸음 | Shift · L | 걸음 |
| 기력환 / 수첩 | H / I · Esc | 수첩 |

## 파일

| 파일 | 내용 |
|---|---|
| `js/vendor/jj-sprite.js` | 도트 키트 원본. **고치지 않는다** |
| `js/hanbok.js` | 키트가 그린 머리·얼굴 위에 검은 한복을 덧그린다. 네 진영의 색, 깃, 노리개, 치마·바지 |
| `js/cast.js` | 등장인물의 생김새 |
| `js/art.js` · `js/scenery.js` | 기와집·소품 도트 / 사계절 나무, 바닥 결, 계절·실내 소품 |
| `js/maps.js` | 지도와 기숙사 가구. 마당은 동 봄 · 남 여름 · 서 가을 · 북 겨울 |
| `js/bgm.js` | 장면별 배경 음악 표 |
| `js/story.js` | 이야기 단계, 대사, 인물 배치 |
| `js/battle.js` · `js/minigames.js` | 전투 / 부적·약재 수업 |
| `js/ui.js` · `js/main.js` | 대화창·가게·거울 / 조작·그리기·저장 |

서버와 DB는 없습니다. 기록은 브라우저의 localStorage(`seocheon-hakdang-v1`)에 저장되어, 기기·브라우저·주소가 바뀌면 이어지지 않습니다.

## 배포 (Vercel)

저장소를 가져오고 Framework Preset은 Other, 빌드 명령과 출력 폴더는 비워 둡니다. 환경변수도 없습니다. 보안 헤더와 캐시는 `vercel.json`, 배포에서 뺄 파일은 `.vercelignore`에 있습니다. `assets/`의 파일은 하루 동안 캐시되므로 내용을 바꿀 때는 파일 이름도 바꿉니다.

음악 프롬프트는 `docs/music-prompts.md`에 있습니다.

## 도트 키트 갱신

honyang-spa-land의 `sprite-kit/dist/`에서 두 파일만 다시 복사합니다.

```bash
cp ../honyang-spa-land/sprite-kit/dist/jj-sprite.js js/vendor/
cp ../honyang-spa-land/sprite-kit/dist/version.json js/vendor/jj-sprite.version.json
```

`hanbok.js`는 키트의 `JJ._grid`(글자 격자)로 머리카락 자리를 찾고, 몸이 15번째 줄부터 시작한다고 봅니다. 원본에서 몸의 위치가 바뀌면 `hanbok.js`의 `TOP`·`LOW` 자리를 맞춰야 합니다.

## 세계관에서 가져온 것과 새로 지은 것

- DayNightStory에서: 사방신과 권능, 오행 상생·상극, 土의 자리, 권속·각성, 괴이 등급, 손유민·서태현·박무진·이정·백란·류재헌·사계
- 이 게임에서: 서천학당이라는 학교, 학생 윤새솔·강하루·차단비·문이안, 서가온과 우물 이야기, 해치, 도깨비 두억, 새끼 신수

## 출처

- 휘장·사방신 그림·배경 음악: DayNightStory
- 글꼴: [Galmuri](https://github.com/quiple/galmuri) (SIL OFL 1.1, `assets/font/Galmuri-LICENSE.txt`)
