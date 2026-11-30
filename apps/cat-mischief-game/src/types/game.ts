export type GamePhase = 'TITLE' | 'PLAYING' | 'GAME_OVER';

export type MischiefType = 'cup' | 'pot' | 'tissue' | 'sofa' | 'keyboard';

export type ButlerState = 'WORKING' | 'WARNING' | 'LOOKING' | 'MELTED' | 'EXPLODED';

export type CatPose =
  | 'IDLE'
  | 'CUP_ACTION'
  | 'POT_ACTION'
  | 'TISSUE_ACTION'
  | 'SOFA_ACTION'
  | 'KEYBOARD_ACTION'
  | 'CHURU_EATING'
  | 'CUTE_CAUGHT';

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

export interface FloatingPopup {
  id: number;
  x: number;
  y: number;
  text: string;
  subText?: string;
  tone: 'score' | 'calm' | 'warn';
}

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

export interface ChuruItem {
  id: number;
  x: number;
  y: number;
}

export interface ScoreRecord {
  id: string;
  score: number;
  date: string;
  stage: number;
}

export const MISCHIEF_ORDER: MischiefType[] = ['cup', 'pot', 'tissue', 'sofa', 'keyboard'];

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

export const CHURU_SPAWN_SPOTS: readonly { x: number; y: number }[] = [
  { x: 255, y: 425 },
  { x: 345, y: 432 },
  { x: 430, y: 440 },
  { x: 560, y: 428 },
  { x: 295, y: 396 },
];

export const CAT_HOME_POS = { x: 470, y: 416 };
export const CUTE_ANGER_RELIEF = 10;
export const CHURU_ANGER_RELIEF = 20;
export const CHURU_DURATION_MS = 5000;
export const STAGE_INTERVAL_MS = 30000;
export const COMBO_WINDOW_MS = 3000;
