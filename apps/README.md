# 교안 실습 앱 (데모)

교안을 만들며 Google AI Studio 로 만든 앱의 코드입니다. 두 앱 모두 실행할 때 API 키가 필요 없습니다.

| 폴더 | 앱 | 배포 주소 (Render Static Site) | 교안 |
|---|---|---|---|
| [lunch-roulette](lunch-roulette/) | 오늘 뭐 먹지? 점심 메뉴 룰렛 | https://lunch-roulette-ccyq.onrender.com | 2~5장 |
| [cat-mischief-game](cat-mischief-game/) | 집사 몰래 사고 치기 (고양이 게임) | https://cat-mischief-game.onrender.com | 6~7장 |

Render 설정: Root Directory = `apps/앱폴더`, Build Command = `npm install && npm run build`, Publish Directory = `dist`.
이 폴더 안의 파일이 바뀔 때만 그 앱이 다시 배포됩니다.

> 학생은 교안대로 **앱마다 자기 저장소를 따로** 만들어 올리면 됩니다 (Root Directory 설정이 필요 없어 더 쉽습니다).
