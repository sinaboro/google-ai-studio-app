// App.tsx : 고양이 장난 게임의 규칙과 상태를 모두 관리한다 (그림은 components/ 의 컴포넌트가 그린다)
// 규칙 : 집사가 일하는 동안 장난을 쳐서 점수를 얻는다. 집사가 돌아볼 때 장난치면 들킨다
// 장난마다 집사 분노가 오르고 100% 가 되면 게임 끝. 츄르를 먹거나 들켰을 때 귀여운 척하면 분노가 내려간다
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActionDock } from './components/ActionDock';
import { GameOverOverlay } from './components/GameOverOverlay';
import { GameSceneSvg } from './components/GameSceneSvg';
import { HudBar } from './components/HudBar';
import { TitleOverlay } from './components/TitleOverlay';
import {
  BUTLER_NAG_LINES,
  ButlerState,
  CAT_HOME_POS,
  CatPose,
  CHURU_ANGER_RELIEF,
  CHURU_DURATION_MS,
  CHURU_SPAWN_SPOTS,
  ChuruItem,
  COMBO_WINDOW_MS,
  CUTE_ANGER_RELIEF,
  FloatingPopup,
  GamePhase,
  MISCHIEF_CONFIGS,
  MischiefCounts,
  MischiefType,
  ScoreRecord,
  STAGE_INTERVAL_MS,
} from './types/game';
import { soundEngine } from './utils/sound';

// localStorage 에 최고 점수와 TOP5 기록을 저장할 때 쓰는 이름
const BEST_SCORE_KEY = 'sneaky_cat_best_score_v1';
const TOP5_RECORDS_KEY = 'sneaky_cat_top5_v1';

// 새 게임을 시작할 때 되돌릴 초깃값
const INITIAL_COUNTS: MischiefCounts = {
  cup: 0,
  pot: 0,
  tissue: 0,
  sofa: 0,
  keyboard: 0,
  cuteSaves: 0,
  churuEaten: 0,
  maxCombo: 1,
};

// 장난별 쿨타임 중인지 (true 면 버튼이 잠긴다)
const INITIAL_COOLDOWNS: Record<MischiefType, boolean> = {
  cup: false,
  pot: false,
  tissue: false,
  sofa: false,
  keyboard: false,
};

// 저장된 TOP5 기록을 읽는다. 형식이 이상한 항목은 버리고 점수 높은 순으로 5개만
function loadTopRecords(): ScoreRecord[] {
  try {
    const raw = localStorage.getItem(TOP5_RECORDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is ScoreRecord =>
          typeof item === 'object' &&
          item !== null &&
          typeof item.id === 'string' &&
          typeof item.score === 'number' &&
          typeof item.date === 'string'
      )
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  } catch {
    return [];
  }
}

// 2026.12.04 15:30 형태로 날짜 만들기 (padStart 로 한 자리 숫자 앞에 0)
function formatKoreanDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${year}.${month}.${day} ${hours}:${minutes}`;
}

export default function App() {
  // 화면에 보여 줄 값들 : 바뀌면 React 가 화면을 다시 그린다
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [score, setScore] = useState(0);
  const [topRecords, setTopRecords] = useState<ScoreRecord[]>(() => loadTopRecords());
  // 최고 점수 = TOP5 1등과 옛 버전에서 저장한 최고 점수 중 큰 값
  const [bestScore, setBestScore] = useState<number>(() => {
    const records = loadTopRecords();
    const top1 = records[0]?.score ?? 0;
    try {
      const legacy = parseInt(localStorage.getItem(BEST_SCORE_KEY) || '0', 10) || 0;
      return Math.max(top1, legacy);
    } catch {
      return top1;
    }
  });
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [stage, setStage] = useState(1);
  const [stageBanner, setStageBanner] = useState<{ key: number; stage: number } | null>(null);
  const [anger, setAnger] = useState(0);
  const [combo, setCombo] = useState(1);
  const [comboBanner, setComboBanner] = useState<{ key: number; combo: number } | null>(null);
  const [butlerState, setButlerState] = useState<ButlerState>('WORKING');
  const [butlerNagLine, setButlerNagLine] = useState<string>(BUTLER_NAG_LINES[0]);
  const [catPose, setCatPose] = useState<CatPose>('IDLE');
  const [catPos, setCatPos] = useState(CAT_HOME_POS);
  // 장난 결과로 바뀐 물건 모습 (깨진 컵, 넘어진 화분 등)
  const [cupBroken, setCupBroken] = useState(false);
  const [potFallen, setPotFallen] = useState(false);
  const [tissueUnraveled, setTissueUnraveled] = useState(false);
  const [sofaScratched, setSofaScratched] = useState(false);
  const [keyboardStomped, setKeyboardStomped] = useState(false);
  const [churuItem, setChuruItem] = useState<ChuruItem | null>(null);
  const [cooldowns, setCooldowns] = useState<Record<MischiefType, boolean>>(INITIAL_COOLDOWNS);
  const [counts, setCounts] = useState<MischiefCounts>(INITIAL_COUNTS);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [muted, setMuted] = useState(false);

  // ref : 타이머 안에서도 항상 최신 값을 읽으려고 쓴다 (state 는 타이머를 만든 순간의 옛 값에 묶일 수 있다)
  const phaseRef = useRef<GamePhase>('TITLE');
  const butlerStateRef = useRef<ButlerState>('WORKING');
  const angerRef = useRef(0);
  const scoreRef = useRef(0);
  const stageRef = useRef(1);
  const bestScoreRef = useRef(bestScore);
  const topRecordsRef = useRef(topRecords);
  const comboRef = useRef(1);
  const lastMischiefTimeRef = useRef(0);
  const comboBannerKeyRef = useRef(1);
  const stageBannerKeyRef = useRef(1);
  const lastNagIndexRef = useRef(-1);
  const isActingRef = useRef(false);
  const catPosRef = useRef(CAT_HOME_POS);
  const meltUsedThisTurnRef = useRef(false);
  const popupIdRef = useRef(1);
  const churuIdRef = useRef(1);

  // 타이머 번호 보관 (나중에 취소하려고)
  const allTimersRef = useRef<Set<number>>(new Set());
  const butlerCycleTimerRef = useRef<number | null>(null);
  const returnHomeTimerRef = useRef<number | null>(null);
  const comboResetTimerRef = useRef<number | null>(null);
  const stageIntervalRef = useRef<number | null>(null);
  const churuSpawnTimerRef = useRef<number | null>(null);
  const churuDespawnTimerRef = useRef<number | null>(null);

  // setTimeout 을 만들 때마다 번호를 모아 둔다 → 게임이 끝나면 한 번에 모두 취소할 수 있다
  const registerTimer = useCallback((fn: () => void, delayMs: number): number => {
    const id = window.setTimeout(() => {
      allTimersRef.current.delete(id);
      fn();
    }, delayMs);
    allTimersRef.current.add(id);
    return id;
  }, []);

  const clearButlerTimer = useCallback(() => {
    if (butlerCycleTimerRef.current !== null) {
      window.clearTimeout(butlerCycleTimerRef.current);
      allTimersRef.current.delete(butlerCycleTimerRef.current);
      butlerCycleTimerRef.current = null;
    }
  }, []);

  const clearComboTimer = useCallback(() => {
    if (comboResetTimerRef.current !== null) {
      window.clearTimeout(comboResetTimerRef.current);
      allTimersRef.current.delete(comboResetTimerRef.current);
      comboResetTimerRef.current = null;
    }
  }, []);

  const clearChuruTimers = useCallback(() => {
    if (churuSpawnTimerRef.current !== null) {
      window.clearTimeout(churuSpawnTimerRef.current);
      allTimersRef.current.delete(churuSpawnTimerRef.current);
      churuSpawnTimerRef.current = null;
    }
    if (churuDespawnTimerRef.current !== null) {
      window.clearTimeout(churuDespawnTimerRef.current);
      allTimersRef.current.delete(churuDespawnTimerRef.current);
      churuDespawnTimerRef.current = null;
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    allTimersRef.current.forEach((id) => window.clearTimeout(id));
    allTimersRef.current.clear();
    if (stageIntervalRef.current !== null) {
      window.clearInterval(stageIntervalRef.current);
      stageIntervalRef.current = null;
    }
    butlerCycleTimerRef.current = null;
    returnHomeTimerRef.current = null;
    comboResetTimerRef.current = null;
    churuSpawnTimerRef.current = null;
    churuDespawnTimerRef.current = null;
  }, []);

  // 콤보를 1 로 되돌린다. 콤보가 있었는지 돌려줘서 말풍선 문구에 쓴다
  const resetCombo = useCallback(() => {
    clearComboTimer();
    const hadCombo = comboRef.current > 1;
    comboRef.current = 1;
    lastMischiefTimeRef.current = 0;
    setCombo(1);
    setComboBanner(null);
    return hadCombo;
  }, [clearComboTimer]);

  // 점수 말풍선을 띄우고 1.15초 뒤에 지운다
  const addPopup = useCallback(
    (x: number, y: number, text: string, tone: FloatingPopup['tone'], subText?: string) => {
      const id = popupIdRef.current++;
      setPopups((prev) => [...prev, { id, x, y, text, subText, tone }]);
      registerTimer(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 1150);
    },
    [registerTimer]
  );

  // 잔소리 대사를 무작위로 고르되, 바로 전 대사와 같으면 다음 대사로 바꾼다
  const pickRandomNagLine = useCallback((): string => {
    let idx = Math.floor(Math.random() * BUTLER_NAG_LINES.length);
    if (BUTLER_NAG_LINES.length > 1 && idx === lastNagIndexRef.current) {
      idx = (idx + 1) % BUTLER_NAG_LINES.length;
    }
    lastNagIndexRef.current = idx;
    return BUTLER_NAG_LINES[idx];
  }, []);

  // 츄르 예약 함수를 ref 에 담아 두는 이유 : 타이머 안에서 자기 자신을 다시 부를 때 항상 최신 함수를 쓰려고
  const scheduleNextChuruRef = useRef<() => void>(() => {});

  // 8~13.5초 뒤 츄르를 무작위 위치에 놓고, 5초 동안 안 먹으면 사라진 뒤 다음 츄르를 예약한다
  const scheduleNextChuru = useCallback(() => {
    clearChuruTimers();
    if (phaseRef.current !== 'PLAYING') return;

    const delayMs = 8000 + Math.random() * 5500;
    churuSpawnTimerRef.current = registerTimer(() => {
      if (phaseRef.current !== 'PLAYING') return;
      const spot = CHURU_SPAWN_SPOTS[Math.floor(Math.random() * CHURU_SPAWN_SPOTS.length)];
      const itemId = churuIdRef.current++;
      setChuruItem({ id: itemId, x: spot.x, y: spot.y });

      churuDespawnTimerRef.current = registerTimer(() => {
        setChuruItem((curr) => (curr && curr.id === itemId ? null : curr));
        if (phaseRef.current === 'PLAYING') {
          scheduleNextChuruRef.current();
        }
      }, CHURU_DURATION_MS);
    }, delayMs);
  }, [clearChuruTimers, registerTimer]);

  useEffect(() => {
    scheduleNextChuruRef.current = scheduleNextChuru;
  }, [scheduleNextChuru]);

  const scheduleButlerCycleRef = useRef<() => void>(() => {});

  // 장난치다 들켰을 때 : 귀여운 척으로 분노 -10, 콤보 초기화, 1.55초 뒤 집사가 다시 일하러 간다
  // 한 번 돌아볼 때 한 번만 봐준다 (meltUsedThisTurnRef)
  const triggerCuteCaught = useCallback(
    (popupLocation: { x: number; y: number }) => {
      if (phaseRef.current !== 'PLAYING' || meltUsedThisTurnRef.current) {
        return;
      }
      meltUsedThisTurnRef.current = true;
      isActingRef.current = false;
      clearButlerTimer();

      if (returnHomeTimerRef.current !== null) {
        window.clearTimeout(returnHomeTimerRef.current);
        allTimersRef.current.delete(returnHomeTimerRef.current);
        returnHomeTimerRef.current = null;
      }

      const hadCombo = resetCombo();
      const nag = pickRandomNagLine();
      setButlerNagLine(nag);

      butlerStateRef.current = 'MELTED';
      setButlerState('MELTED');
      setCatPose('CUTE_CAUGHT');
      soundEngine.playCuteMeow();

      const nextAnger = Math.max(0, angerRef.current - CUTE_ANGER_RELIEF);
      angerRef.current = nextAnger;
      setAnger(nextAnger);

      setCounts((prev) => ({ ...prev, cuteSaves: prev.cuteSaves + 1 }));
      addPopup(
        popupLocation.x,
        popupLocation.y,
        '야옹...♡',
        'calm',
        hadCombo ? `분노 -${CUTE_ANGER_RELIEF}% · 콤보 초기화` : `분노 -${CUTE_ANGER_RELIEF}%`
      );

      butlerCycleTimerRef.current = registerTimer(() => {
        if (phaseRef.current !== 'PLAYING') return;
        setCatPose('IDLE');
        setCatPos(CAT_HOME_POS);
        catPosRef.current = CAT_HOME_POS;
        butlerStateRef.current = 'WORKING';
        setButlerState('WORKING');
        scheduleButlerCycleRef.current();
      }, 1550);
    },
    [addPopup, clearButlerTimer, pickRandomNagLine, registerTimer, resetCombo]
  );

  // 집사 행동 반복 : 일하기(무작위 시간) → 경고 → 돌아보기 → 다시 일하기
  // 단계가 오르고 분노가 높을수록 일하는 시간은 짧아지고 돌아보는 시간은 길어진다
  const scheduleButlerCycle = useCallback(() => {
    clearButlerTimer();
    if (phaseRef.current !== 'PLAYING') return;

    const currentStage = stageRef.current;
    const angerFactor = angerRef.current / 100;

    // 단계가 높을수록 일하는 시간이 짧다 (집사가 더 자주 돌아본다)
    const stageSpeedBoost = (currentStage - 1) * 520;
    const minWait = Math.max(1300, 3600 - stageSpeedBoost - angerFactor * 900);
    const maxWait = Math.max(2200, 5400 - stageSpeedBoost * 1.15 - angerFactor * 1100);
    const workingMs = minWait + Math.random() * (maxWait - minWait);

    // 단계가 높을수록 쳐다보는 시간이 길다
    const lookingMs = Math.min(4600, 2200 + (currentStage - 1) * 450);

    butlerCycleTimerRef.current = registerTimer(() => {
      if (phaseRef.current !== 'PLAYING') return;

      butlerStateRef.current = 'WARNING';
      setButlerState('WARNING');
      soundEngine.playButlerWarning();

      const warningMs = Math.max(750, 1100 - (currentStage - 1) * 60);

      butlerCycleTimerRef.current = registerTimer(() => {
        if (phaseRef.current !== 'PLAYING') return;

        meltUsedThisTurnRef.current = false;
        butlerStateRef.current = 'LOOKING';
        setButlerState('LOOKING');

        // 돌아보는 순간 고양이가 장난 중이었으면 바로 들킨다
        if (isActingRef.current) {
          triggerCuteCaught({
            x: catPosRef.current.x,
            y: catPosRef.current.y - 68,
          });
          return;
        }

        butlerCycleTimerRef.current = registerTimer(() => {
          if (phaseRef.current !== 'PLAYING') return;
          butlerStateRef.current = 'WORKING';
          setButlerState('WORKING');
          scheduleButlerCycleRef.current();
        }, lookingMs);
      }, warningMs);
    }, workingMs);
  }, [clearButlerTimer, registerTimer, triggerCuteCaught]);

  useEffect(() => {
    scheduleButlerCycleRef.current = scheduleButlerCycle;
  }, [scheduleButlerCycle]);

  // 게임 끝 : 타이머를 모두 멈추고, 이번 점수를 TOP5 에 넣어 정렬한 뒤 저장한다
  const finishGame = useCallback(() => {
    clearAllTimers();
    isActingRef.current = false;
    phaseRef.current = 'GAME_OVER';
    butlerStateRef.current = 'EXPLODED';
    setButlerState('EXPLODED');
    setChuruItem(null);
    setPhase('GAME_OVER');
    soundEngine.playGameOver();

    const finalScore = scoreRef.current;
    const newRecord: ScoreRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      score: finalScore,
      date: formatKoreanDate(new Date()),
      stage: stageRef.current,
    };

    const updatedTop = [...topRecordsRef.current, newRecord]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    topRecordsRef.current = updatedTop;
    setTopRecords(updatedTop);

    // 이번 기록이 TOP5 안에 들었는지, 1등(신기록)인지
    const madeTop5 = updatedTop.some((r) => r.id === newRecord.id);
    setCurrentRecordId(madeTop5 ? newRecord.id : null);
    setIsNewRecord(updatedTop[0]?.id === newRecord.id && finalScore > 0);

    const newBest = Math.max(bestScoreRef.current, updatedTop[0]?.score ?? 0);
    bestScoreRef.current = newBest;
    setBestScore(newBest);

    try {
      localStorage.setItem(TOP5_RECORDS_KEY, JSON.stringify(updatedTop));
      localStorage.setItem(BEST_SCORE_KEY, String(newBest));
    } catch {
      // 저장소를 쓸 수 없으면 (사생활 보호 모드 등) 무시
    }
  }, [clearAllTimers]);

  // 새 게임 : 모든 값을 처음으로 되돌리고 집사 행동·츄르·단계 타이머를 시작한다
  const startGame = useCallback(() => {
    clearAllTimers();
    soundEngine.unlock();  // 브라우저는 사용자가 누르기 전에는 소리를 막는다 → 시작 버튼을 누른 이때 소리를 켠다

    phaseRef.current = 'PLAYING';
    butlerStateRef.current = 'WORKING';
    angerRef.current = 0;
    scoreRef.current = 0;
    stageRef.current = 1;
    comboRef.current = 1;
    lastMischiefTimeRef.current = 0;
    isActingRef.current = false;
    meltUsedThisTurnRef.current = false;
    catPosRef.current = CAT_HOME_POS;

    setPhase('PLAYING');
    setScore(0);
    setStage(1);
    setStageBanner(null);
    setCurrentRecordId(null);
    setIsNewRecord(false);
    setAnger(0);
    setCombo(1);
    setComboBanner(null);
    setButlerState('WORKING');
    setCatPose('IDLE');
    setCatPos(CAT_HOME_POS);
    setCupBroken(false);
    setPotFallen(false);
    setTissueUnraveled(false);
    setSofaScratched(false);
    setKeyboardStomped(false);
    setChuruItem(null);
    setCooldowns(INITIAL_COOLDOWNS);
    setCounts(INITIAL_COUNTS);
    setPopups([]);

    scheduleButlerCycle();
    scheduleNextChuru();

    // 30초마다 단계(난이도)를 올린다
    stageIntervalRef.current = window.setInterval(() => {
      if (phaseRef.current !== 'PLAYING') return;
      const nextStage = stageRef.current + 1;
      stageRef.current = nextStage;
      setStage(nextStage);
      soundEngine.playStageUp();

      const key = ++stageBannerKeyRef.current;
      setStageBanner({ key, stage: nextStage });
      registerTimer(() => {
        setStageBanner((prev) => (prev && prev.key === key ? null : prev));
      }, 1700);
    }, STAGE_INTERVAL_MS);
  }, [clearAllTimers, registerTimer, scheduleButlerCycle, scheduleNextChuru]);

  // 츄르 먹기 : 고양이를 츄르 위치로 옮기고 분노 -20, 0.65초 뒤 제자리로
  const handleCollectChuru = useCallback(() => {
    if (phaseRef.current !== 'PLAYING' || !churuItem) return;
    if (butlerStateRef.current === 'EXPLODED') return;

    soundEngine.unlock();
    clearChuruTimers();

    const collectedPos = { x: churuItem.x, y: churuItem.y };
    setChuruItem(null);

    if (returnHomeTimerRef.current !== null) {
      window.clearTimeout(returnHomeTimerRef.current);
      allTimersRef.current.delete(returnHomeTimerRef.current);
      returnHomeTimerRef.current = null;
    }

    const catTarget = { x: collectedPos.x, y: collectedPos.y - 12 };
    setCatPos(catTarget);
    catPosRef.current = catTarget;
    setCatPose('CHURU_EATING');
    soundEngine.playChuruEat();

    const nextAnger = Math.max(0, angerRef.current - CHURU_ANGER_RELIEF);
    angerRef.current = nextAnger;
    setAnger(nextAnger);

    setCounts((prev) => ({ ...prev, churuEaten: prev.churuEaten + 1 }));
    addPopup(
      collectedPos.x,
      collectedPos.y - 46,
      '츄르 냠냠! ♡',
      'calm',
      `분노 -${CHURU_ANGER_RELIEF}%`
    );

    returnHomeTimerRef.current = registerTimer(() => {
      if (phaseRef.current !== 'PLAYING' || butlerStateRef.current === 'MELTED') return;
      setCatPose('IDLE');
      setCatPos(CAT_HOME_POS);
      catPosRef.current = CAT_HOME_POS;
    }, 650);

    scheduleNextChuru();
  }, [addPopup, churuItem, clearChuruTimers, registerTimer, scheduleNextChuru]);

  // 장난 치기 : 들켰는지 → 쿨타임인지 확인 → 물건 모습·소리 → 콤보·점수·분노 계산 → 분노 100% 면 게임 끝
  const handleTriggerMischief = useCallback(
    (type: MischiefType) => {
      if (phaseRef.current !== 'PLAYING') return;
      if (butlerStateRef.current === 'MELTED' || butlerStateRef.current === 'EXPLODED') return;

      const config = MISCHIEF_CONFIGS[type];

      soundEngine.unlock();

      setCatPos(config.catPos);
      catPosRef.current = config.catPos;

      if (returnHomeTimerRef.current !== null) {
        window.clearTimeout(returnHomeTimerRef.current);
        allTimersRef.current.delete(returnHomeTimerRef.current);
        returnHomeTimerRef.current = null;
      }

      // 집사가 쳐다보는 중에 장난치면 들킨다
      if (butlerStateRef.current === 'LOOKING') {
        triggerCuteCaught(config.popupPos);
        return;
      }

      if (cooldowns[type]) return;  // 쿨타임 중인 장난은 무시

      setCooldowns((prev) => ({ ...prev, [type]: true }));
      isActingRef.current = true;

      if (type === 'cup') {
        setCatPose('CUP_ACTION');
        setCupBroken(true);
        soundEngine.playCupFall();
      } else if (type === 'pot') {
        setCatPose('POT_ACTION');
        setPotFallen(true);
        soundEngine.playPotFall();
      } else if (type === 'tissue') {
        setCatPose('TISSUE_ACTION');
        setTissueUnraveled(true);
        soundEngine.playTissueUnravel();
      } else if (type === 'sofa') {
        setCatPose('SOFA_ACTION');
        setSofaScratched(true);
        soundEngine.playSofaScratch();
      } else {
        setCatPose('KEYBOARD_ACTION');
        setKeyboardStomped(true);
        soundEngine.playKeyboardStomp();
      }

      // 쿨타임이 끝나면 버튼을 풀고 물건을 원래 모습으로
      registerTimer(() => {
        setCooldowns((prev) => ({ ...prev, [type]: false }));
        if (type === 'cup') setCupBroken(false);
        if (type === 'pot') setPotFallen(false);
        if (type === 'tissue') setTissueUnraveled(false);
        if (type === 'sofa') setSofaScratched(false);
        if (type === 'keyboard') setKeyboardStomped(false);
      }, config.cooldownMs);

      // 마지막 장난 뒤 3초 안이면 콤보 +1, 아니면 1 부터
      const now = Date.now();
      const isComboActive =
        lastMischiefTimeRef.current > 0 && now - lastMischiefTimeRef.current <= COMBO_WINDOW_MS;
      const nextCombo = isComboActive ? comboRef.current + 1 : 1;

      lastMischiefTimeRef.current = now;
      comboRef.current = nextCombo;
      setCombo(nextCombo);

      clearComboTimer();
      comboResetTimerRef.current = registerTimer(() => {
        if (phaseRef.current !== 'PLAYING') return;
        comboRef.current = 1;
        lastMischiefTimeRef.current = 0;
        setCombo(1);
      }, COMBO_WINDOW_MS);

      if (nextCombo >= 2) {
        const bannerKey = ++comboBannerKeyRef.current;
        setComboBanner({ key: bannerKey, combo: nextCombo });
        soundEngine.playComboChime(nextCombo);
        registerTimer(() => {
          setComboBanner((prev) => (prev && prev.key === bannerKey ? null : prev));
        }, 1250);
      }

      const earnedPoints = config.points * nextCombo;  // 점수 = 장난 기본 점수 × 콤보
      const nextScore = scoreRef.current + earnedPoints;
      scoreRef.current = nextScore;
      setScore(nextScore);

      if (nextScore > bestScoreRef.current) {
        bestScoreRef.current = nextScore;
        setBestScore(nextScore);
      }

      setCounts((prev) => ({
        ...prev,
        [type]: prev[type] + 1,
        maxCombo: Math.max(prev.maxCombo, nextCombo),
      }));

      const nextAnger = Math.min(100, angerRef.current + config.angerIncrease);  // 분노는 100 을 넘지 않게
      angerRef.current = nextAnger;
      setAnger(nextAnger);

      addPopup(
        config.popupPos.x,
        config.popupPos.y,
        `+${earnedPoints}점`,
        'score',
        nextCombo >= 2
          ? `${config.sfxLabel} 콤보 x${nextCombo}`
          : `${config.sfxLabel} 분노 +${config.angerIncrease}%`
      );

      if (nextAnger >= 100) {
        finishGame();
        return;
      }

      // 0.45초 동안은 '장난 중' → 이때 집사가 돌아보면 들킨다
      registerTimer(() => {
        isActingRef.current = false;
      }, 450);

      returnHomeTimerRef.current = registerTimer(() => {
        if (phaseRef.current !== 'PLAYING' || butlerStateRef.current === 'MELTED') return;
        setCatPose('IDLE');
        setCatPos(CAT_HOME_POS);
        catPosRef.current = CAT_HOME_POS;
      }, 720);
    },
    [addPopup, clearComboTimer, cooldowns, finishGame, registerTimer, triggerCuteCaught]
  );

  // 키보드 단축키 : 게임 중엔 1~5 로 장난, 시작·끝 화면에선 Enter 나 Space 로 시작
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current === 'PLAYING') {
        if (e.key === '1') {
          handleTriggerMischief('cup');
        } else if (e.key === '2') {
          handleTriggerMischief('pot');
        } else if (e.key === '3') {
          handleTriggerMischief('tissue');
        } else if (e.key === '4') {
          handleTriggerMischief('sofa');
        } else if (e.key === '5') {
          handleTriggerMischief('keyboard');
        }
      } else if (
        (e.key === 'Enter' || e.key === ' ') &&
        document.activeElement?.tagName !== 'BUTTON'
      ) {
        e.preventDefault();
        startGame();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTriggerMischief, startGame]);

  // 화면이 사라질 때 남은 타이머 정리
  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-[#F6F1E6] overflow-hidden">
      <HudBar
        score={score}
        bestScore={bestScore}
        stage={stage}
        combo={combo}
        anger={anger}
        butlerState={butlerState}
        muted={muted}
        onToggleMute={handleToggleMute}
      />

      <main className="flex-1 min-h-0 w-full max-w-5xl mx-auto px-2 py-2 sm:px-6 sm:py-3 flex flex-col items-center justify-center">
        <div className="w-full h-full max-h-[600px] bg-[#FAF6EC] border border-[#E2D6C1] rounded-2xl shadow-sm overflow-hidden flex items-center justify-center">
          <GameSceneSvg
            butlerState={butlerState}
            butlerNagLine={butlerNagLine}
            catPose={catPose}
            catPos={catPos}
            anger={anger}
            cupBroken={cupBroken}
            potFallen={potFallen}
            tissueUnraveled={tissueUnraveled}
            sofaScratched={sofaScratched}
            keyboardStomped={keyboardStomped}
            churuItem={churuItem}
            popups={popups}
            comboBanner={comboBanner}
            stageBanner={stageBanner}
            isPlaying={phase === 'PLAYING'}
            onTriggerMischief={handleTriggerMischief}
            onCollectChuru={handleCollectChuru}
          />
        </div>
      </main>

      <ActionDock
        cooldowns={cooldowns}
        butlerState={butlerState}
        combo={combo}
        disabled={phase !== 'PLAYING' || butlerState === 'MELTED' || butlerState === 'EXPLODED'}
        onTriggerMischief={handleTriggerMischief}
      />

      {phase === 'TITLE' && <TitleOverlay bestScore={bestScore} onStart={startGame} />}

      {phase === 'GAME_OVER' && (
        <GameOverOverlay
          score={score}
          stage={stage}
          isNewRecord={isNewRecord}
          currentRecordId={currentRecordId}
          topRecords={topRecords}
          counts={counts}
          onRestart={startGame}
        />
      )}
    </div>
  );
}
