# Google AI Studio 앱 만들기 학습 교안

Google AI Studio 의 **Build(앱 만들기)** 로 프롬프트만으로 웹 앱을 만들고, **내 GitHub · Render 주소로 배포**하는 학생용 교안입니다. (0~11장 + 부록 A · B, 70쪽, 권장 3시간 30분)

- **PDF**: [docs/Google_AI_Studio_앱만들기_학습교안.pdf](docs/Google_AI_Studio_앱만들기_학습교안.pdf)
- 원고: `docs/guide/*.md` · 그림: `docs/images/` (실제 화면 캡처, 개인 정보 가림 + 분홍 강조 상자)

| 장 | 내용 |
|---|---|
| 0~7장 | AI Studio 둘러보기 → 프롬프트로 '여정노트(AI 여행 일정 도우미)' 만들기 → 미리보기 · 오류(503) → 대화로 기능 더하기 → 코드 · API 키 → 공유 · 게시 · 내보내기 → 무료 한도 |
| 8~10장 | 서버 없는 앱으로 바꾸기(키는 방문자가 입력) → GitHub 저장소 업로드 → GitHub Actions 로 GitHub Pages 배포 |
| 11장 | **키 없는 게임**('집사 몰래 사고 치기') 만들어 **Render Static Site** 로 배포 — 누구나 무료로 플레이 |

## 실습 결과물 (교안을 만들며 실제로 배포한 것)

- 여정노트 (GitHub Pages, 방문자 키 입력): https://sinaboro.github.io/yeojeong-note-app/ · 저장소 [sinaboro/yeojeong-note-app](https://github.com/sinaboro/yeojeong-note-app)
- 집사 몰래 사고 치기 (Render, 키 없음): https://cat-mischief-game.onrender.com · 저장소 [sinaboro/cat-mischief-game](https://github.com/sinaboro/cat-mischief-game)

## PDF 다시 만들기

```powershell
pip install reportlab matplotlib pillow pymupdf
python tools/make_figures.py                                        # 개념 그림 fig_build_flow.png
python tools/annotate.py                                            # 캡처 가림 · 강조 (원본 tools/annot_base 는 저장소에 없음)
python tools/build_guide.py "C:\Users\M\Desktop\공부자료"            # PDF 만들고 복사
python tools/build_guide.py --instructor 유순복 "C:\Users\M\Desktop\공부자료"   # 강사명만 바꾼 판
```

강사 김대철 · 화면은 2026년 11월 실제 실행 캡처 (AI Studio · GitHub · Render 화면은 바뀔 수 있음)
