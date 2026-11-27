# 부록 A. 자주 나는 문제

## A-1. aistudio.google.com 이 열리지 않거나 "사용할 수 없음" 이 나와요

- **학교 · 회사 계정**이면 관리자가 막아 두었을 수 있습니다. 개인 Gmail 로 로그인해 보세요.
- AI Studio 는 **만 18세 이상** 계정만 쓸 수 있습니다.
- 브라우저 오른쪽 위 프로필에서 **어느 계정으로 로그인했는지** 확인하세요. 계정이 여러 개면 엉뚱한 계정으로 들어가기 쉽습니다.

## A-2. 앱을 만드는 중(Generating app)에서 오래 멈춰 있어요

- 이 교안에서는 처음 만들기에 약 3분 걸렸습니다. **5분까지는 기다려 보세요.**
- 10분이 넘어도 그대로면 채팅 창 아래 정지 버튼으로 멈추고, **같은 프롬프트를 다시** 보냅니다.
- 프롬프트가 너무 길고 기능이 많으면 오래 걸립니다. 2장처럼 **다섯 줄 안팎**으로 시작하고 나머지는 4장처럼 나눠서 부탁하세요.

## A-3. '일정 만들기' 를 누르면 "일정을 불러오지 못했습니다" 가 나와요

오른쪽 아래 **빨간 숫자 → Types: Error** 로 오류 번호를 먼저 봅니다 (3장).

| 보이는 글 | 원인 | 해결 |
|---|---|---|
| `status: 503` / UNAVAILABLE | Gemini 서버가 바쁨 | 30초~1분 뒤 **다시 시도하기** (이 교안에서 실제로 겪음) |
| `status: 429` / RESOURCE_EXHAUSTED | 1분 · 하루 한도를 넘음 (7장) | 1분 쉬기. 하루 한도면 다음 날 |
| `status: 400` / INVALID_ARGUMENT | 앱이 보낸 요청 모양이 잘못됨 | 채팅 창에 오류 글을 그대로 붙여 넣고 "이 오류를 고쳐 줘" |
| `status: 403` / PERMISSION_DENIED | 키 · 권한 문제 | 미리보기에서는 드묾. 새로 고침(미리보기 위쪽 ↻) 뒤 다시. 그래도 나면 선생님께 |
| API 키가 없다는 말 (API key / GEMINI_API_KEY) | 내보낸 코드를 내 컴퓨터에서 실행하는데 `.env` 가 없음 · 배포한 사이트의 키 칸이 비었음 | 6장 마지막 상자 · 8장 · 10장 참고 |

> **오류 고치기를 Gemini 에게 맡기는 요령** : "안 돼" 보다 **"일정 만들기를 누르면 '일정을 불러오지 못했습니다' 가 나와. 콘솔 오류는 status: 400 이야. 고쳐 줘"** 처럼 **무엇을 했고 · 무엇이 보였고 · 오류 글이 무엇인지** 함께 보내면 훨씬 잘 고칩니다.

## A-4. 수정을 부탁했더니 다른 곳이 망가졌어요

- 답 아래 **Restore** 나 Versions 탭의 **Restore version** 으로 앞 판으로 돌아갑니다 (4장).
- 그다음 부탁을 **더 작게 나눠** 다시 보냅니다. ("카드 아래에" 처럼 자리를 꼭 말하기)

## A-5. 수정한 뒤 미리보기에 입력했던 것이 사라졌어요

정상입니다. 수정할 때마다 앱이 새로 만들어져 처음 화면으로 돌아갑니다. 조건을 다시 고르세요.

## A-6. 화면이 영어로 나와요

처음 프롬프트에 "화면 글자는 모두 한국어로" 를 빠뜨리면 그렇습니다. 채팅 창에 **"화면의 모든 글자를 한국어로 바꿔 줘"** 라고 보내면 됩니다.

## A-7. AI 가 없는 가게 · 틀린 가격을 알려 줘요

AI 의 특성입니다(3장 '확인'). 4장의 **지도에서 보기** 로 확인하고, 앱에도 확인 안내 문구를 넣어 두세요. 앱 속 프롬프트(5장)의 규칙을 더 엄하게 바꿔 달라고 할 수도 있지만, 틀림을 완전히 없앨 수는 없습니다.

## A-8. 미리보기 화면이 하얗게 비었어요

- 미리보기 위쪽 주소 칸 오른쪽의 **새로 고침(↻)** 을 누릅니다.
- 그래도 비어 있으면 콘솔에서 **Sources: App** 오류를 보고, 오류 글을 채팅 창에 붙여 고쳐 달라고 합니다.

## A-9. 실수로 Publish 를 눌렀어요

1단계(프로젝트와 결제 확인)에서는 아직 아무것도 올라가지 않았습니다. 오른쪽 위 **X** 로 닫으면 됩니다. Continue 를 눌러 끝까지 진행했다면 선생님께 바로 알리세요. (이 교안은 그 뒤 단계를 확인하지 못했습니다.)

## A-10. 업로드할 때 "This file is hidden" 이 나와요

GitHub 업로드 화면은 점(`.`)으로 시작하는 숨김 파일(`.github`, `.gitignore`, `.env.example`)을 받지 않습니다. 나머지 파일은 그대로 올리고, `deploy.yml` 은 10장 따라 하기 2 처럼 **Settings → Pages → create your own** 으로 직접 만듭니다.

## A-11. Actions 에 빨간 X 가 떴어요 (배포 실패)

Actions → 실패한 실행 → 빨간 상자(build 또는 deploy)를 누르면 어느 줄에서 멈췄는지 나옵니다.

| 멈춘 곳 · 보이는 글 | 원인 | 해결 |
|---|---|---|
| Install dependencies · `ERESOLVE` / `peer dep` | 부품 버전 충돌 | 8장 따라 하기 4 의 요청을 AI Studio 에 보내고 zip 을 다시 받아 올리기. 또는 GitHub 에서 `deploy.yml` 을 열어(연필 아이콘) `npm install --legacy-peer-deps` 로 고치기 |
| Install dependencies · `ENOENT ... package.json` | 폴더째 올려서 `package.json` 이 한 단계 안에 있음 | 9장 7단계처럼 **폴더 안의 것들**을 저장소 맨 위에 다시 올리기 |
| Build static site · 빨간 오류 글 | 코드 오류 | 오류 글을 복사해 AI Studio 채팅에 붙이고 "GitHub Actions 빌드에서 이 오류가 나. 고쳐 줘" |
| Deploy · `Get Pages site failed` / `Not Found` | Pages Source 가 GitHub Actions 가 아님 | 10장 따라 하기 1 로 Source 를 GitHub Actions 로 바꾼 뒤, 실행 화면 오른쪽 위 **Re-run all jobs** |

고친 뒤에는 새 커밋이 생기면 저절로 다시 돌고, 아니면 Actions → 왼쪽 **Deploy to GitHub Pages** → **Run workflow** 로 손으로 돌릴 수 있습니다 (`workflow_dispatch` 덕분).

## A-12. 사이트 주소가 404 이거나 하얀 빈 화면이에요

- **404** : 배포가 끝나지 않았을 수 있습니다. Actions 가 초록 체크인지 보고 1~2분 뒤 새로 고침. 주소의 저장소 이름 철자(대소문자 포함)도 확인합니다.
- **빈 화면** : `F12` → Console 에 `404 ... assets/index-....js` 같은 글이 있으면 경로 문제입니다. AI Studio 에 "vite.config.ts 의 base 를 './' 로 해 줘" 를 보내고 다시 올립니다 (8장).
- 고친 뒤에도 옛 화면이면 `Ctrl` + `F5` (강력 새로 고침).

## A-13. 배포한 사이트에서 "키가 올바르지 않거나 권한이 없습니다" 가 나와요

키를 잘못 복사했거나(앞뒤 빈칸 · 일부만 복사) 지운 키입니다. AI Studio → Dashboard → API 키에서 다시 복사해 넣습니다. 키에 '웹사이트 제한(HTTP 리퍼러)' 을 걸었다면 내 사이트 주소(`https://내아이디.github.io/*`)가 허용 목록에 있는지 확인합니다.

## A-14. Render 배포가 Failed 로 끝났어요

Render 서비스 → **Deploys** → 실패한 배포 → 로그의 빨간 줄을 봅니다.

| 로그에 보이는 글 | 원인 | 해결 |
|---|---|---|
| `ERESOLVE` / `peer dep` | 남은 부품 버전 충돌 | 11장 8단계 요청을 보내 `package.json` 정리 후 다시 올리기. 급하면 Settings 의 Build Command 를 `npm install --legacy-peer-deps && npm run build` 로 |
| `yarn: ... error` | Build Command 가 yarn 그대로 | Settings → Build Command 를 `npm install && npm run build` 로 고치고 Manual Deploy |
| `Publish directory ... does not exist` | Publish Directory 가 비었거나 틀림 | Settings → Publish Directory 를 `dist` 로 |
| `Could not read package.json` | 폴더째 올려 한 단계 안에 들어감 | 9장 7단계처럼 폴더 안의 것들을 저장소 맨 위에 다시 올리기 (또는 Root Directory 에 그 폴더 이름) |
