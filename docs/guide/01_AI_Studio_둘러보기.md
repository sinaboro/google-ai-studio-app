# 1장. AI Studio 둘러보기

> **이 장 한눈에** — 할 일: AI Studio 에 들어가 Build(앱 만들기) 화면과 모드를 알아본다 · 걸리는 시간: 10분 · **다 되면**: "Build your ideas with Gemini" 화면이 열려 있다

## 개념: AI Studio 와 Build 는 무엇인가요

**Google AI Studio** 는 Google 의 AI 모델 **Gemini** 를 브라우저에서 써 볼 수 있는 무료 작업실입니다. 왼쪽 메뉴에 크게 세 묶음이 있습니다.

| 메뉴 묶음 | 하는 일 |
|---|---|
| EXPLORE (Playground · History) | Gemini 와 채팅하듯 질문하고 답을 받아 보는 곳 |
| **BUILD (New app · My apps · Gallery)** | **글로 설명하면 Gemini 가 웹 앱을 통째로 만들어 주는 곳 (이 교안의 주인공)** |
| MANAGE (Dashboard · Documentation) | API 키 · 사용량 · 한도 · 결제를 보는 곳 (7장) |

Build 에서는 **두 가지 Gemini** 가 일합니다. 헷갈리기 쉬우니 그림으로 먼저 봅시다.

![Build 의 흐름. 앱을 '만드는' Gemini 와, 완성된 앱 '안에서' 일정을 만드는 Gemini 는 다른 일을 한다](../images/fig_build_flow.png)

1. **앱을 만드는 Gemini** : 내 프롬프트를 읽고 코드 파일(화면 · 서버)을 만들고 고칩니다. 왼쪽 채팅 창에서 대화합니다.
2. **앱 안의 Gemini** : 완성된 앱에서 '일정 만들기' 를 누를 때마다 불려서 여행 일정을 만들어 줍니다. 이것이 7장의 '하루 20번' 같은 한도에 걸리는 쪽입니다.

## 따라 하기: 접속하고 Build 화면 열기

**1단계.** Chrome 에서 주소창에 `aistudio.google.com` 을 치고 들어갑니다. 처음이면 Google 로그인과 약관 동의 화면이 나옵니다. **약관은 직접 읽고 동의**하세요.

> 쿠키 안내 띠(파란 띠)가 화면 아래에 나오면 **'나중에'** 를 눌러도 됩니다. '동의함' 은 광고 맞춤 쿠키까지 허락한다는 뜻입니다.

**2단계.** 왼쪽 메뉴 **BUILD → New app** 을 누릅니다. 가운데에 **"Build your ideas with Gemini"** 라는 큰 글자와 입력 상자가 보이면 맞게 온 것입니다.

![Build 첫 화면. 왼쪽 New app, 가운데 입력 상자에 만들 앱을 설명한다 (왼쪽 아래 이메일은 가림)](../images/01_home.jpg)

입력 상자 주변의 버튼은 이런 뜻입니다.

| 버튼 | 뜻 |
|---|---|
| ⊕ (왼쪽 아래) | 사진 · 파일을 함께 보낼 때 (이번에는 안 씀) |
| Default mode | 일하는 방식 고르기 (아래 3단계) |
| 마이크 모양 | 말로 입력 |
| I'm feeling lucky | 아무 아이디어나 골라 앱을 만들어 줌 (구경용) |
| 아래 둥근 버튼들 (Build an Android app · Google Maps · Create a game ...) | 자주 쓰는 앱 종류를 고르면 예시 프롬프트가 들어감 |

**3단계.** **Default mode** 를 눌러 봅니다. DEFAULT · PLAN · MAX 세 칸짜리 막대가 나옵니다.

![모드 고르기. DEFAULT 는 'Make changes right away(바로 고침)'](../images/02_mode.jpg)

- **DEFAULT** : 설명을 받자마자 바로 코드를 만들고 고칩니다. **이 교안은 DEFAULT 를 씁니다.** 빠르고, 초보에게 가장 덜 헷갈립니다.
- **PLAN / MAX** : 이름으로 보면 PLAN 은 계획을 먼저 보여 주는 방식, MAX 는 더 많이 생각하는 방식으로 보입니다. 이 교안을 만들 때는 **써 보지 않았습니다.** 궁금하면 수업이 끝난 뒤 같은 프롬프트로 비교해 보세요.

키보드 `Esc` 를 눌러 막대를 닫습니다.

## 확인

- ☐ 왼쪽 메뉴에서 **BUILD → New app** 이 선택되어 있다.
- ☐ 가운데에 "Build your ideas with Gemini" 와 입력 상자가 보인다.
- ☐ 모드가 **Default mode** 로 되어 있다.

## 확인 문제

1. Build 에서 일하는 '두 가지 Gemini' 는 각각 무슨 일을 하나요?
2. 이 교안이 PLAN · MAX 대신 DEFAULT 모드를 쓰는 까닭은 무엇인가요?
3. 화면 아래 쿠키 띠에서 '동의함' 과 '나중에' 는 무엇이 다른가요?
