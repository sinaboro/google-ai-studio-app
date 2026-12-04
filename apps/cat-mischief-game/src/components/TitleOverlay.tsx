// TitleOverlay : 게임 시작 화면. 고양이 얼굴(SVG) · 게임 방법 · 최고 점수 · 시작 버튼
import React from 'react';
import { MISCHIEF_CONFIGS, MISCHIEF_ORDER } from '../types/game';

interface TitleOverlayProps {
  bestScore: number;
  onStart: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({ bestScore, onStart }) => {
  return (
    // fixed inset-0 : 화면 전체를 덮는 반투명 배경 위에 가운데 카드를 띄운다
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-[#2C241E]/45 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-[#FFFDF8] border border-[#DED2BE] rounded-2xl shadow-xl p-5 sm:p-7 text-center">
        <div className="mx-auto mb-3 w-20 h-16 flex items-center justify-center">
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <polygon points="24,38 18,10 46,26" fill="#F4A85B" stroke="#7C4315" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="96,38 102,10 74,26" fill="#F4A85B" stroke="#7C4315" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="27,34 23,17 42,27" fill="#FDA4AF" />
            <polygon points="93,34 97,17 78,27" fill="#FDA4AF" />
            <ellipse cx="60" cy="52" rx="38" ry="30" fill="#F4A85B" stroke="#7C4315" strokeWidth="3" />
            <ellipse cx="60" cy="62" rx="18" ry="13" fill="#FFF7EB" />
            <path d="M52 24 L55 33 M60 22 L60 34 M68 24 L65 33" stroke="#C46E22" strokeWidth="3" strokeLinecap="round" />
            <circle cx="44" cy="48" r="6" fill="#1E1B18" />
            <circle cx="76" cy="48" r="6" fill="#1E1B18" />
            <circle cx="42" cy="46" r="2.3" fill="#FFFFFF" />
            <circle cx="74" cy="46" r="2.3" fill="#FFFFFF" />
            <ellipse cx="34" cy="57" rx="5.5" ry="3" fill="#F472B6" opacity="0.65" />
            <ellipse cx="86" cy="57" rx="5.5" ry="3" fill="#F472B6" opacity="0.65" />
            <polygon points="57,57 63,57 60,61" fill="#FB7185" />
            <path d="M52 64 Q56 68 60 63 Q64 68 68 64" fill="none" stroke="#7C4315" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </div>

        <h2 className="font-display text-3xl sm:text-4xl text-[#2C241E] mb-1.5">
          집사 몰래 사고 치기
        </h2>
        <p className="text-sm text-[#5C4F43] mb-4 leading-relaxed">
          장난꾸러기 고양이가 되어 집 안 물건을 엉망으로 만들어 보세요!
        </p>

        <div className="bg-[#F7F1E4] border border-[#E5DAC5] rounded-xl p-3.5 text-left space-y-1.5 text-sm text-[#3F352C] mb-5">
          {MISCHIEF_ORDER.map((type) => {
            const cfg = MISCHIEF_CONFIGS[type];
            return (
              <div key={type} className="flex items-center justify-between gap-2">
                <span className="font-semibold">{cfg.label}</span>
                <span className="font-bold text-[#C2410C] tabular-nums">
                  +{cfg.points}점
                </span>
              </div>
            );
          })}
          <div className="pt-2 border-t border-[#E2D5BE] text-xs sm:text-sm text-[#9A3412] leading-snug">
            3초 안에 연달아 사고 치면 콤보(x2, x3...)! 30초마다 단계가 오릅니다.
          </div>
          <div className="text-xs sm:text-sm text-[#BE123C] leading-snug">
            바닥에 츄르가 나타나면 재빨리 눌러 먹으세요! (분노 -20%)
          </div>
          <div className="text-xs sm:text-sm text-[#831843] leading-snug">
            집사에게 들키면 콤보는 초기화되지만 귀여운 애교로 분노가 10% 내려갑니다.
          </div>
        </div>

        {bestScore > 0 && (
          <p className="text-sm font-semibold text-[#6B5E51] mb-3 tabular-nums">
            현재 최고 기록 · {bestScore.toLocaleString('ko-KR')}점
          </p>
        )}

        <button
          type="button"
          onClick={onStart}
          className="touch-game-btn w-full min-h-[52px] px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] text-white font-display text-xl shadow-md transition-all cursor-pointer whitespace-nowrap"
        >
          게임 시작하기
        </button>
      </div>
    </div>
  );
};
