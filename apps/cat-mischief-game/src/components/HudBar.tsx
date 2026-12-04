// HudBar : 화면 위 상태 막대. 점수 · 최고 점수 · 단계 · 콤보 · 집사 분노 게이지 · 소리 켜기/끄기
import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { ButlerState } from '../types/game';

interface HudBarProps {
  score: number;
  bestScore: number;
  stage: number;
  combo: number;
  anger: number;
  butlerState: ButlerState;
  muted: boolean;
  onToggleMute: () => void;
}

export const HudBar: React.FC<HudBarProps> = ({
  score,
  bestScore,
  stage,
  combo,
  anger,
  butlerState,
  muted,
  onToggleMute,
}) => {
  // 분노 값을 0~100 사이 정수로 맞춘다
  const clampedAnger = Math.min(100, Math.max(0, Math.round(anger)));

  // 분노 구간(0~39 평온, 40~74 거슬림, 75~ 폭발 직전)에 따라 글자와 게이지 색을 바꾼다
  const angerLabel =
    clampedAnger >= 75
      ? '폭발 직전'
      : clampedAnger >= 40
        ? '거슬림'
        : '평온함';

  const barColorClass =
    clampedAnger >= 75
      ? 'bg-red-600'
      : clampedAnger >= 40
        ? 'bg-amber-500'
        : 'bg-emerald-600';

  const statusTextColor =
    clampedAnger >= 75
      ? 'text-red-700'
      : clampedAnger >= 40
        ? 'text-amber-700'
        : 'text-emerald-700';

  // 집사 상태에 맞는 한 줄 안내
  const butlerHint =
    butlerState === 'LOOKING'
      ? '집사가 쳐다보는 중 · 들키면 애교!'
      : butlerState === 'WARNING'
        ? '집사가 돌아보려 함!'
        : butlerState === 'MELTED'
          ? '애교 성공 · 분노 감소!'
          : '집사 작업 중 · 30초마다 난이도 상승';

  return (
    <header className="w-full bg-[#FFFDF8] border-b border-[#E4DAC7] px-4 py-2 sm:px-6">
      <div className="max-w-5xl mx-auto flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2 min-w-0 flex-wrap">
            <h1 className="font-display text-lg sm:text-xl text-[#2C241E] whitespace-nowrap shrink-0">
              집사 몰래 사고 치기
            </h1>
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-[#6B5E51] whitespace-nowrap">
              <span className="font-bold text-[#1E3A8A] tabular-nums">
                {stage}단계
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-bold text-[#C2410C] tabular-nums">
                점수 {score.toLocaleString('ko-KR')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                최고 {bestScore.toLocaleString('ko-KR')}
              </span>
              {combo >= 2 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-extrabold text-[#EA580C] tabular-nums">
                    콤보 x{combo}
                  </span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? '소리 켜기' : '소리 끄기'}
            className="touch-game-btn sm:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-2.5 rounded-lg border border-[#E4DAC7] bg-[#FAF6EC] text-[#4A3F35] hover:bg-[#F1E8D6] transition-colors whitespace-nowrap shrink-0"
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>

        <div className="flex items-center gap-4 flex-1 sm:max-w-md">
          <div className={`flex-1 ${clampedAnger >= 80 ? 'animate-anger-shake' : ''}`}>
            <div className="flex items-center justify-between text-xs sm:text-sm mb-1 gap-2">
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="font-bold text-[#2C241E]">집사의 분노</span>
                <span aria-hidden="true" className="text-[#9E9080]">·</span>
                <span className={`font-semibold ${statusTextColor}`}>{angerLabel}</span>
              </div>
              <span className={`font-bold tabular-nums whitespace-nowrap ${statusTextColor}`}>
                {clampedAnger}%
              </span>
            </div>
            <div
              className="w-full h-3 bg-[#EAE2D3] rounded-md overflow-hidden border border-[#D8CEBC]"
              role="progressbar"
              aria-valuenow={clampedAnger}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`집사의 분노 ${clampedAnger}%`}
            >
              <div
                className={`h-full transition-all duration-200 ${barColorClass}`}
                style={{ width: `${clampedAnger}%` }}
              />
            </div>
            <p className="text-[11px] sm:text-xs text-[#6B5E51] mt-0.5 truncate">{butlerHint}</p>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            className="touch-game-btn hidden sm:inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#E4DAC7] bg-[#FAF6EC] text-xs font-semibold text-[#4A3F35] hover:bg-[#F1E8D6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {muted ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span>소리 끔</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>소리 켜짐</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
