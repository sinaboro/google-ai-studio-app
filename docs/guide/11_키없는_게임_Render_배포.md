# 11장. 키 없는 게임 만들어 Render 에 배포하기

## 개념: 실행할 때 AI 를 부르지 않으면 키도 비용도 없다

8~10장의 여행 앱은 방문자가 '일정 만들기' 를 누를 때마다 Gemini 를 불렀습니다. 그래서 **API 키**가 필요했고, 누른 만큼 한도 · 요금이 쓰였습니다. 이번에는 **실행할 때 AI 를 전혀 부르지 않는 게임**을 만듭니다.

| | 여행 일정 앱 (8~10장) | 고양이 게임 (이 장) |
|---|---|---|
| 만들 때 (AI Studio Build) | Gemini 사용 | Gemini 사용 (같음) |
| **쓸 때** (방문자가 누를 때) | **Gemini 호출 → 키 필요 · 토큰 비용** | **호출 없음 → 키 없음 · 비용 0원** |
| 점수 · 게이지 · 그림 | AI 가 매번 새로 지음 | JavaScript 계산 + 미리 그린 SVG 그림 |
| 방문자 | 자기 키를 넣어야 함 | **주소만 열면 바로 플레이** |

이번 장에서는 배포 장소로 **Render** 를 씁니다. Render 의 **Static Site** 는 저장소를 연결하면 빌드(`npm run build`)부터 공개 주소(`https://이름.onrender.com`)까지 한 번에 해 줍니다. 10장의 `deploy.yml` 같은 설정 파일을 만들 필요가 없습니다.

| 순서 | 하는 일 | 어디서 |
|---|---|---|
| 1 | 게임 만들기 · 플레이로 확인 | AI Studio |
| 2 | 안 쓰는 부품 정리 (빌드 오류 막기) | AI Studio |
| 3 | zip 받아 새 저장소에 올리기 (9장과 같음) | GitHub |
| 4 | Static Site 만들고 배포 | Render |
| 5 | 주소로 접속해 PC · 휴대폰에서 플레이 | 브라우저 |

준비물: Google 계정(AI Studio), GitHub 계정, **Render 계정** (render.com 에서 **GitHub 계정으로 가입**하면 가장 간단합니다. 가입과 권한 허락은 본인이 직접 하세요.)

## 따라 하기 1: 게임 만들기

**1단계.** AI Studio → **New app** 에서 아래 프롬프트를 입력합니다. (줄은 `Shift` + `Enter` 로 바꿉니다.)

```text
'집사 몰래 사고 치기' 웹 게임을 만들어 줘. 사용자는 고양이가 되어 집 안에서 사고를 친다.
- 컵을 바닥에 떨어뜨리면 100점, 휴지를 풀어헤치면 200점, 집사의 키보드 위에 올라가면 300점
- 사고를 칠 때마다 '집사의 분노' 게이지가 오르고, 100% 가 되면 게임 종료와 최종 점수, 다시 하기 버튼을 보여 줘
- 집사가 가끔 돌아보는데, 그때 사고를 치다 들키면 고양이가 귀여운 표정을 짓고 분노가 조금 내려간다
- 그림은 SVG 로 직접 그리고, 화면 글자는 모두 한국어, 휴대폰 터치로도 할 수 있게
- Gemini API 나 서버는 쓰지 말고, 브라우저 JavaScript 만으로 동작하게 해 줘. Render 의 Static Site 로 배포할 수 있게 vite.config.ts 의 base 는 './' 로.
```

| 줄 | 무엇 | 왜 |
|---|---|---|
| 1줄 | 게임 이름과 주인공 | 무슨 게임인지 큰 그림 |
| 2줄 | **점수 규칙** (100 · 200 · 300점) | 숫자를 정해 줘야 계산이 정확하다 |
| 3줄 | **끝나는 조건**과 끝난 뒤 화면 | 게임이 끝나지 않거나 다시 하기가 없는 일을 막는다 |
| 4줄 | 재미 장치 (들키면 애교) | 그냥 누르기만 하는 게임이 되지 않게 '긴장' 을 넣는다 |
| 5줄 | `SVG 로 직접 그리고` | 그림 파일을 외부에서 받거나 AI 그림 생성을 쓰지 않게. SVG 는 코드로 그리는 그림이라 파일 안에 들어간다 |
| **6줄** | **`Gemini API 나 서버는 쓰지 말고`** | **가장 중요한 줄.** 빠지면 Gemini 가 'AI 집사 대사' 같은 기능을 스스로 넣어 **키 · 비용이 필요한 게임**이 될 수 있다 |
| 6줄 | `base 는 './'` | 배포 주소에서 그림 · JS 경로를 못 찾아 빈 화면이 되는 일을 막는다 (8장) |

![게임 프롬프트. 맨 아래 'Gemini API 나 서버는 쓰지 말고' 줄이 핵심 (왼쪽 아래 이메일은 가림)](../images/70_game_prompt.jpg)

**2단계.** 보내고 기다립니다. 이 교안에서는 **약 3분**(Ran for 3m 13s) 걸렸습니다. 파일 목록에 `server.ts` 가 **생기지 않는지** 봐 둡니다.

![만드는 중. 파일이 하나씩 생긴다 (vite.config.ts · index.html · src/...)](../images/71_game_generating.jpg)

**3단계.** 완성되면 제목 화면이 나옵니다. Gemini 의 정리 글 첫 줄에 **"서버나 외부 API 없이 브라우저 JavaScript 와 직접 그린 SVG 일러스트만으로 동작"** 이라고 쓰여 있으면 부탁이 잘 들어간 것입니다.

![완성된 제목 화면. 점수 규칙이 정리돼 있고 '게임 시작하기' 버튼이 있다](../images/72_game_title.jpg)

## 따라 하기 2: 미리보기로 플레이해 보기

**4단계.** **게임 시작하기** 를 누르고, 아래 버튼(또는 PC 키보드 `1` · `2` · `3`)으로 사고를 쳐 봅니다.

![플레이 화면. 위쪽 점수와 '집사의 분노' 게이지, 아래 세 버튼(컵 떨어뜨리기 · 휴지 풀기 · 키보드 밟기)](../images/73_game_play.jpg)

- 컵 +100 · 휴지 +200 이 점수에 맞게 더해지는지 (캡처: 300점)
- 한 번 누른 버튼은 잠시 '준비 중' 으로 잠깁니다 (같은 사고를 연달아 못 치게)

**5단계.** 집사가 돌아보면 말풍선이 뜨고 버튼이 **"들켜서 애교 쓰기!"** 로 바뀝니다. 이때 누르면 분노가 내려갑니다.

![집사가 돌아본 순간. '뭐 하는 거야?!' 말풍선, 버튼이 '들켜서 애교 쓰기!' 로 바뀌었다](../images/74_game_caught.jpg)

**6단계.** 분노가 100% 가 되면 게임이 끝나고 최종 점수와 기록이 나옵니다.

![게임 종료 화면. '오늘 간식은 압수다냥!', 최종 1,600점, 사고 횟수 기록, 다시 하기](../images/75_game_over.jpg)

> 최고 기록은 브라우저의 **localStorage**(내 브라우저 안 저장 칸)에 저장됩니다. 서버가 없어서 다른 사람과 순위를 겨루지는 못합니다. 순위판을 원하면 서버 · 데이터베이스가 필요해 이 장의 범위를 넘습니다.

## 따라 하기 3: 키를 쓰지 않는지 확인하고 부품 정리하기

**7단계.** `< >`(Code) 를 눌러 파일 목록을 봅니다. **`server.ts` 가 없고**, 화면 파일(components · types · utils)만 있습니다.

![게임의 파일 목록. server.ts 가 없다](../images/76_game_code.jpg)

그런데 **`package.json`** 을 열어 보면 AI Studio 의 기본 틀에 들어 있던 부품이 남아 있습니다.

```javascript
"dependencies": {
  "@google/genai": "^2.4.0",     // Gemini 를 부르는 부품 — 이 게임은 코드에서 쓰지 않음 (그래서 비용은 없음)
  "express": "^4.21.2",          // 서버 부품 — 쓰지 않음
  "dotenv": "^17.2.3",           // .env 읽는 부품 — 쓰지 않음
  ...
},
"devDependencies": {
  "esbuild": "^0.25.0",          // ← 이 버전이 vite 8 과 맞지 않아 npm install 이 ERESOLVE 로 멈춘다 (교안 작성 때 실제로 확인)
  "tsx": "^4.21.0",              // 서버 실행 부품 — 쓰지 않음
  ...
}
```

이 교안을 만들 때 이대로 내려받아 `npm install` 을 해 보니 **`ERESOLVE` 오류로 멈췄습니다.** Render 도 같은 명령으로 빌드하므로 그대로 올리면 배포가 실패합니다. 그래서 올리기 전에 정리합니다.

**8단계.** 채팅 칸에 보냅니다.

```text
배포할 때 npm install 이 부품 버전 충돌(ERESOLVE)로 멈추지 않게 package.json 을 정리해 줘. 이 게임은 Gemini 와 서버를 쓰지 않으니 @google/genai, express, dotenv, tsx, esbuild, @types/express 를 지워 줘. .env.example 도 필요 없으면 지워 줘.
```

| 부분 | 왜 |
|---|---|
| `ERESOLVE ... 멈추지 않게` | 무엇이 문제인지 알려 주면 Gemini 가 원인을 정확히 고친다 |
| `@google/genai ... 지워 줘` | 안 쓰는 Gemini 부품을 아예 빼면, 나중에 실수로 AI 기능이 들어가 키가 필요해지는 일도 줄어든다 |
| `.env.example 도` | 키 견본 파일이 남아 있으면 "키가 필요한가?" 하고 헷갈리기 때문 |

![부품 정리 요청. 왼쪽 파일 목록의 package.json 이 고칠 대상](../images/77_game_fix_request.jpg)

![정리 완료 (24초). Edited 1 file — package.json. Gemini 가 npm install · 빌드 · 타입 검사까지 통과했다고 알려 준다](../images/78_game_fix_done.jpg)

> 이 교안을 만들 때 정리된 코드를 내려받아 **아무 옵션 없는 `npm install` → `npm run build`** 로 직접 빌드해 보았고, 오류 없이 `dist` 폴더가 만들어졌습니다. 그래서 Render 에는 `--legacy-peer-deps` 없이 기본 명령을 씁니다.

## 따라 하기 4: zip 받아 GitHub 저장소에 올리기

9장과 같은 방법입니다. 이번 게임은 `.github` 폴더가 필요 없어서 더 간단합니다.

**9단계.** Code → **Export → Download as .zip file** → 내려받은 zip 을 **모두 압축 풀기**.

**10단계.** github.com → **New repository** 에서 이름 `cat-mischief-game`(영어 소문자 · 하이픈), Description 을 넣고, **Public · README Off** 로 **Create repository**.

![새 저장소 cat-mischief-game 만들기 (설정은 9장과 같다)](../images/80_game_new_repo.jpg)

**11단계.** 빈 저장소 화면 → **uploading an existing file** → 압축 푼 **폴더 안의 것들**을 끌어다 놓고 → **Commit changes**. (`.gitignore` 가 'hidden' 으로 빠져도 괜찮습니다.)

![올라간 게임 파일. src 와 package.json · vite.config.ts 가 저장소 맨 위에 바로 있다](../images/81_game_repo.jpg)

> 저장소 README 에 'GEMINI_API_KEY 를 설정하라' 는 문장이 보일 수 있습니다. AI Studio 기본 틀의 안내문이라 이 게임과는 관계없습니다. 신경 쓰이면 저장소에서 README.md 를 열어 연필 아이콘으로 고치면 됩니다.

## 따라 하기 5: Render 에 Static Site 만들기

**12단계.** dashboard.render.com 에 로그인합니다. 처음이면 **GitHub 로 가입(Sign up with GitHub)** 을 고르고, Render 가 내 GitHub 저장소를 읽도록 **권한을 허락(Authorize)** 합니다. 오른쪽 위 **+ New** 를 누릅니다.

![Render 대시보드. 오른쪽 위 + New (왼쪽 위 작업 공간 이름은 가림)](../images/82_render_dashboard.jpg)

**13단계.** 메뉴에서 **Static Site** 를 고릅니다.

![New 메뉴. Static Site 를 고른다](../images/83_render_new_menu.jpg)

| 메뉴 | 뜻 | 이 게임에 |
|---|---|---|
| **Static Site** | 빌드한 HTML · JS · 그림만 올림. **서버가 없음** | **맞음** (키 · 서버 없는 게임) |
| Web Service | 서버 프로그램을 계속 돌림 (예: FastAPI · Express) | 서버가 필요한 앱용. 무료 플랜은 오래 안 쓰면 잠들어 첫 접속이 느리다 |

**14단계.** **Source Code → Git Provider** 목록에서 `내아이디 / cat-mischief-game` 을 누릅니다.

![저장소 고르기. 방금 만든 cat-mischief-game 이 맨 위에 있다](../images/84_render_pick_repo.jpg)

> **목록에 저장소가 안 보이면** : 오른쪽 **Credentials** 를 눌러 GitHub 를 연결하거나, GitHub 쪽 Render 앱 설정에서 이 저장소 접근을 허락해야 합니다 (처음 연결할 때 'Only select repositories' 를 골랐다면 새 저장소를 추가). 이 교안을 만든 계정은 이미 연결되어 있어서 **첫 연결 화면은 캡처하지 못했습니다.**

**15단계.** 설정 화면이 나옵니다. Name · Branch 는 그대로 두고, **Build Command** 를 고칩니다.

![설정 화면 위쪽. Name 은 주소가 되고, Branch 는 main. Build Command 에 yarn 명령이 미리 들어 있다](../images/85_render_form_top.jpg)

**16단계.** 아래 두 칸을 이렇게 채웁니다.

![Build Command 와 Publish Directory 를 채운 모습](../images/86_render_build_settings.jpg)

| 칸 | 넣을 값 | 왜 |
|---|---|---|
| Name | `cat-mischief-game` (자동) | 사이트 주소가 `https://cat-mischief-game.onrender.com` 이 된다. 이미 누가 쓰는 이름이면 뒤에 글자가 붙는다 |
| Branch | `main` | 이 가지(branch)에 커밋이 생길 때마다 다시 배포 |
| **Build Command** | **`npm install && npm run build`** | Render 가 미리 넣어 둔 `yarn install && yarn build` 는 **지우고** 바꾼다. 이 프로젝트는 npm 용 `package.json` 이라 npm 으로 맞춘다. `&&` 는 "앞 명령이 성공하면 뒤 명령을 실행" |
| **Publish Directory** | **`dist`** | `npm run build`(vite)가 결과를 `dist` 폴더에 만든다. 이 폴더만 인터넷에 올린다 |

**17단계.** 아래로 내리면 **Environment Variables(환경 변수)** 칸이 있습니다. API 키 같은 비밀 값을 넣는 곳인데, **이 게임은 키가 필요 없으니 비워 둡니다.** 맨 아래 **Deploy Static Site** 를 누릅니다.

![Environment Variables 는 비워 두고 Deploy Static Site](../images/87_render_deploy_btn.jpg)

> 이 교안을 만들 때 Static Site 를 만들며 **요금제를 고르는 화면이나 결제 정보 입력은 나오지 않았습니다.** Static Site 의 무료 사용 범위(전송량 등)는 Render 의 요금 안내 페이지에서 확인하세요.

## 따라 하기 6: 배포 지켜보고 주소 확인하기

**18단계.** 배포 화면으로 바뀌고 STATUS 가 **Building...** 입니다. 아래 로그 칸에 `npm install` · `vite build` 가 흘러갑니다.

![배포 시작. STATUS: Building, TRIGGER: First Deploy](../images/88_render_building.jpg)

**19단계.** 이 교안에서는 **23초** 만에 **Deploy succeeded | Live** 가 되었고, 로그 끝에 **"Your site is live"** 가 나왔습니다.

![배포 성공. Deploy succeeded, 로그 끝 'Your site is live'](../images/89_render_live_log.jpg)

> 로그의 노란 경고(`Your Vite config uses features that are unsupported by configLoader: 'native'...`)는 "vite 설정 파일의 쓰는 방식이 다음 버전에서 바뀐다" 는 안내입니다. 배포가 성공했다면 **무시해도 됩니다.**

**20단계.** 왼쪽 위 서비스 이름(`cat-mischief-game`)을 누르면 서비스 첫 화면에 **사이트 주소**가 있습니다.

![서비스 화면. 저장소 · main · Live 표시와 사이트 주소 https://cat-mischief-game.onrender.com](../images/90_render_service.jpg)

## 따라 하기 7: 접속해서 플레이하기 (PC · 휴대폰)

**21단계.** 주소를 누르면 게임이 열립니다. **키를 넣는 칸이 없고**, 바로 **게임 시작하기** 를 누르면 됩니다.

![배포된 게임 https://cat-mischief-game.onrender.com (교안 작성 때 만든 주소)](../images/91_site_game_title.jpg)

![배포된 사이트에서 플레이. 키보드 1 · 3 으로 400점](../images/92_site_game_play.jpg)

> **정말 Gemini 를 안 부르는지 확인한 방법** : 이 교안을 만들 때 배포된 게임을 하면서 브라우저가 보내는 요청(네트워크)을 기록했더니, 글꼴 파일 하나(`fonts.gstatic.com`)만 받고 **Gemini 서버로 가는 요청은 하나도 없었습니다.** (`F12` → Network 탭에서 직접 볼 수 있습니다.)

**22단계.** 휴대폰 주소창에 같은 주소를 칩니다. 카카오톡 '나와의 채팅' 에 주소를 보내 두면 편합니다. 아래 버튼을 터치해 플레이합니다.

![휴대폰 폭에서 본 게임. 위 점수 · 분노 게이지, 가운데 방 그림, 아래 버튼 세 개](../images/93_site_game_mobile.jpg)

> 휴대폰 세로 화면에서는 방 그림이 작게 보입니다 (가로로 긴 그림이라). 더 크게 하고 싶으면 AI Studio 에 **"휴대폰 세로 화면에서는 방 그림을 화면 폭에 꽉 차게 키우고 버튼을 크게 해 줘"** 처럼 부탁한 뒤 다시 올리면 됩니다.

친구에게 주소를 보내 주면 **키 없이, 비용 없이** 바로 할 수 있습니다.

## 게임을 고쳤을 때 다시 배포하기

1. AI Studio 에서 수정 요청 → 미리보기로 플레이 확인
2. Export → **Download as .zip file** → 압축 풀기
3. GitHub 저장소 → **Add file → Upload files** → 폴더 안의 것들을 다시 끌어다 놓기 → Commit changes
4. Render 가 main 의 새 커밋을 보고 **자동으로 다시 배포**합니다 (Auto-Deploy). 30초쯤 뒤 사이트를 새로 고침

> 자동 배포가 안 되면 Render 서비스 화면 오른쪽 위 **Manual Deploy → Deploy latest commit** 을 누릅니다.

## 키가 다시 필요해지는 경우 (주의)

나중에 아래 같은 기능을 부탁하면 다시 Gemini 를 부르는 구조가 되어, 키와 비용이 필요해집니다.

- "집사의 잔소리 대사를 AI 가 매번 새로 만들어 줘"
- "AI 집사가 고양이를 쫓아다니게 해 줘" (AI 판단)
- "게임 중에 새 그림을 그려 줘"

대사는 **미리 20~30개 써 두고 무작위로 고르게** 하면 비용 없이 비슷한 재미를 낼 수 있습니다. 부탁할 때 **"Gemini API 는 쓰지 말고"** 를 꼭 붙이세요.

## 확인

- ☐ 코드에 `server.ts` 가 없고, `package.json` 에 `@google/genai` · `esbuild` 가 없다.
- ☐ GitHub 저장소 맨 위에 `package.json` · `src` 가 있다.
- ☐ Render 가 **Static Site** 이고, Build Command 는 `npm install && npm run build`, Publish Directory 는 `dist` 다.
- ☐ `https://이름.onrender.com` 에서 키 없이 바로 플레이된다.
- ☐ 휴대폰에서도 열린다.

## 확인 문제

1. 이 게임은 배포해도 키와 토큰 비용이 생기지 않습니다. 까닭은 무엇인가요?
2. 프롬프트의 "Gemini API 나 서버는 쓰지 말고" 를 빼면 어떤 일이 생길 수 있나요?
3. 코드에서 Gemini 를 쓰지 않는데도 `package.json` 의 부품을 정리한 까닭은 무엇인가요?
4. Render 에서 Web Service 가 아니라 Static Site 를 고른 까닭은 무엇인가요?
5. Build Command 와 Publish Directory 에 각각 무엇을 넣었고, 왜 그런가요?
6. 게임을 고친 뒤 다시 배포하려면 어떻게 하나요?
