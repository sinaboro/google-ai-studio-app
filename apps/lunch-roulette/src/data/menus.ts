// menus.ts : 룰렛에 쓰는 데이터 (탭 종류, 색 팔레트, 탭별 기본 메뉴)
// 메뉴를 바꾸고 싶으면 아래 MEAL_TABS 의 defaultMenus 를 고치면 된다
export type MealTabId = 'lunch' | 'dinner' | 'snack';

// 룰렛 칸 색 한 벌 : 칸 색 · 그 위 글자 색(어두운 칸엔 흰 글자) · 연한 배경색
export interface WheelColor {
  color: string;
  textColor: string;
  surfaceTint: string;
}

// 메뉴 하나. ? 가 붙은 항목은 없어도 된다
export interface LunchMenu {
  id: string;
  name: string;
  color: string;
  textColor: string;
  surfaceTint: string;
  category?: string;
  tagline?: string;
}

// 탭(점심·저녁·간식)마다 다른 문구 · 색 · 기본 메뉴
export interface MealTabConfig {
  id: MealTabId;
  label: string;
  titlePrefix: string;
  kicker: string;
  resultKicker: string;
  idleQuestion: string;
  pageBg: string;
  headerBg: string;
  rimColor: string;
  accentColor: string;
  accentHoverColor: string;
  palette: WheelColor[];
  defaultMenus: LunchMenu[];
}

// 메뉴는 최소 2개, 최대 12개 (칸이 너무 많으면 글자가 안 보인다)
export const MIN_MENU_COUNT = 2;
export const MAX_MENU_COUNT = 12;

// 탭별 색 팔레트 12색. 칸이 늘어나면 앞에서부터 차례로 쓴다
const LUNCH_PALETTE: WheelColor[] = [
  {color: '#E11D48', textColor: '#FFFFFF', surfaceTint: '#FFF1F2'},
  {color: '#FBBF24', textColor: '#1C1917', surfaceTint: '#FFFBEB'},
  {color: '#2563EB', textColor: '#FFFFFF', surfaceTint: '#EFF6FF'},
  {color: '#22C55E', textColor: '#1C1917', surfaceTint: '#F0FDF4'},
  {color: '#F97316', textColor: '#1C1917', surfaceTint: '#FFF7ED'},
  {color: '#2DD4BF', textColor: '#0F172A', surfaceTint: '#F0FDFA'},
  {color: '#7C3AED', textColor: '#FFFFFF', surfaceTint: '#F5F3FF'},
  {color: '#F472B6', textColor: '#1C1917', surfaceTint: '#FDF2F8'},
  {color: '#0284C7', textColor: '#FFFFFF', surfaceTint: '#F0F9FF'},
  {color: '#A3E635', textColor: '#1C1917', surfaceTint: '#F7FEE7'},
  {color: '#C026D3', textColor: '#FFFFFF', surfaceTint: '#FDF4FF'},
  {color: '#0F766E', textColor: '#FFFFFF', surfaceTint: '#F0FDFA'},
];

const DINNER_PALETTE: WheelColor[] = [
  {color: '#C2410C', textColor: '#FFFFFF', surfaceTint: '#FFF7ED'},
  {color: '#F59E0B', textColor: '#1C1917', surfaceTint: '#FFFBEB'},
  {color: '#9F1239', textColor: '#FFFFFF', surfaceTint: '#FFF1F2'},
  {color: '#84CC16', textColor: '#1C1917', surfaceTint: '#F7FEE7'},
  {color: '#1E3A8A', textColor: '#FFFFFF', surfaceTint: '#EFF6FF'},
  {color: '#FB923C', textColor: '#1C1917', surfaceTint: '#FFF7ED'},
  {color: '#6D28D9', textColor: '#FFFFFF', surfaceTint: '#F5F3FF'},
  {color: '#FACC15', textColor: '#1C1917', surfaceTint: '#FEFCE8'},
  {color: '#0F766E', textColor: '#FFFFFF', surfaceTint: '#F0FDFA'},
  {color: '#E11D48', textColor: '#FFFFFF', surfaceTint: '#FFF1F2'},
  {color: '#38BDF8', textColor: '#0F172A', surfaceTint: '#F0F9FF'},
  {color: '#9333EA', textColor: '#FFFFFF', surfaceTint: '#FAF5FF'},
];

const SNACK_PALETTE: WheelColor[] = [
  {color: '#FDA4AF', textColor: '#1C1917', surfaceTint: '#FFF1F2'},
  {color: '#FDE047', textColor: '#1C1917', surfaceTint: '#FEFCE8'},
  {color: '#93C5FD', textColor: '#1C1917', surfaceTint: '#EFF6FF'},
  {color: '#86EFAC', textColor: '#1C1917', surfaceTint: '#F0FDF4'},
  {color: '#FDBA74', textColor: '#1C1917', surfaceTint: '#FFF7ED'},
  {color: '#C4B5FD', textColor: '#1C1917', surfaceTint: '#F5F3FF'},
  {color: '#5EEAD4', textColor: '#0F172A', surfaceTint: '#F0FDFA'},
  {color: '#F9A8D4', textColor: '#1C1917', surfaceTint: '#FDF2F8'},
  {color: '#FEF08A', textColor: '#1C1917', surfaceTint: '#FEFCE8'},
  {color: '#A5B4FC', textColor: '#1C1917', surfaceTint: '#EEF2FF'},
  {color: '#D9F99D', textColor: '#1C1917', surfaceTint: '#F7FEE7'},
  {color: '#DB2777', textColor: '#FFFFFF', surfaceTint: '#FDF2F8'},
];

// 탭 설정 3개. ...LUNCH_PALETTE[0] 처럼 펼침 연산자로 색 3개 값을 메뉴 객체에 한 번에 넣는다
export const MEAL_TABS: MealTabConfig[] = [
  {
    id: 'lunch',
    label: '점심',
    titlePrefix: '오늘 점심은',
    kicker: '점심 메뉴 룰렛',
    resultKicker: '오늘의 점심 선택',
    idleQuestion: '오늘 점심은 무엇일까요?',
    pageBg: '#F7F6F2',
    headerBg: 'rgba(247, 246, 242, 0.92)',
    rimColor: '#1C1917',
    accentColor: '#E11D48',
    accentHoverColor: '#BE123C',
    palette: LUNCH_PALETTE,
    defaultMenus: [
      {
        id: 'lunch-kimchi-jjigae',
        name: '김치찌개',
        ...LUNCH_PALETTE[0],
        category: '한식',
        tagline: '얼큰하고 깊은 국물에 밥 한 공기 뚝딱!',
      },
      {
        id: 'lunch-donkatsu',
        name: '돈가스',
        ...LUNCH_PALETTE[1],
        category: '일식 · 경양식',
        tagline: '바삭한 튀김옷과 부드러운 고기의 조화!',
      },
      {
        id: 'lunch-jjajangmyeon',
        name: '짜장면',
        ...LUNCH_PALETTE[2],
        category: '중식',
        tagline: '윤기 좌르르 달콤짭짤한 춘장 면발!',
      },
      {
        id: 'lunch-bibimbap',
        name: '비빔밥',
        ...LUNCH_PALETTE[3],
        category: '한식',
        tagline: '알록달록 신선한 나물과 고추장의 건강한 한 그릇!',
      },
      {
        id: 'lunch-tteokbokki',
        name: '떡볶이',
        ...LUNCH_PALETTE[4],
        category: '분식',
        tagline: '매콤달콤 쫄깃하게 입맛 당기는 국민 간식!',
      },
      {
        id: 'lunch-sushi',
        name: '초밥',
        ...LUNCH_PALETTE[5],
        category: '일식',
        tagline: '신선한 재료가 입안에서 사르르 녹는 깔끔한 한 끼!',
      },
      {
        id: 'lunch-hamburger',
        name: '햄버거',
        ...LUNCH_PALETTE[6],
        category: '양식',
        tagline: '육즙 가득 패티와 치즈가 어우러진 든든한 버거!',
      },
      {
        id: 'lunch-pho',
        name: '쌀국수',
        ...LUNCH_PALETTE[7],
        category: '아시안',
        tagline: '진하고 따끈한 육수로 속까지 편안한 한 그릇!',
      },
    ],
  },
  {
    id: 'dinner',
    label: '저녁',
    titlePrefix: '오늘 저녁은',
    kicker: '저녁 메뉴 룰렛',
    resultKicker: '오늘의 저녁 선택',
    idleQuestion: '오늘 저녁은 무엇일까요?',
    pageBg: '#FAF5F0',
    headerBg: 'rgba(250, 245, 240, 0.92)',
    rimColor: '#3B231E',
    accentColor: '#EA580C',
    accentHoverColor: '#C2410C',
    palette: DINNER_PALETTE,
    defaultMenus: [
      {
        id: 'dinner-chicken',
        name: '치킨',
        ...DINNER_PALETTE[0],
        category: '야식 · 치킨',
        tagline: '겉바속촉 황금빛 튀김, 하루를 마무리하는 최고의 선택!',
      },
      {
        id: 'dinner-samgyeopsal',
        name: '삼겹살',
        ...DINNER_PALETTE[1],
        category: '구이 · 한식',
        tagline: '노릇노릇 구워 쌈에 싸 먹는 든든한 저녁 한 상!',
      },
      {
        id: 'dinner-pizza',
        name: '피자',
        ...DINNER_PALETTE[2],
        category: '양식',
        tagline: '쭉 늘어나는 치즈와 풍성한 토핑이 가득한 한 판!',
      },
      {
        id: 'dinner-jokbal',
        name: '족발',
        ...DINNER_PALETTE[3],
        category: '한식 · 야식',
        tagline: '야들야들 윤기 흐르는 족발에 막국수 한 젓가락!',
      },
      {
        id: 'dinner-sashimi',
        name: '회',
        ...DINNER_PALETTE[4],
        category: '일식 · 해산물',
        tagline: '탱글탱글 신선한 활어회로 깔끔하고 근사한 저녁!',
      },
      {
        id: 'dinner-gopchang',
        name: '곱창',
        ...DINNER_PALETTE[5],
        category: '구이 · 한식',
        tagline: '고소한 곱이 가득! 지글지글 볶음밥까지 완벽한 코스!',
      },
      {
        id: 'dinner-budae-jjigae',
        name: '부대찌개',
        ...DINNER_PALETTE[6],
        category: '찌개 · 한식',
        tagline: '햄과 소시지, 라면 사리가 어우러진 진한 국물 맛!',
      },
      {
        id: 'dinner-pasta',
        name: '파스타',
        ...DINNER_PALETTE[7],
        category: '양식',
        tagline: '부드러운 소스 풍미가 가득한 분위기 있는 한 접시!',
      },
    ],
  },
  {
    id: 'snack',
    label: '간식',
    titlePrefix: '오늘 간식은',
    kicker: '간식 메뉴 룰렛',
    resultKicker: '오늘의 간식 선택',
    idleQuestion: '오늘 간식은 무엇일까요?',
    pageBg: '#FDF6F9',
    headerBg: 'rgba(253, 246, 249, 0.92)',
    rimColor: '#4A2C2A',
    accentColor: '#DB2777',
    accentHoverColor: '#BE185D',
    palette: SNACK_PALETTE,
    defaultMenus: [
      {
        id: 'snack-bungeoppang',
        name: '붕어빵',
        ...SNACK_PALETTE[0],
        category: '길거리 간식',
        tagline: '바삭한 반죽 속 따끈한 팥앙금과 슈크림의 행복!',
      },
      {
        id: 'snack-icecream',
        name: '아이스크림',
        ...SNACK_PALETTE[1],
        category: '디저트',
        tagline: '입안 가득 시원하고 달콤하게 기분 전환 한 스쿱!',
      },
      {
        id: 'snack-macaron',
        name: '마카롱',
        ...SNACK_PALETTE[2],
        category: '베이커리',
        tagline: '쫀득한 꼬끄와 진한 필링이 어우러진 한 입 디저트!',
      },
      {
        id: 'snack-hotteok',
        name: '호떡',
        ...SNACK_PALETTE[3],
        category: '길거리 간식',
        tagline: '고소하게 구워져 달콤한 꿀이 흐르는 따뜻한 간식!',
      },
      {
        id: 'snack-tanghulu',
        name: '탕후루',
        ...SNACK_PALETTE[4],
        category: '과일 디저트',
        tagline: '와그작 얇은 설탕 코팅 속 상큼하고 톡 터지는 과즙!',
      },
      {
        id: 'snack-waffle',
        name: '와플',
        ...SNACK_PALETTE[5],
        category: '카페 디저트',
        tagline: '노릇한 와플 위에 생크림과 시럽을 듬뿍 얹은 달콤함!',
      },
    ],
  },
];

// id 로 탭 설정 찾기. 못 찾으면 첫 탭(점심)
export function getTabConfig(tabId: MealTabId): MealTabConfig {
  return MEAL_TABS.find((t) => t.id === tabId) ?? MEAL_TABS[0];
}

// 새 메뉴에 줄 색 : 아직 안 쓴 색 중 첫 번째, 모두 썼으면 개수에 맞춰 돌려 쓴다
export function pickNextWheelColor(existingMenus: LunchMenu[], palette: WheelColor[]): WheelColor {
  const usedColors = new Set(existingMenus.map((m) => m.color.toUpperCase()));
  const available = palette.find((c) => !usedColors.has(c.color.toUpperCase()));
  if (available) return available;
  return palette[existingMenus.length % palette.length];
}
