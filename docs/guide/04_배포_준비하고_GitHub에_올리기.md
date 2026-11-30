# 4장. 배포 준비하고 GitHub 에 올리기

> **이 장 한눈에** — 할 일: 배포 준비 프롬프트를 보내고(프롬프트 4), 앱 파일을 zip 으로 받아 내 GitHub 저장소에 올린다 · 걸리는 시간: 25분 · **다 되면**: `github.com/내아이디/lunch-roulette` 에 내 앱 파일이 보인다

## 생각해 보기: 배포는 '택배' 와 같아요

지금 룰렛은 **AI Studio 안에서만** 돌아갑니다. 친구가 쓰게 하려면 인터넷 주소가 있어야 합니다. 이 과정을 **배포**라고 합니다. 택배에 빗대면 이렇습니다.

| 순서 | 택배라면 | 우리가 할 일 | 어디서 | 장 |
|---|---|---|---|---|
| ① | 물건 포장하기 | 배포 준비 프롬프트 보내기 · zip 으로 받기 | AI Studio | 4장 |
| ② | 창고에 맡기기 | 내 GitHub 저장소에 파일 올리기 | GitHub | 4장 |
| ③ | 가게 문 열기 | Render 가 창고에서 파일을 가져가 **주소**를 만든다 | Render | 5장 |

> AI Studio 에도 **Publish(게시)** 버튼이 있지만, Google Cloud **결제 계정**이 있어야 합니다. 이 교안은 돈이 들지 않는 GitHub + Render 를 씁니다. Publish 는 누르지 마세요.

## 따라 하기 1: 배포 준비 프롬프트 보내기 (프롬프트 4)

AI Studio 가 만든 앱 안에는 **쓰지 않는 부품**이 들어 있습니다. 앱을 만들 때 쓰는 기본 틀(템플릿)에 원래 들어 있던 것들입니다.

![package.json 파일. 'genai'(Gemini 부품), 'express'(서버 부품) 같은 안 쓰는 부품 이름이 보인다](../images/r16_package_before.jpg)

이 교안을 만들 때 이 부품들을 그대로 두고 배포해 보니, **부품끼리 버전이 맞지 않아 배포가 멈췄습니다** (오류 이름 `ERESOLVE`). 그래서 배포하기 전에 Gemini 에게 정리를 부탁합니다.

**1단계.** AI Studio 에서 룰렛 앱을 연 채로 **프롬프트 4** 를 보냅니다. 어려운 말이 많지만 **뜻을 다 몰라도 됩니다.** 그대로 복사해서 보내면 됩니다.

```prompt
이 앱을 Render 의 Static Site 로 배포하려고 해. 배포 준비를 해 줘. (1) 이 앱은 Gemini 와 서버를 쓰지 않으니 package.json 에서 @google/genai, express, dotenv, tsx, esbuild, @types/express 를 지우고, npm install 이 버전 충돌(ERESOLVE) 없이 되게 해 줘. (2) .env.example 은 지워 줘. (3) vite.config.ts 의 base 는 './' 로 해 줘. (4) README.md 는 이 앱 소개와 배포 방법(npm install && npm run build, 결과는 dist 폴더)으로 바꿔 줘.
```

| 부분 | 쉬운 뜻 |
|---|---|
| (1) `@google/genai ... 지우고` | 쓰지 않는 **Gemini 부품 · 서버 부품을 빼 줘**. 빼야 배포가 멈추지 않는다 |
| (2) `.env.example` | 'API 키를 여기에 넣으세요' 라는 견본 파일. 이 앱은 키가 없으니 필요 없다 |
| (3) `base 는 './'` | 배포한 주소에서 그림 · 글꼴 파일을 제대로 찾게 하는 설정. 빠지면 **하얀 빈 화면**이 나올 수 있다 |
| (4) `README.md` | 저장소 첫 화면에 보이는 **앱 설명서** |

> 이 프롬프트는 **2번째 앱(고양이 게임)에서도 똑같이** 씁니다. 앱을 배포할 때마다 쓰는 '포장 주문' 이라고 생각하세요.

![프롬프트 4 를 보내는 모습. 오른쪽은 코드 화면(Code)이다](../images/r17_prep_request.jpg)

**2단계.** 이 교안에서는 **44초** 만에 끝났습니다. 왼쪽에 `package.json` · `.env.example`(🗑 지워짐) · `vite.config.ts` · `README.md` 가 고쳐졌다고 나오면 성공입니다.

![배포 준비 끝. .env.example 옆에 휴지통 표시, 정리 글에 'Render Static Site 배포를 위한 준비를 모두 마쳤습니다'](../images/r18_prep_done.jpg)

> 정리한 뒤에도 미리보기에서 **룰렛이 그대로 돌아가는지** 한 번 눌러 보세요. 이 교안에서는 그대로였습니다.

## 따라 하기 2: zip 파일로 받기

**3단계.** 위쪽 **`< >` (Code)** 를 눌러 코드 화면으로 바꾼 뒤, 오른쪽 위 **Export** → **Download as .zip file** 을 누릅니다.

![Export 메뉴. 맨 아래 Download as .zip file 을 누른다](../images/r19_export_menu.jpg)

| 메뉴 | 뜻 | 이 교안에서 |
|---|---|---|
| Export to Antigravity | Google 의 코딩 도구로 보내기 | 쓰지 않음 |
| Push to GitHub | AI Studio 가 GitHub 에 바로 올려 주기 (GitHub 연결 · 권한 허락 필요) | 쓰지 않음 (아래 '더 알아보기') |
| **Download as .zip file** | 앱 파일 전체를 zip 하나로 받기 | **이것을 씀** |

**4단계.** 내려받은 파일(예: `오늘-뭐-먹지_-점심-메뉴-룰렛.zip`, 약 80KB)이 **다운로드** 폴더에 생깁니다. 파일을 **마우스 오른쪽 단추 → 압축 풀기(모두 압축 풀기)** 를 눌러 풉니다.

압축을 푼 폴더를 열면 이런 것들이 보입니다. **`src` 폴더와 `package.json` 이 바로 보이는 이 폴더**가 올릴 폴더입니다.

| 보이는 것 | 무엇 |
|---|---|
| `src` 폴더 | 앱 화면을 만드는 코드 |
| `index.html` | 앱의 첫 페이지 |
| `package.json` · `package-lock.json` | 앱에 필요한 부품 목록 |
| `vite.config.ts` · `tsconfig.json` | 앱을 만들(빌드) 때 쓰는 설정 |
| `README.md` · `metadata.json` | 설명서 · AI Studio 정보 |

## 따라 하기 3: GitHub 에 새 저장소 만들기

**5단계.** **github.com** 에 로그인하고, 오른쪽 위 **+** → **New repository** 를 누릅니다. (주소창에 `github.com/new` 를 쳐도 됩니다.)

**6단계.** 아래처럼 채웁니다.

![새 저장소 만들기. 이름에 lunch-roulette, 초록 글씨 'is available' 이 나오면 쓸 수 있는 이름](../images/r20_gh_new_repo.jpg)

| 칸 | 넣을 값 | 왜 |
|---|---|---|
| Repository name | `lunch-roulette` | **영어 소문자와 - (하이픈)** 만 쓴다. 나중에 배포 주소의 앞부분이 된다 |
| Description | 앱 한 줄 소개 (한글 가능) | 안 써도 된다 |
| Choose visibility | **Public** | 공개 저장소. Render 무료 배포에 쓰기 쉽다 |
| Add README | **Off** (그대로) | README 는 앱 zip 안에 이미 있다 |

**7단계.** 아래로 내려 초록색 **Create repository** 를 누릅니다.

![맨 아래 Create repository 를 누른다](../images/r21_gh_create_btn.jpg)

> **Public 저장소는 누구나 코드를 볼 수 있습니다.** 이 앱에는 키나 개인 정보가 없어서 괜찮습니다. 앞으로 다른 앱을 올릴 때도 **비밀번호 · API 키 · 개인 정보가 든 파일은 절대 올리지 마세요.**

## 따라 하기 4: 파일 올리기

**8단계.** 빈 저장소 화면이 나옵니다. 파란 글씨 **uploading an existing file** 을 누릅니다.

![빈 저장소. Quick setup 줄의 'uploading an existing file' 을 누른다](../images/r22_gh_empty_repo.jpg)

**9단계.** "Drag files here" 화면이 나오면, 4단계에서 압축 푼 폴더를 열고 **폴더 안의 것들을 모두 선택**(`Ctrl` + `A`)해서 이 칸으로 **끌어다 놓습니다.**

![파일 올리기 화면. 가운데 칸에 파일을 끌어다 놓고, 아래 Commit changes 를 누른다](../images/r23_gh_upload_page.jpg)

> **폴더째 끌어다 놓지 마세요.** 바깥 폴더를 통째로 올리면 저장소 안에 폴더가 하나 더 생겨서, 5장에서 Render 가 `package.json` 을 찾지 못합니다. 반드시 **폴더를 열고 그 안의 것들**을 올립니다.
>
> `.gitignore` 처럼 **점(.)으로 시작하는 파일**은 "hidden(숨김)" 이라며 빠질 수 있습니다. 이 앱은 그 파일이 없어도 배포가 됩니다. 그대로 진행하세요.

**10단계.** 파일 이름 목록이 나타나면 아래 초록 **Commit changes** 를 누릅니다. (커밋 = "이 파일들을 저장소에 저장" 이라는 뜻)

**11단계.** 잠시 뒤 저장소 첫 화면에 **`src` 폴더와 `package.json` · `vite.config.ts`** 등이 보이면 성공입니다.

![올리기 성공. src 폴더와 파일들이 저장소 맨 위에 바로 있다](../images/r24_gh_uploaded.jpg)

## 더 알아보기: Push to GitHub 는?

Export 메뉴의 **Push to GitHub** 를 쓰면 zip 을 받지 않고 AI Studio 가 GitHub 에 바로 올려 줍니다. 처음 한 번 **GitHub 로그인과 권한 허락**이 필요합니다. 편리하지만 이 교안에서는 화면을 확인하지 않았으므로, zip 으로 올리는 방법을 먼저 익히세요.

## 확인

- ☐ 배포 준비(프롬프트 4) 뒤에도 미리보기에서 룰렛이 돈다.
- ☐ zip 을 받아 압축을 풀었다.
- ☐ GitHub 저장소 첫 화면에 `src` 와 `package.json` 이 **바로** 보인다 (폴더 안에 또 폴더가 있지 않다).

## 확인 문제

1. 배포를 택배에 빗대면 ① 포장 ② 창고 ③ 가게 문 열기는 각각 무엇인가요?
2. 프롬프트 4 로 쓰지 않는 부품을 지운 까닭은 무엇인가요?
3. 저장소 이름은 어떤 글자로 짓나요?
4. 파일을 올릴 때 바깥 폴더째 끌어다 놓으면 어떤 문제가 생기나요?
5. Public 저장소에 올리면 안 되는 파일은 무엇인가요?
