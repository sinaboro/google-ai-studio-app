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

const BEST_SCORE_KEY = 'sneaky_cat_best_score_v1';
const TOP5_RECORDS_KEY = 'sneaky_cat_top5_v1';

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

const INITIAL_COOLDOWNS: Record<MischiefType, boolean> = {
  cup: false,
  pot: false,
  tissue: false,
  sofa: false,
  keyboard: false,
};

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

function formatKoreanDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${year}.${month}.${day} ${hours}:${minutes}`;
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [score, setScore] = useState(0);
  const [topRecords, setTopRecords] = useState<ScoreRecord[]>(() => loadTopRecords());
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

  // Refs to prevent stale closures inside timers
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

  // Timer management
  const allTimersRef = useRef<Set<number>>(new Set());
  const butlerCycleTimerRef = useRef<number | null>(null);
  const returnHomeTimerRef = useRef<number | null>(null);
  const comboResetTimerRef = useRef<number | null>(null);
  const stageIntervalRef = useRef<number | null>(null);
  const churuSpawnTimerRef = useRef<number | null>(null);
  const churuDespawnTimerRef = useRef<number | null>(null);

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

  const resetCombo = useCallback(() => {
    clearComboTimer();
    const hadCombo = comboRef.current > 1;
    comboRef.current = 1;
    lastMischiefTimeRef.current = 0;
    setCombo(1);
    setComboBanner(null);
    return hadCombo;
  }, [clearComboTimer]);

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

  const pickRandomNagLine = useCallback((): string => {
    let idx = Math.floor(Math.random() * BUTLER_NAG_LINES.length);
    if (BUTLER_NAG_LINES.length > 1 && idx === lastNagIndexRef.current) {
      idx = (idx + 1) % BUTLER_NAG_LINES.length;
    }
    lastNagIndexRef.current = idx;
    return BUTLER_NAG_LINES[idx];
  }, []);

  const scheduleNextChuruRef = useRef<() => void>(() => {});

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

  const scheduleButlerCycle = useCallback(() => {
    clearButlerTimer();
    if (phaseRef.current !== 'PLAYING') return;

    const currentStage = stageRef.current;
    const angerFactor = angerRef.current / 100;

    // Higher stage -> shorter working wait (butler turns back more often)
    const stageSpeedBoost = (currentStage - 1) * 520;
    const minWait = Math.max(1300, 3600 - stageSpeedBoost - angerFactor * 900);
    const maxWait = Math.max(2200, 5400 - stageSpeedBoost * 1.15 - angerFactor * 1100);
    const workingMs = minWait + Math.random() * (maxWait - minWait);

    // Higher stage -> longer looking duration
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
      // Ignore storage errors
    }
  }, [clearAllTimers]);

  const startGame = useCallback(() => {
    clearAllTimers();
    soundEngine.unlock();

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

    // Advance difficulty stage every 30 seconds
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

      if (butlerStateRef.current === 'LOOKING') {
        triggerCuteCaught(config.popupPos);
        return;
      }

      if (cooldowns[type]) return;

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

      registerTimer(() => {
        setCooldowns((prev) => ({ ...prev, [type]: false }));
        if (type === 'cup') setCupBroken(false);
        if (type === 'pot') setPotFallen(false);
        if (type === 'tissue') setTissueUnraveled(false);
        if (type === 'sofa') setSofaScratched(false);
        if (type === 'keyboard') setKeyboardStomped(false);
      }, config.cooldownMs);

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

      const earnedPoints = config.points * nextCombo;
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

      const nextAnger = Math.min(100, angerRef.current + config.angerIncrease);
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

  // Desktop keyboard shortcuts (1~5, Enter/Space)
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
