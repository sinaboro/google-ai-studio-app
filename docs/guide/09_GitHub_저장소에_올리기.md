# 9장. 내 GitHub 저장소에 올리기

> **이 장 한눈에** — 할 일: zip 을 받아 내 GitHub 새 저장소에 끌어다 올린다 · 걸리는 시간: 15분 · **다 되면**: 저장소 맨 위에 package.json · src 가 보인다

## 개념: 저장소 · 커밋 · 업로드

| 말 | 뜻 | 비유 |
|---|---|---|
| **저장소(repository)** | 프로젝트 파일을 모아 두는 GitHub 의 폴더 | 내 이름이 붙은 사물함 |
| **커밋(commit)** | "이 파일들을 이렇게 바꿨다" 는 기록 한 번 | 사물함에 넣을 때마다 남기는 영수증 |
| **업로드(Upload files)** | 웹 화면에서 파일을 끌어다 놓아 커밋하는 방법 | 설치 프로그램 없이 하는 가장 쉬운 방법 |

이 장에서는 **AI Studio 에서 코드를 zip 으로 받아 → GitHub 웹 화면에 끌어다 놓기** 로 올립니다. Git 프로그램을 깔거나 명령을 칠 필요가 없습니다.

> AI Studio 의 Export 메뉴에는 **Push to GitHub** 도 있습니다. 내 GitHub 계정을 AI Studio 에 연결(권한 허락)하면 버튼 한 번으로 올라갑니다. 이 교안은 계정 연결 없이 누구나 같은 순서로 할 수 있는 **업로드 방법**을 씁니다.

## 따라 하기 1: AI Studio 에서 zip 받기

**1단계.** 8장에서 바꾼 앱을 열고 `< >`(Code) → 오른쪽 위 **Export → Download as .zip file** 을 누릅니다.

![Export 메뉴의 Download as .zip file](../images/22_export_menu.jpg)

**2단계.** 내려받기 폴더에 `앱이름---....zip` 파일이 생깁니다 (이 교안에서는 약 1MB). 파일을 **오른쪽 클릭 → 모두 압축 풀기** 합니다. 풀린 폴더 안이 이렇게 생겼는지 확인합니다.

```text
여정노트---ai-여행-일정-도우미/      ← 이 폴더 '안' 의 것들을 올린다 (폴더 자체가 아니라)
├─ .github/workflows/deploy.yml  ← 자동 배포 설정 (점으로 시작 = 숨김 파일, 업로드에서 빠짐 → 10장에서 만든다)
├─ .gitignore · .env.example     ← 역시 점으로 시작 (빠져도 괜찮다)
├─ src/                          ← 화면 코드 (geminiItinerary.ts 가 있어야 8장이 반영된 것)
├─ index.html  package.json  vite.config.ts  tsconfig.json  metadata.json  bun.lock  README.md
```

> `server.ts` 가 보이면 8장 변환 전 코드입니다. AI Studio 에서 8장을 다시 확인하고 zip 을 새로 받으세요.

## 따라 하기 2: 새 저장소 만들기

**3단계.** github.com 에 로그인하고, 오른쪽 위 **+ → New repository** (또는 주소창에 `github.com/new`) 로 갑니다.

**4단계.** 아래처럼 채웁니다.

![새 저장소 만들기. Repository name 과 Description 을 넣는다 (오른쪽 위 프로필은 가림)](../images/50_gh_new_repo.jpg)

| 칸 | 넣을 값 | 왜 |
|---|---|---|
| Repository name | `yeojeong-note-app` 처럼 **영어 소문자 · 숫자 · 하이픈(-)** | 이 이름이 사이트 주소 끝에 붙는다 (`아이디.github.io/yeojeong-note-app/`). 한글 · 빈칸은 주소에서 깨지기 쉽다 |
| Description | `AI 여행 일정 도우미 (Google AI Studio 로 만든 앱)` | 설명이라 아무 말이나 괜찮다 |

**5단계.** 아래로 내려 설정을 확인하고 **Create repository** 를 누릅니다.

![Public · README Off 를 확인하고 Create repository](../images/51_gh_create_btn.jpg)

| 설정 | 값 | 왜 |
|---|---|---|
| Choose visibility | **Public** | 무료 GitHub 계정의 Pages 는 **공개 저장소**에서만 된다. 그래서 코드에 키 같은 비밀이 없어야 한다 (8장) |
| Add README | **Off** | 빈 저장소여야 다음 화면에 '파일 올리기' 링크가 바로 나온다 |

## 따라 하기 3: 파일 끌어다 올리기

**6단계.** 빈 저장소 화면의 안내 문장에서 **uploading an existing file** 을 누릅니다.

![빈 저장소. 'uploading an existing file' 링크로 업로드 화면에 간다](../images/52_gh_empty_repo.jpg)

**7단계.** 압축을 푼 폴더를 열고 **안의 파일과 폴더를 모두 선택**(`Ctrl` + `A`)해서 **"Drag files here"** 상자에 끌어다 놓습니다. 파일 이름 목록이 아래에 쭉 생기면 됩니다.

![업로드 화면. 위 상자에 끌어다 놓고, 아래 Commit changes 를 누른다](../images/53_gh_upload_page.jpg)

> **폴더째 끌어다 놓지 마세요.** 바깥 폴더를 통째로 놓으면 저장소 안에 `여정노트---.../package.json` 처럼 한 단계 더 들어가서, 10장의 자동 배포가 `package.json` 을 못 찾고 실패합니다. 반드시 **폴더 안의 것들**을 놓습니다.

> 점(`.`)으로 시작하는 파일(`.github`, `.gitignore`, `.env.example`)은 **"This file is hidden"** 이라며 빠질 수 있습니다. GitHub 업로드 화면이 숨김 파일을 받지 않기 때문입니다. **괜찮습니다.** 꼭 필요한 `deploy.yml` 은 10장에서 GitHub 화면에서 직접 만듭니다.

**8단계.** 맨 아래 **Commit changes** 를 누릅니다. (커밋 메시지는 기본값 `Add files via upload` 그대로 두어도 됩니다.)

**9단계.** 저장소 첫 화면에 파일 목록이 보이면 성공입니다.

![올라간 파일들. src 폴더와 package.json · vite.config.ts 등이 저장소 맨 위에 바로 있어야 한다](../images/54_gh_uploaded.jpg)

> 캡처의 커밋 메시지 뒤 괄호 글은 교안을 만들 때 붙인 설명입니다. 여러분 화면에는 `Add files via upload` 만 보입니다.

## 확인

- ☐ 저장소가 **Public** 으로 만들어졌다.
- ☐ 저장소 맨 위에 `package.json` · `vite.config.ts` · `src` 가 **바로** 보인다 (한 폴더 더 안에 들어가 있지 않다).
- ☐ `src/services/geminiItinerary.ts` 가 있고 `server.ts` 는 없다.

## 확인 문제

1. 저장소 이름을 영어 소문자 · 하이픈으로 짓는 까닭은 무엇인가요?
2. 이 실습에서 저장소를 Public 으로 만드는 까닭은 무엇이고, 그래서 무엇을 조심해야 하나요?
3. 압축 푼 폴더를 '통째로' 끌어다 놓으면 어떤 문제가 생기나요?
4. 업로드할 때 `.github` 폴더가 빠지는 까닭은 무엇이고, 어떻게 해결하나요?
