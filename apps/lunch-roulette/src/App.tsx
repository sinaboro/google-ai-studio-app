// App.tsx : 메뉴 룰렛 화면 전체 (Google AI Studio 가 만든 코드에 설명 주석을 더함)
// 흐름 : 탭(점심·저녁·간식) 고르기 → 룰렛 돌리기(3초 애니메이션) → 당첨 메뉴 + 꽃가루 + 소리 → 최근 기록 5개
// 메뉴 목록·기록·마지막 탭은 브라우저 localStorage 에 저장되어 새로고침해도 남는다
import {Plus, RotateCcw, RotateCw, Trash2, Volume2, VolumeX, X} from 'lucide-react';
import {type FormEvent, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ConfettiBurst} from './components/ConfettiBurst';
import {RouletteWheel} from './components/RouletteWheel';
import {
  getTabConfig,
  MAX_MENU_COUNT,
  MEAL_TABS,
  MIN_MENU_COUNT,
  pickNextWheelColor,
  type LunchMenu,
  type MealTabId,
} from './data/menus';
import {playTickSound, playWinChime} from './utils/sound';

// 룰렛이 도는 시간 (밀리초) = 3초
const SPIN_DURATION_MS = 3000;
// localStorage 에 저장할 때 쓰는 이름(키). 뒤의 -v1 은 저장 형식이 바뀌면 숫자를 올려 옛 데이터와 섞이지 않게 하려는 것
const MENUS_BY_TAB_KEY = 'roulette-menus-by-tab-v1';
const LEGACY_LUNCH_MENUS_KEY = 'lunch-roulette-menus-v1';
const HISTORY_BY_TAB_KEY = 'roulette-history-by-tab-v1';
const ACTIVE_TAB_KEY = 'roulette-active-tab-v1';

// 룰렛 상태 3가지 : 멈춤(IDLE) → 도는 중(SPINNING) → 결과 표시(RESULT)
type SpinPhase = 'IDLE' | 'SPINNING' | 'RESULT';
// 탭 이름(lunch·dinner·snack)마다 메뉴 목록 / 기록을 따로 가지는 객체 타입
type MenusByTab = Record<MealTabId, LunchMenu[]>;
type HistoryByTab = Record<MealTabId, string[]>;

// 룰렛이 rotationDeg 만큼 돌았을 때 위쪽 바늘이 가리키는 칸 번호를 구한다
// 바퀴가 시계 방향으로 돌면 바늘은 반대로 움직이는 셈이라 -rotationDeg 를 쓰고, 0~359 로 맞춘 뒤 칸 크기로 나눈다
function getMenuIndexAtRotation(rotationDeg: number, count: number): number {
  const sliceAngle = 360 / count;
  const normalized = (((-rotationDeg % 360) + 360) % 360);
  return Math.floor(normalized / sliceAngle) % count;
}

// 처음엔 빠르고 끝에서 천천히 멈추는 움직임 공식 (t : 0 → 1 진행률)
function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

// localStorage 에서 읽은 값이 올바른 메뉴 배열인지 검사 (누가 값을 망가뜨렸어도 앱이 멈추지 않게)
function isValidMenuArray(value: unknown): value is LunchMenu[] {
  if (!Array.isArray(value)) return false;
  const valid = value.filter(
    (item): item is LunchMenu =>
      Boolean(item) &&
      typeof item.id === 'string' &&
      typeof item.name === 'string' &&
      item.name.trim().length > 0 &&
      typeof item.color === 'string' &&
      typeof item.textColor === 'string' &&
      typeof item.surfaceTint === 'string',
  );
  return valid.length >= MIN_MENU_COUNT;
}

// 탭마다 기본 메뉴 목록 (data/menus.ts 에 정의)
function createDefaultMenusByTab(): MenusByTab {
  return {
    lunch: getTabConfig('lunch').defaultMenus,
    dinner: getTabConfig('dinner').defaultMenus,
    snack: getTabConfig('snack').defaultMenus,
  };
}

// 저장된 메뉴 목록을 읽는다. 없거나 망가졌으면 기본 메뉴를 쓴다
function loadMenusByTab(): MenusByTab {
  const defaults = createDefaultMenusByTab();
  try {
    const raw = window.localStorage.getItem(MENUS_BY_TAB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Record<MealTabId, unknown>>;
      return {
        lunch: isValidMenuArray(parsed.lunch)
          ? parsed.lunch.slice(0, MAX_MENU_COUNT)  // 메뉴 개수 상한을 넘으면 앞에서부터 MAX_MENU_COUNT 개만 쓴다
          : defaults.lunch,
        dinner: isValidMenuArray(parsed.dinner)
          ? parsed.dinner.slice(0, MAX_MENU_COUNT)
          : defaults.dinner,
        snack: isValidMenuArray(parsed.snack)
          ? parsed.snack.slice(0, MAX_MENU_COUNT)
          : defaults.snack,
      };
    }

    // 이전 버전에서 점심 메뉴를 수정해 둔 경우 자연스럽게 이어받기
    const legacyLunch = window.localStorage.getItem(LEGACY_LUNCH_MENUS_KEY);
    if (legacyLunch) {
      const parsedLegacy = JSON.parse(legacyLunch);
      if (isValidMenuArray(parsedLegacy)) {
        return {
          ...defaults,
          lunch: parsedLegacy.slice(0, MAX_MENU_COUNT),
        };
      }
    }
  } catch {
    // 브라우저 저장소 접근 실패 시 기본값 사용
  }
  return defaults;
}

// 탭별 최근 당첨 기록 (최대 5개)
function loadHistoryByTab(): HistoryByTab {
  const empty: HistoryByTab = {lunch: [], dinner: [], snack: []};
  try {
    const raw = window.localStorage.getItem(HISTORY_BY_TAB_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<Record<MealTabId, unknown>>;
    return {
      lunch: Array.isArray(parsed.lunch) ? parsed.lunch.slice(0, 5) : [],
      dinner: Array.isArray(parsed.dinner) ? parsed.dinner.slice(0, 5) : [],
      snack: Array.isArray(parsed.snack) ? parsed.snack.slice(0, 5) : [],
    };
  } catch {
    return empty;
  }
}

// 마지막으로 보던 탭. 저장된 값이 없거나 이상하면 점심 탭
function loadActiveTab(): MealTabId {
  try {
    const saved = window.localStorage.getItem(ACTIVE_TAB_KEY);
    if (saved === 'lunch' || saved === 'dinner' || saved === 'snack') {
      return saved;
    }
  } catch {
    // 무시
  }
  return 'lunch';
}

// 화면 컴포넌트. useState 의 값이 바뀌면 React 가 화면을 다시 그린다
export default function App() {
  // useState(함수) : 처음 한 번만 함수를 실행해 localStorage 에서 초깃값을 읽는다
  const [activeTab, setActiveTab] = useState<MealTabId>(loadActiveTab);
  const [menusByTab, setMenusByTab] = useState<MenusByTab>(loadMenusByTab);
  const [historyByTab, setHistoryByTab] = useState<HistoryByTab>(loadHistoryByTab);

  // 메뉴 추가 입력 칸의 글자와, 입력이 잘못됐을 때 보여 줄 안내 문구
  const [newMenuName, setNewMenuName] = useState<string>('');
  const [formNotice, setFormNotice] = useState<string | null>(null);

  // 룰렛 상태 · 회전 각도 · 바늘 흔들림 · 당첨 메뉴 · 진행률(0~1) · 꽃가루 재생 번호 · 소리 켜짐
  const [phase, setPhase] = useState<SpinPhase>('IDLE');
  const [rotation, setRotation] = useState<number>(0);
  const [pointerKick, setPointerKick] = useState<number>(0);
  const [winner, setWinner] = useState<LunchMenu | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [confettiKey, setConfettiKey] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // useRef : 값이 바뀌어도 화면을 다시 그리지 않는 보관함. 애니메이션 도중 최신 값을 읽고 쓰는 데 쓴다
  const rotationRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);  // requestAnimationFrame 번호 (애니메이션을 멈출 때 필요)
  const kickTimeoutRef = useRef<number | null>(null);
  const soundEnabledRef = useRef<boolean>(soundEnabled);

  // useMemo : activeTab 이 바뀔 때만 다시 계산한다
  const tabConfig = useMemo(() => getTabConfig(activeTab), [activeTab]);
  const menus = menusByTab[activeTab];
  const history = historyByTab[activeTab];

  // 소리 설정을 ref 에도 복사 → 애니메이션 함수 안에서 최신 설정을 읽을 수 있다
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // 아래 useEffect 들 : 값이 바뀔 때마다 localStorage 에 저장한다 ([ ] 안의 값이 바뀔 때 실행)
  useEffect(() => {
    try {
      window.localStorage.setItem(ACTIVE_TAB_KEY, activeTab);
    } catch {
      // 무시
    }
  }, [activeTab]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MENUS_BY_TAB_KEY, JSON.stringify(menusByTab));
    } catch {
      // 브라우저 저장소 접근 불가 시 무시
    }
  }, [menusByTab]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_BY_TAB_KEY, JSON.stringify(historyByTab));
    } catch {
      // 브라우저 저장소 접근 불가 시 무시
    }
  }, [historyByTab]);

  // 컴포넌트가 화면에서 사라질 때 돌던 애니메이션과 타이머를 정리한다 (정리 함수)
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (kickTimeoutRef.current !== null) window.clearTimeout(kickTimeoutRef.current);
    };
  }, []);

  // 지금 바늘이 가리키는 메뉴 (돌아가는 동안 화면에 실시간으로 보여 준다)
  const currentPointerMenu = useMemo(() => {
    const idx = getMenuIndexAtRotation(rotation, menus.length);
    return menus[idx] ?? menus[0];
  }, [rotation, menus]);

  // 기본 메뉴에서 바뀌었는지 → '기본 메뉴로 되돌리기' 버튼을 보여 줄지 정한다
  const isCustomized = useMemo(() => {
    const defaults = tabConfig.defaultMenus;
    if (menus.length !== defaults.length) return true;
    return menus.some((m, idx) => m.name !== defaults[idx].name);
  }, [menus, tabConfig]);

  // 한 칸의 당첨 확률 % (모든 칸이 같은 크기이므로 100 / 칸 수). 20.0 → 20 처럼 .0 은 떼어 낸다
  const sharePercent = useMemo(() => {
    const raw = (100 / menus.length).toFixed(1);
    return raw.endsWith('.0') ? raw.slice(0, -2) : raw;
  }, [menus.length]);

  // 탭 바꾸기 : 도는 중에는 막고, 결과·입력 칸을 비운다
  const handleSelectTab = (nextTab: MealTabId) => {
    if (phase === 'SPINNING' || nextTab === activeTab) return;
    setActiveTab(nextTab);
    setPhase('IDLE');
    setWinner(null);
    setNewMenuName('');
    setFormNotice(null);
  };

  // 룰렛 돌리기 : 당첨 칸을 먼저 무작위로 정해 두고, 그 칸에서 멈추도록 끝 각도를 거꾸로 계산한다
  const handleSpin = useCallback(() => {
    if (phase === 'SPINNING' || menus.length < MIN_MENU_COUNT) return;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    setFormNotice(null);

    const spinningTab = activeTab;
    const activeMenus = menus;
    const sliceAngle = 360 / activeMenus.length;
    const startRotation = rotationRef.current;
    const targetSliceIndex = Math.floor(Math.random() * activeMenus.length);  // 0 ~ (칸 수 - 1) 중 무작위 → 당첨 칸

    // 경계선에 걸치지 않도록 칸 안쪽에 안전하게 멈추도록 각도 설정
    const margin = Math.min(8, sliceAngle * 0.18);
    const insideOffset = margin + Math.random() * (sliceAngle - margin * 2);
    const desiredOriginalAngle = targetSliceIndex * sliceAngle + insideOffset;

    // 지금 각도와 목표 각도를 0~359 로 맞춰 '앞으로 얼마나 더 돌아야 하는지(deltaMod)' 를 구한다
    const currentMod = ((startRotation % 360) + 360) % 360;
    const targetMod = (360 - desiredOriginalAngle) % 360;
    const deltaMod = (targetMod - currentMod + 360) % 360;

    // 운영체제에서 '동작 줄이기' 를 켠 사용자는 1바퀴만, 아니면 6바퀴를 더 돌린다 (접근성 배려)
    const prefersReducedMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const extraTurns = prefersReducedMotion ? 1 : 6;
    const totalDelta = 360 * extraTurns + deltaMod;
    const endRotation = startRotation + totalDelta;

    setPhase('SPINNING');
    setProgress(0);
    setWinner(null);

    // 칸 경계를 지날 때마다 '틱' 소리와 바늘 흔들림을 내려고 지난 경계 번호를 기억한다
    let lastBoundaryIndex = Math.floor(startRotation / sliceAngle);
    const startTime = performance.now();

    // step : 브라우저가 화면을 새로 그릴 때마다(초당 약 60번) 불리는 함수. 진행률에 맞춰 각도를 바꾼다
    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / SPIN_DURATION_MS, 1);
      const eased = easeOutQuart(t);

      const nextRotation = startRotation + totalDelta * eased;

      rotationRef.current = nextRotation;
      setRotation(nextRotation);
      setProgress(t);

      // 새 칸 경계를 넘었으면 바늘을 -16도 튕기고 65ms 뒤 제자리로, 소리가 켜져 있으면 틱 소리
      const currentBoundaryIndex = Math.floor(nextRotation / sliceAngle);
      if (!prefersReducedMotion && currentBoundaryIndex !== lastBoundaryIndex) {
        lastBoundaryIndex = currentBoundaryIndex;
        setPointerKick(-16);
        if (kickTimeoutRef.current !== null) {
          window.clearTimeout(kickTimeoutRef.current);
        }
        kickTimeoutRef.current = window.setTimeout(() => {
          setPointerKick(0);
        }, 65);
        if (soundEnabledRef.current) {
          playTickSound();
        }
      }

      // 아직 3초가 안 됐으면 다음 프레임 예약, 다 됐으면 결과 처리
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        const finalRotation = endRotation;
        rotationRef.current = finalRotation;
        setRotation(finalRotation);
        setPointerKick(0);
        setProgress(1);

        // 멈춘 각도에서 바늘이 가리키는 칸 = 처음에 정한 당첨 칸
        const winningIdx = getMenuIndexAtRotation(finalRotation, activeMenus.length);
        const winningMenu = activeMenus[winningIdx];

        setWinner(winningMenu);
        setPhase('RESULT');
        setConfettiKey((prev) => prev + 1);  // 번호를 바꿔 꽃가루 컴포넌트를 다시 터뜨린다
        // 기록 맨 앞에 당첨 메뉴를 넣고 5개까지만 남긴다
        setHistoryByTab((prev) => ({
          ...prev,
          [spinningTab]: [winningMenu.name, ...prev[spinningTab]].slice(0, 5),
        }));

        if (soundEnabledRef.current) {
          playWinChime();
        }
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [phase, menus, activeTab]);  // [ ] 안의 값이 바뀔 때만 함수를 새로 만든다 (useCallback)

  // 메뉴 추가 : 빈 이름 · 개수 초과 · 중복 이름을 차례로 검사한 뒤 추가한다
  const handleAddMenu = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();  // 폼 제출 시 페이지가 새로고침되는 기본 동작을 막는다
    if (phase === 'SPINNING') return;

    const trimmed = newMenuName.trim();
    if (!trimmed) {
      setFormNotice('추가할 메뉴 이름을 입력해 주세요.');
      return;
    }

    if (menus.length >= MAX_MENU_COUNT) {
      setFormNotice(`메뉴는 최대 ${MAX_MENU_COUNT}개까지 넣을 수 있습니다.`);
      return;
    }

    if (menus.some((item) => item.name === trimmed)) {
      setFormNotice('이미 목록에 있는 메뉴입니다.');
      return;
    }

    const colorChoice = pickNextWheelColor(menus, tabConfig.palette);  // 이미 쓰인 색과 겹치지 않는 다음 색을 고른다
    const added: LunchMenu = {
      id: `custom-${activeTab}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,  // 겹치지 않는 고유 id : 탭 이름 + 현재 시각 + 무작위 4글자
      name: trimmed,
      ...colorChoice,
      category: '직접 추가',
      tagline: `${trimmed}, 오늘 ${tabConfig.label}으로 딱 좋아요!`,
    };

    // state 는 직접 고치지 않고 새 객체를 만들어 바꾼다 (...prev 로 다른 탭은 그대로 복사)
    setMenusByTab((prev) => ({
      ...prev,
      [activeTab]: [...prev[activeTab], added],
    }));
    setNewMenuName('');
    setFormNotice(null);
    if (phase === 'RESULT') {
      setPhase('IDLE');
      setWinner(null);
    }
  };

  // 메뉴 삭제 : 최소 개수보다 적어지면 막는다
  const handleDeleteMenu = (idToDelete: string) => {
    if (phase === 'SPINNING') return;

    if (menus.length <= MIN_MENU_COUNT) {
      setFormNotice(`메뉴는 최소 ${MIN_MENU_COUNT}개 이상 있어야 합니다.`);
      return;
    }

    setMenusByTab((prev) => ({
      ...prev,
      [activeTab]: prev[activeTab].filter((item) => item.id !== idToDelete),  // filter : 지울 id 가 아닌 메뉴만 남긴다
    }));
    setFormNotice(null);

    if (winner?.id === idToDelete || phase === 'RESULT') {
      setWinner(null);
      setPhase('IDLE');
    }
  };

  // 지금 탭의 메뉴를 기본 목록으로 되돌린다
  const handleResetMenus = () => {
    if (phase === 'SPINNING') return;
    setMenusByTab((prev) => ({
      ...prev,
      [activeTab]: tabConfig.defaultMenus,
    }));
    setNewMenuName('');
    setFormNotice(null);
    setWinner(null);
    setPhase('IDLE');
  };

  const handleClearHistory = () => {
    setHistoryByTab((prev) => ({
      ...prev,
      [activeTab]: [],
    }));
  };

  const remainingSeconds = Math.max(0, Math.ceil((1 - progress) * 3));  // 진행률로 남은 초(3 → 0)를 계산해 버튼에 보여 준다
  const isAtMax = menus.length >= MAX_MENU_COUNT;
  const isAtMin = menus.length <= MIN_MENU_COUNT;
  // 꽃가루 색 = 지금 탭의 룰렛 색 중 8개
  const confettiColors = useMemo(
    () => tabConfig.palette.slice(0, 8).map((c) => c.color),
    [tabConfig],
  );

  // 화면 구성 : 꽃가루 → 위쪽 헤더(탭·소리 버튼) → 룰렛과 돌리기 버튼 → 메뉴 편집 → 최근 기록
  return (
    <div
      className="flex min-h-dvh flex-col text-stone-900 transition-colors duration-300"
      style={{backgroundColor: tabConfig.pageBg}}
    >
      <ConfettiBurst triggerKey={confettiKey} colors={confettiColors} />

      {/* 상단 헤더 */}
      <header
        className="sticky top-0 z-30 border-b border-stone-200/80 backdrop-blur-md transition-colors duration-300"
        style={{backgroundColor: tabConfig.headerBg}}
      >
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <h1 className="font-display shrink-0 whitespace-nowrap text-2xl tracking-tight text-stone-900 sm:text-[26px]">
            오늘 뭐 먹지?
          </h1>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-200/60 hover:text-stone-900 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
            aria-pressed={soundEnabled}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-4 w-4 text-stone-800" aria-hidden="true" />
                <span>효과음 켜짐</span>
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4 text-stone-400" aria-hidden="true" />
                <span className="text-stone-500">효과음 꺼짐</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-5 sm:px-6 sm:py-8">
        {/* 상단 점심 · 저녁 · 간식 탭 */}
        <div className="mb-6 flex justify-center sm:mb-8">
          <div
            role="tablist"
            aria-label="식사 시간대 선택"
            className="grid w-full max-w-md grid-cols-3 gap-1.5 rounded-2xl border border-stone-200/90 bg-white/85 p-1.5 shadow-sm"
          >
            {MEAL_TABS.map((tab) => {
              const isSelected = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  disabled={phase === 'SPINNING'}
                  onClick={() => handleSelectTab(tab.id)}
                  style={isSelected ? {backgroundColor: tab.accentColor} : undefined}
                  className={`min-h-[44px] whitespace-nowrap rounded-xl px-4 py-2 text-sm font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 disabled:cursor-not-allowed ${
                    isSelected
                      ? 'text-white shadow-sm'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 disabled:opacity-50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* 왼쪽: 룰렛 휠 + 돌리기 버튼 */}
          <section
            aria-label={`${tabConfig.label} 메뉴 룰렛`}
            className="flex flex-col items-center lg:col-span-6"
          >
            <RouletteWheel
              menus={menus}
              rotation={rotation}
              pointerKick={pointerKick}
              isSpinning={phase === 'SPINNING'}
              winnerId={winner?.id ?? null}
              rimColor={tabConfig.rimColor}
              tabLabel={tabConfig.label}
              onCenterClick={handleSpin}
            />

            <div className="mt-6 w-full max-w-[330px] sm:max-w-[390px]">
              <button
                type="button"
                onClick={handleSpin}
                disabled={phase === 'SPINNING' || menus.length < MIN_MENU_COUNT}
                style={{
                  backgroundColor: phase === 'SPINNING' ? '#292524' : tabConfig.accentColor,
                }}
                className="flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 text-lg font-bold text-white shadow-lg transition-all duration-150 hover:brightness-95 active:scale-[0.98] disabled:cursor-not-allowed disabled:shadow-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-stone-400"
              >
                <RotateCw
                  className={`h-5 w-5 ${phase === 'SPINNING' ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>
                  {phase === 'SPINNING'
                    ? `룰렛 돌아가는 중 (${remainingSeconds}초)`
                    : phase === 'RESULT'
                      ? '다시 돌리기'
                      : '돌리기'}
                </span>
              </button>
            </div>
          </section>

          {/* 오른쪽: 결과 안내 + 편집 가능한 메뉴 목록 + 최근 기록 */}
          <section className="flex flex-col gap-6 lg:col-span-6">
            {/* 결과 발표 카드 */}
            <div
              aria-live="polite"
              className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8"
            >
              {phase === 'IDLE' && (
                <div>
                  <p className="text-sm font-medium text-stone-500">{tabConfig.kicker}</p>
                  <h2 className="mt-2 font-display text-3xl leading-tight text-stone-900 text-balance sm:text-4xl">
                    {tabConfig.idleQuestion}
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-stone-600">
                    &lsquo;돌리기&rsquo; 버튼을 누르면 {menus.length}가지 메뉴 중 하나를 3초 만에 골라 줍니다.
                  </p>
                </div>
              )}

              {phase === 'SPINNING' && (
                <div>
                  <p className="text-sm font-medium text-stone-500">
                    두구두구 · 현재 가리키는 메뉴
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <span
                      className="inline-block h-4 w-4 shrink-0 rounded-full"
                      style={{backgroundColor: currentPointerMenu.color}}
                      aria-hidden="true"
                    />
                    <h2 className="font-display text-4xl leading-tight text-stone-900 sm:text-5xl">
                      {currentPointerMenu.name}
                    </h2>
                  </div>

                  {/* 3초 진행 바 */}
                  <div className="mt-5">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full transition-[width] duration-75 ease-linear"
                        style={{
                          width: `${Math.round(progress * 100)}%`,
                          backgroundColor: tabConfig.accentColor,
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {phase === 'RESULT' && winner && (
                <div key={confettiKey} className="animate-pop-in">
                  <div className="flex items-center gap-2 text-sm font-medium text-stone-500">
                    <span>{tabConfig.resultKicker}</span>
                    {winner.category && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{winner.category}</span>
                      </>
                    )}
                  </div>

                  <h2 className="mt-2 font-display text-4xl leading-tight text-stone-900 text-balance sm:text-5xl">
                    {tabConfig.titlePrefix}{' '}
                    <span
                      className="inline-block underline decoration-4 underline-offset-8"
                      style={{textDecorationColor: winner.color}}
                    >
                      {winner.name}
                    </span>
                    !
                  </h2>

                  {winner.tagline && (
                    <p className="mt-4 text-base leading-relaxed text-stone-600">
                      {winner.tagline}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* 메뉴 목록 및 편집 */}
            <div>
              <div className="mb-3 flex items-center justify-between gap-3 px-1">
                <div className="flex items-baseline gap-2">
                  <h3 className="text-sm font-bold text-stone-700">
                    {tabConfig.label} 메뉴 후보
                  </h3>
                  <span className="text-xs text-stone-500 tabular-nums">
                    {menus.length}/{MAX_MENU_COUNT}개 · 각 {sharePercent}%
                  </span>
                </div>

                {isCustomized && (
                  <button
                    type="button"
                    onClick={handleResetMenus}
                    disabled={phase === 'SPINNING'}
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-200/70 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>기본 메뉴로 되돌리기</span>
                  </button>
                )}
              </div>

              <ul className="grid grid-cols-2 gap-2.5">
                {menus.map((menu) => {
                  const isWinner = phase === 'RESULT' && winner?.id === menu.id;
                  return (
                    <li
                      key={menu.id}
                      className={`flex min-h-[48px] items-center justify-between gap-2 rounded-2xl border py-1.5 pl-3.5 pr-1.5 transition-colors ${
                        isWinner
                          ? 'border-stone-900 bg-white shadow-sm'
                          : 'border-stone-200/80 bg-white/80'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full"
                          style={{backgroundColor: menu.color}}
                          aria-hidden="true"
                        />
                        <span
                          className={`truncate text-sm font-bold ${
                            isWinner ? 'text-stone-900' : 'text-stone-700'
                          }`}
                        >
                          {menu.name}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteMenu(menu.id)}
                        disabled={phase === 'SPINNING' || isAtMin}
                        aria-label={`${menu.name} 메뉴 삭제`}
                        title={
                          isAtMin
                            ? `최소 ${MIN_MENU_COUNT}개의 메뉴가 필요합니다`
                            : `${menu.name} 삭제`
                        }
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* 메뉴 목록 아래 입력 칸 + 추가 버튼 */}
              <form onSubmit={handleAddMenu} className="mt-3 flex items-stretch gap-2">
                <label htmlFor="new-menu-input" className="sr-only">
                  새 {tabConfig.label} 메뉴 이름 입력
                </label>
                <input
                  id="new-menu-input"
                  type="text"
                  value={newMenuName}
                  onChange={(e) => {
                    setNewMenuName(e.target.value);
                    if (formNotice) setFormNotice(null);
                  }}
                  disabled={phase === 'SPINNING' || isAtMax}
                  maxLength={12}
                  placeholder={
                    isAtMax
                      ? `최대 ${MAX_MENU_COUNT}개까지 넣을 수 있습니다`
                      : `새 ${tabConfig.label} 메뉴 입력`
                  }
                  className="min-h-[48px] flex-1 rounded-2xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/15 disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-400"
                />
                <button
                  type="submit"
                  disabled={phase === 'SPINNING' || isAtMax}
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl bg-stone-900 px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-stone-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-stone-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>추가</span>
                </button>
              </form>

              <div className="mt-2 min-h-[20px] px-1">
                {formNotice ? (
                  <p role="alert" className="text-xs font-medium text-[#E11D48]">
                    {formNotice}
                  </p>
                ) : (
                  <p className="text-xs text-stone-500">
                    {tabConfig.label} 메뉴는 {MIN_MENU_COUNT}개부터 {MAX_MENU_COUNT}개까지 바꿀 수 있으며, 이 브라우저에 자동 저장됩니다.
                  </p>
                )}
              </div>
            </div>

            {/* 최근 뽑힌 메뉴 기록 */}
            {history.length > 0 && (
              <div className="border-t border-stone-200/80 pt-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-stone-600">
                    <span className="font-bold text-stone-700">최근 {tabConfig.label} 기록</span>
                    <span aria-hidden="true" className="text-stone-300">
                      |
                    </span>
                    {history.map((item, idx) => (
                      <span key={`${item}-${idx}`} className="inline-flex items-center gap-2">
                        <span className={idx === 0 ? 'font-bold text-stone-900' : 'text-stone-600'}>
                          {item}
                        </span>
                        {idx < history.length - 1 && (
                          <span aria-hidden="true" className="text-stone-300">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleClearHistory}
                    aria-label="최근 기록 지우기"
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-500 transition-colors hover:bg-stone-200/60 hover:text-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>지우기</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
