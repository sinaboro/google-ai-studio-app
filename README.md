# Google AI Studio 앱 만들기 학습 교안

코딩을 처음 배우는 사람이 Google AI Studio 의 **Build(앱 만들기)** 에 우리말 프롬프트만 보내서 웹 앱을 만들고, **GitHub + Render 로 내 주소에 배포**하는 생초보용 교안입니다. 두 앱 모두 **실행할 때 API 키가 필요 없습니다** (Gemini 는 만들 때만 씀). (0~8장 + 부록 A · B · C, 57쪽, 권장 3시간)

- **웹 교안 (프롬프트 [복사] 단추)**: https://sinaboro.github.io/google-ai-studio-app/
- **프롬프트 모음**: https://sinaboro.github.io/google-ai-studio-app/prompts.html · 글자 파일 [docs/prompts.txt](docs/prompts.txt)
- **PDF**: [docs/Google_AI_Studio_앱만들기_학습교안.pdf](docs/Google_AI_Studio_앱만들기_학습교안.pdf)
- 원고: `docs/guide/*.md` · 그림: `docs/images/` (실제 화면 캡처, 개인 정보 가림 + 분홍 강조 상자)

| 장 | 내용 |
|---|---|
| 0~1장 | 무엇을 만드나 · 준비물 · 낱말 풀이 → AI Studio 처음 열기 |
| 2~3장 | 앱 ① **'오늘 뭐 먹지?' 점심 메뉴 룰렛** 만들기(프롬프트 1) → 말로 기능 더하기: 메뉴 바꾸기 · 점심/저녁/간식 탭(프롬프트 2 · 3) · Restore |
| 4~5장 | 배포 준비 프롬프트(4) → zip → GitHub 저장소에 올리기 → **Render Static Site** 배포 → 휴대폰으로 열기 |
| 6~7장 | 앱 ② **'집사 몰래 사고 치기' 고양이 게임** 만들고 기능 더하기(프롬프트 5 ~ 7) → 같은 방법으로 혼자 배포 · 다시 배포(Auto-Deploy) |
| 8장 | 한 장 요약 · 키 없는 앱 아이디어 · 프롬프트 틀 · My apps · 알아 둘 것 |
| 부록 A · B · C | 자주 나는 문제 · 확인 문제 풀이 · 프롬프트 모음 |

## 실습 결과물 (교안을 만들며 실제로 배포한 것)

- 오늘 뭐 먹지? 점심 메뉴 룰렛 (Render, 키 없음): https://lunch-roulette-ccyq.onrender.com · 코드 [apps/lunch-roulette](apps/lunch-roulette/)
- 집사 몰래 사고 치기 (Render, 키 없음): https://cat-mischief-game.onrender.com · 코드 [apps/cat-mischief-game](apps/cat-mischief-game/)

두 앱의 코드는 이 저장소의 [apps/](apps/) 에 있고, Render 는 Root Directory(`apps/앱폴더`)로 이 저장소에서 바로 배포한다. (학생은 교안대로 앱마다 자기 저장소를 따로 만든다.)

> 예전 판(여행 일정 앱 '여정노트' — 실행에 API 키 필요, GitHub Actions 배포)의 원고는 저장소에서 지웠습니다. 필요하면 커밋 [6c7cb35](https://github.com/sinaboro/google-ai-studio-app/tree/6c7cb35/tools/old_chapters/v1_여행앱판) 에서 볼 수 있습니다.

## 다시 만들기

```powershell
pip install reportlab matplotlib pillow pymupdf markdown
python tools/make_figures.py                                        # 개념 그림
python tools/annotate.py                                            # 캡처 가림 · 강조 (원본 tools/annot_base 는 저장소에 없음)
python tools/build_guide.py "C:\Users\M\Desktop\공부자료"            # PDF (+ docs/prompts.txt) 만들고 복사
python tools/build_guide.py --instructor 유순복 "C:\Users\M\Desktop\공부자료"   # 강사명만 바꾼 판
python tools/build_site.py                                          # 웹 교안 (docs/index.html · guide/*.html · prompts.html)
```

원고에서 ```` ```prompt ```` 로 감싼 상자가 '프롬프트 n' (PDF 파란 상자 · 웹 [복사] 단추 · 부록 C · prompts.txt) 이 된다.

강사 김대철 · 화면은 2026년 11월 실제 실행 캡처 (AI Studio · GitHub · Render 화면은 바뀔 수 있음)
