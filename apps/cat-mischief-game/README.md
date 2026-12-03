# 집사 몰래 사고 치기 - 고양이 게임

고양이가 되어 집사가 안 볼 때 컵을 깨고, 휴지를 풀고, 키보드를 밟으며 사고를 치는 브라우저 전용 웹 게임입니다.  
별도의 서버나 AI API 없이 클라이언트(브라우저) 안에서만 동작합니다. **API 키가 필요 없습니다.**

Google AI Studio 의 Build 로 만든 앱입니다 (교안 6~7장). AI Studio 에서 보기: https://ai.studio/apps/d77e0a21-1629-4141-b2e7-a79b4dea6986  
배포된 게임: https://cat-mischief-game.onrender.com

## 주요 기능

- **집사 눈치 보기**: 집사가 일하는 동안에만 사고를 칠 수 있고, 뒤돌아볼 때 들키면 안 됩니다.
- **단계(스테이지)**: 시간이 지날수록 단계가 올라가고 집사가 더 자주 뒤돌아봅니다.
- **점수와 기록**: 최고 점수와 상위 5개 기록을 `localStorage` 에 저장해 새로 고침해도 남습니다.
- **효과음**: Web Audio API 로 만든 효과음.

## 로컬 실행 방법

```bash
npm install
npm run dev
```

> AI Studio 가 처음 만들어 준 README 에는 "`.env.local` 에 `GEMINI_API_KEY` 를 넣으라" 는 줄이 있었지만, 이 게임은 Gemini API 를 쓰지 않으므로 그 단계는 필요 없습니다.

## 빌드 및 Render Static Site 배포 방법

정적 파일로 빌드한 뒤 `dist` 폴더를 배포합니다.

- **Build Command**: `npm install && npm run build`
- **Publish Directory**: `dist`

로컬에서 빌드 결과를 미리 확인하려면 아래 명령을 실행하세요.

```bash
npm install && npm run build
npm run preview
```
