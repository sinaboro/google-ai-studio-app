// ActionDock : 화면 아래 장난 버튼 5개. 누르면 App 의 onTriggerMischief(장난 종류) 를 부른다
import React from 'react';
import {
  ButlerState,
  MISCHIEF_CONFIGS,
  MISCHIEF_ORDER,
  MischiefType,
} from '../types/game';

interface ActionDockProps {
  cooldowns: Record<MischiefType, boolean>;
  butlerState: ButlerState;
  combo: number;
  disabled: boolean;
  onTriggerMischief: (type: MischiefType) => void;
}

export const ActionDock: React.FC<ActionDockProps> = ({
  cooldowns,
  butlerState,
  combo,
  disabled,
  onTriggerMischief,
}) => {
  // 집사가 쳐다보는 중이면 버튼 색을 분홍으로 바꾸고 '들켜서 애교 쓰기' 로 안내한다
  const isLooking = butlerState === 'LOOKING';

  return (
    <div className="w-full bg-[#FFFDF8] border-t border-[#E4DAC7] px-2.5 py-2 sm:px-6 sm:py-2.5">
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-6 sm:grid-cols-5 gap-1.5 sm:gap-3">
          {/* MISCHIEF_ORDER 순서대로 버튼을 만든다. 휴대폰에서는 6칸 격자에 3개·2개로 두 줄, 넓은 화면에서는 5칸 한 줄 */}
          {MISCHIEF_ORDER.map((type, idx) => {
            const config = MISCHIEF_CONFIGS[type];
            const onCooldown = cooldowns[type];
            const isDisabled = disabled || onCooldown;  // 게임 중이 아니거나 쿨타임이면 누를 수 없다
            const colSpanClass = idx < 3 ? 'col-span-2 sm:col-span-1' : 'col-span-3 sm:col-span-1';

            return (
              <button
                key={type}
                type="button"
                disabled={isDisabled}
                onClick={() => onTriggerMischief(type)}
                className={`touch-game-btn ${colSpanClass} relative flex flex-col items-center justify-center min-h-[52px] sm:min-h-[60px] px-1.5 py-1.5 sm:px-3 rounded-xl border transition-all duration-150 cursor-pointer active:scale-[0.97] ${
                  isDisabled
                    ? 'bg-[#F2ECE1] border-[#E2D8C7] text-[#9E9080] cursor-not-allowed opacity-70'
                    : isLooking
                      ? 'bg-[#FDF2F8] border-[#F472B6] text-[#9D174D] hover:bg-[#FCE7F3] shadow-sm'
                      : 'bg-[#FFF7ED] border-[#FDBA74] text-[#9A3412] hover:bg-[#FFEDD5] hover:border-[#EA580C] shadow-sm'
                }`}
              >
                <span className="font-display text-[13px] sm:text-base leading-tight whitespace-nowrap truncate max-w-full">
                  {config.shortLabel}
                </span>
                <span className="text-[10.5px] sm:text-xs font-semibold mt-0.5 tabular-nums whitespace-nowrap truncate max-w-full">
                  {onCooldown
                    ? '준비 중...'
                    : isLooking
                      ? '들켜서 애교 쓰기!'
                      // 버튼에 보이는 점수는 지금 콤보를 곱한 값
                      : `+${config.points * combo}점 · 분노 +${config.angerIncrease}%`}
                </span>
                <span className="hidden md:inline-block absolute top-1 right-1.5 text-[10px] font-bold opacity-55">
                  키 {config.shortcutKey}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
