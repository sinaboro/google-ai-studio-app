# 10장. GitHub Pages 로 배포하고 접속해서 실행하기

> **이 장 한눈에** — 할 일: GitHub Pages 를 켜고 deploy.yml 을 만들어 자동 배포한 뒤, 주소로 접속해 실행한다 · 걸리는 시간: 20분 · **다 되면**: https://내아이디.github.io/저장소이름/ 이 PC · 휴대폰에서 열린다

## 개념: push 하면 GitHub 이 알아서 올려 준다

```text
deploy.yml 을 커밋  →  GitHub Actions 가 깨어남  →  [build] npm install · npm run build  →  [deploy] dist 를 Pages 에 올림
                                                                                      ↓
                                                     https://내아이디.github.io/저장소이름/  에서 누구나 접속
```

- **GitHub Pages** : 저장소의 웹 파일을 무료 주소에 띄워 주는 기능
- **GitHub Actions** : 저장소에 커밋이 생기면 정해진 일(설치 · 빌드 · 배포)을 GitHub 컴퓨터가 대신 해 주는 기능. 그 '정해진 일' 이 8장의 `deploy.yml` 입니다.

그래서 이 장의 순서는 ① Pages 를 "Actions 로 배포" 로 켜고 ② `deploy.yml` 을 만들어 커밋하면 ③ 자동으로 배포가 돌고 ④ 주소로 접속하는 것입니다.

## 따라 하기 1: Pages 켜기 (Source: GitHub Actions)

**1단계.** 저장소 위쪽 **Settings** → 왼쪽 아래 **Pages** 를 누릅니다. 처음에는 "GitHub Pages is currently disabled" 이고 Source 가 **Deploy from a branch** 입니다.

![Settings → Pages 처음 화면. Source 가 Deploy from a branch (꺼져 있음)](../images/55_gh_pages_before.jpg)

**2단계.** **Deploy from a branch** 를 눌러 **GitHub Actions** 로 바꿉니다.

![Source 고르기. GitHub Actions — 'Best for using frameworks and customizing your build process'](../images/56_gh_pages_source.jpg)

| 고르기 | 뜻 | 우리 앱에 맞나 |
|---|---|---|
| Deploy from a branch | 저장소 파일을 **그대로** 보여 줌 | 안 맞음. 우리 앱은 React 라 **빌드한 결과(dist)** 를 보여 줘야 한다 |
| **GitHub Actions** | `deploy.yml` 이 빌드한 결과를 보여 줌 | **맞음** |

화면 위에 **"GitHub Pages source saved."** 가 나오면 저장된 것입니다. (따로 Save 버튼이 없습니다.)

## 따라 하기 2: deploy.yml 만들기

9장에서 숨김 파일이라 빠진 `.github/workflows/deploy.yml` 을 GitHub 화면에서 만듭니다.

**3단계.** 같은 Pages 화면의 **"Use a suggested workflow, browse all workflows, or create your own"** 에서 **create your own** 을 누릅니다.

![Source 가 GitHub Actions 로 바뀐 화면. 'create your own' 을 누른다 (Jekyll · Static HTML 은 우리 앱용이 아니다)](../images/57_gh_pages_actions.jpg)

**4단계.** 새 파일 편집 화면이 열립니다. 경로가 이미 `저장소이름 / .github / workflows /` 로 잡혀 있으니, 이름 칸에 **`deploy.yml`** 만 씁니다.

**5단계.** 편집 칸에 미리 들어 있는 예시 글(`# This is a basic workflow ...`)을 **모두 지우고**(`Ctrl` + `A` → `Delete`), 8장의 deploy.yml 내용을 붙여 넣습니다.

- **복사하는 법** : AI Studio 에서 내 앱 → `< >`(Code) → `.github/workflows/deploy.yml` 을 열고, 코드 칸을 한 번 누른 뒤 `Ctrl` + `A` → `Ctrl` + `C`.
- 또는 압축 푼 폴더의 `.github\workflows\deploy.yml` 을 메모장으로 열어 전체 복사.
- GitHub 편집 칸에 `Ctrl` + `V`.

![deploy.yml 을 붙여 넣은 모습. 맨 위 경로가 .github / workflows / deploy.yml 인지 확인하고 Commit changes...](../images/58_gh_new_workflow.jpg)

> **들여쓰기(빈칸)를 고치지 마세요.** YAML 파일은 줄 앞 빈칸 수로 구조를 나눕니다. 손으로 치면 틀리기 쉬우니 반드시 **복사 · 붙여넣기** 합니다. 붙여 넣은 뒤 8장 캡처처럼 `run: npm install --legacy-peer-deps` 줄이 있는지 확인하세요.

**6단계.** 오른쪽 위 **Commit changes...** → 창이 뜨면 메시지를 확인하고(아래 예처럼 써도 되고 GitHub 이 제안한 글도 괜찮음) **Commit directly to the main branch** 가 선택된 채로 **Commit changes** 를 누릅니다.

![커밋 창. 메시지 'Add GitHub Pages deploy workflow', main 에 바로 커밋](../images/59_gh_commit_dialog.jpg)

## 따라 하기 3: 자동 배포 지켜보기

**7단계.** 저장소 위쪽 **Actions** 를 누릅니다. 방금 커밋 이름으로 실행 하나가 생기고 노란 동그라미(실행 중)가 돌고 있습니다. (10초쯤 지나야 나타날 수 있으니 안 보이면 새로 고침)

![Actions 화면. 'Deploy to GitHub Pages #1' 이 In progress](../images/60_gh_actions_running.jpg)

**8단계.** 1분쯤 지나 초록 체크가 되면 실행 이름을 눌러 봅니다. **build → deploy** 두 상자가 모두 초록이고, deploy 상자 아래에 내 사이트 주소가 있습니다. 이 교안에서는 **44초** (build 25초 · deploy 11초) 걸렸습니다.

![배포 성공. Status: Success, build · deploy 모두 초록, deploy 아래에 사이트 주소](../images/61_gh_run_success.jpg)

> 아래 **Annotations** 의 노란 경고(`Node.js 20 is deprecated ...`)는 "GitHub 이 쓰는 부품이 곧 새 버전으로 바뀐다" 는 안내입니다. 초록 체크라면 **무시해도 됩니다.** 빨간 X 가 나오면 부록 A-11 을 보세요.

## 따라 하기 4: 사이트 주소 확인하고 접속하기

**9단계.** **Settings → Pages** 로 다시 가면 맨 위에 **"Your site is live at https://내아이디.github.io/저장소이름/"** 가 생겼습니다. **Visit site** 를 누릅니다.

![Your site is live at ... 와 Visit site 버튼](../images/62_gh_pages_live.jpg)

**10단계.** 내 앱이 인터넷 주소로 열립니다. AI Studio 미리보기와 똑같은 화면이고, 맨 위에 **Gemini API 키** 칸이 있습니다.

![배포된 사이트 https://sinaboro.github.io/yeojeong-note-app/ (교안 작성 때 만든 주소)](../images/63_site_open.jpg)

## 따라 하기 5: 실행하기 (키 넣고 일정 만들기)

**11단계.** 8장에서 만든 **내 API 키**를 맨 위 칸에 붙여 넣습니다. 내 PC 에서 다시 열 때 또 넣기 싫으면 **이 브라우저에 기억** 을 켭니다 (공용 PC 에서는 끔).

**12단계.** 도시 · 기간 · 스타일 · 예산을 고르고 **일정 만들기** 를 누릅니다. 10~30초 뒤 3장 · 4장과 같은 오전 · 오후 · 저녁 카드와 '지도에서 보기' 버튼이 나오면 **배포 완료**입니다.

키가 틀리면 이렇게 나옵니다. 캡처는 일부러 가짜 키를 넣어 찍었고, 이 안내가 나왔다는 것은 배포된 사이트에서도 Google 의 Gemini 서버까지 연결된다는 뜻입니다.

![틀린 키를 넣었을 때. (키 칸은 캡처 도구가 회색으로 가렸다)](../images/64_site_badkey.jpg)

> 이 교안을 만들 때는 진짜 키로 끝까지 해 보지 못했습니다 (가짜 키로 연결까지만 확인). 수업 전에 선생님 키로 한 번 확인하세요.

## 따라 하기 6: 휴대폰으로 접속하기

**13단계.** 휴대폰 브라우저 주소창에 내 사이트 주소(`https://내아이디.github.io/저장소이름/`)를 그대로 칩니다. 카카오톡 '나와의 채팅' 에 주소를 보내 놓고 눌러도 됩니다. 2장 프롬프트의 "휴대폰에서도 보기 좋게" 덕분에 한 줄로 쌓인 화면이 나옵니다.

![휴대폰 폭(375px)에서 본 배포 사이트. 키 칸 · 기억 체크 · 안내 글이 한 줄씩 쌓인다](../images/65_site_mobile.jpg)

친구에게 주소를 알려 줘도 됩니다. 친구는 **자기 API 키**를 넣어야 쓸 수 있고, 친구가 쓰는 횟수는 **친구 키의 한도**에서 빠집니다. 내 키를 친구에게 주지 마세요.

## 앱을 고쳤을 때 다시 배포하기

배포 뒤에 AI Studio 에서 앱을 더 고쳤다면 이렇게 다시 올립니다.

1. AI Studio 에서 수정 요청 → 미리보기로 확인
2. Export → **Download as .zip file** → 압축 풀기
3. GitHub 저장소 → **Add file → Upload files** → 폴더 안의 것들을 다시 끌어다 놓기 (이름이 같은 파일은 **새 내용으로 덮어써짐**) → Commit changes
4. 커밋이 생기면 **Actions 가 저절로 다시 배포**합니다. 1분쯤 뒤 사이트를 새로 고침 (`Ctrl` + `F5`)

> 업로드는 파일을 덮어쓰거나 더할 뿐 **지우지는 않습니다.** AI Studio 에서 지운 파일이 저장소에 남아 빌드를 방해하면, 저장소에서 그 파일을 열고 오른쪽 위 `...` → **Delete file** 로 지웁니다.

## 사이트를 내리고 싶을 때

**Settings → Pages → Unpublish site** 를 누르면 주소가 닫힙니다. 저장소까지 지우려면 **Settings → General** 맨 아래 **Delete this repository** 를 씁니다 (되돌릴 수 없으니 신중하게).

## 확인

- ☐ Settings → Pages 의 Source 가 **GitHub Actions** 다.
- ☐ 저장소에 `.github/workflows/deploy.yml` 이 있다.
- ☐ Actions 의 실행이 초록 체크 (build · deploy 모두)다.
- ☐ `https://내아이디.github.io/저장소이름/` 이 열리고, 내 키로 일정이 만들어진다.
- ☐ 휴대폰에서도 같은 주소가 열린다.

## 확인 문제

1. Pages 의 Source 를 'Deploy from a branch' 가 아니라 'GitHub Actions' 로 고르는 까닭은 무엇인가요?
2. `deploy.yml` 을 손으로 치지 않고 복사 · 붙여넣기 하라는 까닭은 무엇인가요?
3. `deploy.yml` 을 커밋한 뒤 GitHub 안에서 무슨 일이 차례로 일어나나요?
4. 배포된 내 사이트 주소의 모양은 어떻게 되나요?
5. 친구가 내 사이트에서 일정을 만들면 누구의 한도가 쓰이나요?
6. 앱을 고친 뒤 다시 배포하려면 무엇을 하면 되나요?
