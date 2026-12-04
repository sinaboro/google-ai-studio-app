// game.ts : 게임에서 쓰는 타입과 설정값 모음 (점수·분노·쿨타임 같은 숫자를 바꿔 난이도를 조절할 수 있다)
// 게임 단계 : 시작 화면 → 게임 중 → 게임 끝
export type GamePhase = 'TITLE' | 'PLAYING' | 'GAME_OVER';

// 고양이가 칠 수 있는 장난 5가지
export type MischiefType = 'cup' | 'pot' | 'tissue' | 'sofa' | 'keyboard';

// 집사 상태 : 일하는 중 → 돌아보려는 경고 → 쳐다보는 중 / 귀여움에 녹음 / 분노 폭발(게임 끝)
export type ButlerState = 'WORKING' | 'WARNING' | 'LOOKING' | 'MELTED' | 'EXPLODED';

// 화면에 그릴 고양이 자세
export type CatPose =
  | 'IDLE'
  | 'CUP_ACTION'
  | 'POT_ACTION'
  | 'TISSUE_ACTION'
  | 'SOFA_ACTION'
  | 'KEYBOARD_ACTION'
  | 'CHURU_EATING'
  | 'CUTE_CAUGHT';

// 장난 하나의 설정 : 점수, 올라가는 분노, 다시 할 수 있을 때까지 기다리는 시간(쿨타임), 단축키, 고양이·말풍선 위치
export interface MischiefConfig {
  id: MischiefType;
  label: string;
  shortLabel: string;
  points: number;
  angerIncrease: number;
  cooldownMs: number;
  shortcutKey: string;
  catPos: { x: number; y: number };
  popupPos: { x: number; y: number };
  sfxLabel: string;
}

// 점수가 뜨는 말풍선 (tone 에 따라 색이 다르다)
export interface FloatingPopup {
  id: number;
  x: number;
  y: number;
  text: string;
  subText?: string;
  tone: 'score' | 'calm' | 'warn';
}

// 게임 끝 화면에 보여 줄 장난 횟수 통계
export interface MischiefCounts {
  cup: number;
  pot: number;
  tissue: number;
  sofa: number;
  keyboard: number;
  cuteSaves: number;
  churuEaten: number;
  maxCombo: number;
}

// 바닥에 잠깐 나타나는 츄르 (누르면 분노가 줄어든다)
export interface ChuruItem {
  id: number;
  x: number;
  y: number;
}

// 최고 기록 5개를 저장할 때 쓰는 형식
export interface ScoreRecord {
  id: string;
  score: number;
  date: string;
  stage: number;
}

// 버튼에 늘어놓는 순서
export const MISCHIEF_ORDER: MischiefType[] = ['cup', 'pot', 'tissue', 'sofa', 'keyboard'];

// 장난마다 점수와 분노 증가량 : 점수가 높은 장난일수록 분노도 많이 오르고 쿨타임도 길다
export const MISCHIEF_CONFIGS: Record<MischiefType, MischiefConfig> = {
  cup: {
    id: 'cup',
    label: '컵 바닥에 떨어뜨리기',
    shortLabel: '컵 떨어뜨리기',
    points: 100,
    angerIncrease: 10,
    cooldownMs: 1300,
    shortcutKey: '1',
    catPos: { x: 205, y: 318 },
    popupPos: { x: 175, y: 240 },
    sfxLabel: '와장창!',
  },
  pot: {
    id: 'pot',
    label: '화분 넘어뜨리기',
    shortLabel: '화분 넘어뜨리기',
    points: 150,
    angerIncrease: 12,
    cooldownMs: 1500,
    shortcutKey: '2',
    catPos: { x: 105, y: 358 },
    popupPos: { x: 82, y: 248 },
    sfxLabel: '우당탕!',
  },
  tissue: {
    id: 'tissue',
    label: '휴지 풀어헤치기',
    shortLabel: '휴지 풀기',
    points: 200,
    angerIncrease: 15,
    cooldownMs: 1700,
    shortcutKey: '3',
    catPos: { x: 478, y: 382 },
    popupPos: { x: 468, y: 295 },
    sfxLabel: '촤라락!',
  },
  sofa: {
    id: 'sofa',
    label: '소파 긁기',
    shortLabel: '소파 긁기',
    points: 250,
    angerIncrease: 18,
    cooldownMs: 1900,
    shortcutKey: '4',
    catPos: { x: 350, y: 332 },
    popupPos: { x: 345, y: 222 },
    sfxLabel: '북북북!',
  },
  keyboard: {
    id: 'keyboard',
    label: '키보드 위에 올라가기',
    shortLabel: '키보드 밟기',
    points: 300,
    angerIncrease: 22,
    cooldownMs: 2100,
    shortcutKey: '5',
    catPos: { x: 668, y: 282 },
    popupPos: { x: 675, y: 205 },
    sfxLabel: '타닥타닥!',
  },
};

// 집사에게 들켰을 때 무작위로 고르는 잔소리 대사
export const BUTLER_NAG_LINES: readonly string[] = [
  '야! 지금 방금 뭐 건드렸지?!',
  '내 물컵에 손대지 말랬잖아!',
  '휴지 값만 한 달에 얼마인지 알아?!',
  '키보드 위에 앉으면 일 못 한다고!',
  '화분 흙 또 쏟으면 진짜 혼난다!',
  '소파가 네 전용 스크래처냐?!',
  '이 집에서 내 물건이 성한 게 없네!',
  '지금 모른 척해도 다 들렸거든?!',
  '귀여우면 다냐... 아, 좀 귀엽긴 하네.',
  '그 표정 지어도 이번엔... 휴, 봐준다.',
  '방금 발로 툭 친 거 내 두 눈으로 봤어!',
  '청소기 방금 돌렸는데 또 이러기야?!',
  '나 월세 내려고 일하는 집사란 말이야!',
  '어휴, 눈만 땡그랗게 뜨면 다 해결되냐!',
  '자꾸 사고 치면 오늘 츄르는 없다!',
  '컴퓨터 저장 안 했단 말야, 내려와!',
  '두루마리 휴지 좀 아껴 쓰자 제발!',
  '발톱 깎을 때가 온 것 같구나, 녀석아!',
  '꼬리 흔들지 마, 잘못한 거 알지?!',
  '아이고 두통이야... 근데 왜 이렇게 귀엽냐.',
];

// 츄르가 나타날 수 있는 바닥 위치 5곳 (SVG 좌표)
export const CHURU_SPAWN_SPOTS: readonly { x: number; y: number }[] = [
  { x: 255, y: 425 },
  { x: 345, y: 432 },
  { x: 430, y: 440 },
  { x: 560, y: 428 },
  { x: 295, y: 396 },
];

export const CAT_HOME_POS = { x: 470, y: 416 };  // 고양이 기본 위치
export const CUTE_ANGER_RELIEF = 10;  // 들켜서 귀여운 척 성공하면 분노 -10
export const CHURU_ANGER_RELIEF = 20;  // 츄르를 먹으면 분노 -20
export const CHURU_DURATION_MS = 5000;  // 츄르가 바닥에 머무는 시간 5초
export const STAGE_INTERVAL_MS = 30000;  // 30초마다 단계(난이도)가 올라간다
export const COMBO_WINDOW_MS = 3000;  // 3초 안에 다음 장난을 치면 콤보 (점수 × 콤보 수)
