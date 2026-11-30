# 5장. Render 로 배포하고 휴대폰으로 열기

> **이 장 한눈에** — 할 일: Render 에 Static Site 를 만들어 내 앱의 인터넷 주소를 얻는다 · 걸리는 시간: 20분 (주소가 열리기까지 몇 분 기다릴 수 있음) · **다 되면**: `https://lunch-roulette-○○○○.onrender.com` 을 휴대폰으로 열어 룰렛을 돌린다

## 생각해 보기: Render 가 해 주는 일

GitHub 저장소에는 앱의 **재료(코드)** 가 들어 있습니다. 브라우저가 바로 열 수 있는 **완성품**으로 만드는 일을 **빌드(build)** 라고 합니다. Render 는 이 일을 대신 해 줍니다.

1. GitHub 저장소에서 파일을 가져온다
2. **빌드**한다 (`npm install && npm run build` → 완성품이 `dist` 폴더에 생김)
3. `dist` 폴더를 인터넷 주소(`https://이름.onrender.com`)에 올린다

우리는 Render 에게 **"어느 저장소를, 어떤 명령으로 빌드해서, 어느 폴더를 올릴지"** 만 알려 주면 됩니다.

## 따라 하기 1: Render 가입 · 로그인

**1단계.** **render.com** 에 들어가 오른쪽 위 **Get Started** (또는 Sign In)를 누르고, **GitHub 로 가입(GitHub)** 을 고릅니다. GitHub 화면에서 Render 에 **권한을 허락(Authorize)** 하는 창이 나오면 내용을 읽고 **본인이 직접** 누릅니다.

> 이 교안을 만든 계정은 이미 Render 와 GitHub 가 연결되어 있어서, **처음 가입 · 권한 허락 화면은 캡처하지 못했습니다.** 화면에 나오는 안내를 따라가면 됩니다. 가입할 때 카드 정보는 넣지 않습니다.

**2단계.** 가입하면 **대시보드**(Dashboard)가 나옵니다. 오른쪽 위 **+ New** 를 누릅니다.

![Render 대시보드. 오른쪽 위 + New 를 누른다 (왼쪽 위 작업 공간 이름은 가림)](../images/r25_render_dashboard.jpg)

**3단계.** 메뉴 맨 위 **Static Site** 를 고릅니다.

![New 메뉴. 맨 위 Static Site](../images/r26_render_new_menu.jpg)

| 메뉴 | 뜻 | 우리 앱에 |
|---|---|---|
| **Static Site** | 완성된 HTML · 그림 · JS 파일만 올린다. **서버 없음 · 무료** | **맞음** (키 · 서버 없는 앱) |
| Web Service | 서버 프로그램을 계속 켜 둔다 | 서버가 있는 앱용. 이 교안에서는 쓰지 않음 |

## 따라 하기 2: 저장소 고르고 설정하기

**4단계.** **Git Provider** 목록에서 `내아이디 / lunch-roulette` 를 누릅니다. 방금 만든 저장소라 맨 위에 있습니다.

![저장소 고르기. 맨 위 lunch-roulette (seconds ago = 방금)](../images/r27_render_pick_repo.jpg)

> **목록에 저장소가 없으면** : 오른쪽 **Credentials** 를 눌러 GitHub 를 연결하거나, 처음 연결할 때 'Only select repositories(고른 저장소만)' 를 골랐다면 새 저장소도 허락해 주어야 합니다.

**5단계.** 설정 화면이 나옵니다. 위쪽 **Name**(이름)과 **Branch**(main)는 그대로 둡니다.

![설정 화면 위쪽. Name 은 lunch-roulette, Branch 는 main, Build Command 는 이미 채워져 있다](../images/r28_render_form_top.jpg)

**6단계.** 아래 두 칸을 확인하고 채웁니다. **Publish Directory** 에 `dist` 를 칩니다.

![Build Command 와 Publish Directory](../images/r29_render_build_settings.jpg)

| 칸 | 넣을 값 | 쉬운 뜻 |
|---|---|---|
| Name | `lunch-roulette` (자동) | 주소 앞부분이 된다 |
| Branch | `main` (자동) | 저장소의 어느 가지를 쓸지. 그대로 |
| **Build Command** | **`npm install && npm run build`** | "부품을 받고(install), 완성품을 만들어라(build)". 이 교안에서는 **저절로 채워져** 있었다. 다른 글(예: `yarn ...`)이 들어 있으면 지우고 이 글로 바꾼다 |
| **Publish Directory** | **`dist`** | 완성품이 생기는 폴더 이름. **비어 있으니 꼭 쳐 넣는다** |

**7단계.** 아래로 내리면 **Environment Variables**(환경 변수) 칸이 있습니다. API 키 같은 비밀 값을 넣는 곳인데, **우리 앱은 키가 없으니 비워 둡니다.** 맨 아래 **Deploy Static Site** 를 누릅니다.

![환경 변수는 비워 두고 맨 아래 Deploy Static Site](../images/r30_render_deploy_btn.jpg)

> 이 교안을 만들 때 Static Site 를 만들며 **요금제 고르기나 카드 입력 화면은 나오지 않았습니다.**

## 따라 하기 3: 배포 지켜보기

**8단계.** 화면이 바뀌고 STATUS 가 **Building...**(빌드하는 중)이 됩니다. 아래 검은 글씨 칸(로그)에 Render 가 하는 일이 흘러갑니다.

![빌드 시작. STATUS: Building, TRIGGER: First Deploy(첫 배포)](../images/r31_render_building.jpg)

**9단계.** 로그 끝에 **"Your site is live 🎉"**(사이트가 열렸습니다) 가 나오고, STATUS 가 **Deploy succeeded | Live** 로 바뀌면 성공입니다. 이 교안에서는 **18.6초** 걸렸습니다.

![배포 성공. STATUS: Deploy succeeded | Live, 로그 끝 'Your site is live'](../images/r32_render_live_log.jpg)

> 로그 중간의 노란 경고(`Your Vite config uses features ...`)는 "다음 버전에서 설정 방식이 바뀐다" 는 안내일 뿐입니다. **배포가 성공했으면 무시해도 됩니다.**
>
> STATUS 가 계속 Building... 으로 멈춰 보이면 페이지를 **새로 고침(F5)** 해 보세요. 화면만 늦게 바뀌는 경우가 있습니다.

## 따라 하기 4: 내 주소 찾아서 열기

**10단계.** 왼쪽 위 서비스 이름(**lunch-roulette**)을 누르면 서비스 첫 화면에 **보라색 주소**가 있습니다.

![서비스 첫 화면. 보라색 주소 https://lunch-roulette-ccyq.onrender.com 과 초록 Live](../images/r33_render_service.jpg)

> **주소 끝에 이상한 글자가 붙었어요 (`-ccyq`)** : 이름 `lunch-roulette` 을 이미 다른 사람이 써서, Render 가 뒤에 글자를 붙여 겹치지 않게 한 것입니다. 정상입니다. 여러분 주소는 다른 글자일 수 있습니다.

**11단계.** 주소를 누릅니다. 내 룰렛이 인터넷에 열렸습니다! **키를 넣는 칸도 없고, 바로 돌릴 수 있습니다.**

![배포된 룰렛 https://lunch-roulette-ccyq.onrender.com (교안 작성 때 만든 주소)](../images/r34_site_open.jpg)

> **"Not Found" 나 빈 화면이 나와요** : 이 교안을 만들 때 **첫 배포 직후 약 5분 동안은 Not Found** 가 나오다가 그 뒤에 열렸습니다. 새 주소가 인터넷에 퍼지는 데 시간이 걸리기 때문입니다. **5분쯤 기다렸다가 새로 고침**해 보세요. 10분이 지나도 안 되면 부록 A-7 을 보세요.

**12단계.** 간식 탭으로 바꿔 돌려 봅니다. AI Studio 미리보기와 똑같이 움직입니다.

![배포된 사이트에서 간식 탭을 돌린 결과 "오늘 간식은 와플!"](../images/r35_site_snack.jpg)

> **정말 Gemini 를 안 부를까?** 이 교안을 만들 때 배포된 룰렛을 열고 돌리며 브라우저가 주고받는 요청을 모두 기록해 보았습니다. 사이트 파일과 **글꼴 파일(fonts.googleapis.com · fonts.gstatic.com)** 만 받았고, **Gemini 로 가는 요청은 하나도 없었습니다.** 그래서 몇 명이 써도 키도, 비용도 필요 없습니다.

## 따라 하기 5: 휴대폰으로 열기 · 친구에게 보내기

**13단계.** 주소를 휴대폰으로 보냅니다. 카카오톡 **'나와의 채팅'** 에 주소를 붙여 보내 두면 편합니다. 휴대폰에서 주소를 누르면 화면 폭에 맞춰 룰렛이 세로로 놓입니다.

![휴대폰 폭에서 본 룰렛. 위에 탭, 가운데 룰렛, 아래 돌리기 버튼](../images/r36_site_mobile.jpg)

> 바꾼 메뉴 · 최근 기록은 **각자의 브라우저에만** 저장됩니다. 내가 PC 에서 마라탕을 넣어도 친구 휴대폰 룰렛에는 생기지 않습니다. (서버가 없어서 서로 나눠 쓰는 저장소가 없기 때문)

## 앱을 고친 뒤 다시 배포하려면

1. AI Studio 에서 고친다 (3장처럼 대화로)
2. Export → **Download as .zip file** → 새 zip 압축 풀기 (파일 이름 끝 `(1)` 이 붙은 **가장 새 파일**인지 확인)
3. GitHub 저장소 → **Add file → Upload files** → 폴더 안의 것들을 끌어다 놓기 → **Commit changes** (이름이 같은 파일은 새 것으로 바뀝니다)
4. Render 가 새 커밋을 보고 **저절로 다시 배포**합니다 (TRIGGER 가 **Auto-Deploy** 로 표시). 몇십 초 뒤 사이트에서 `Ctrl` + `F5` 로 새로 고침

7장에서 고양이 게임으로 이 과정을 직접 해 봅니다.

## 무료 Static Site 에 대해

- 이 교안을 만들 때 Static Site 는 **요금 없이** 만들어졌고, 카드 정보를 묻지 않았습니다. 무료로 쓸 수 있는 범위(전송량 등)는 Render 의 요금 안내 페이지에서 확인하세요.
- 다 쓴 사이트는 서비스 화면 **Settings → 맨 아래 Delete** 로 지울 수 있습니다.

## 확인

- ☐ Render 서비스가 **Static Site** 이고 STATUS 가 Live 다.
- ☐ Build Command 는 `npm install && npm run build`, Publish Directory 는 `dist` 다.
- ☐ 내 `onrender.com` 주소에서 키 없이 룰렛이 돈다.
- ☐ 휴대폰에서도 열린다.

## 확인 문제

1. Render 가 해 주는 세 가지 일은 무엇인가요?
2. Publish Directory 에 `dist` 를 넣는 까닭은 무엇인가요?
3. Environment Variables(환경 변수) 칸을 비워 두어도 되는 까닭은 무엇인가요?
4. 배포 직후 주소가 Not Found 이면 먼저 어떻게 하나요?
5. 내가 바꾼 메뉴가 친구 휴대폰에는 보이지 않는 까닭은 무엇인가요?
