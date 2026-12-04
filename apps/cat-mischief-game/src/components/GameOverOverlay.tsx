// GameOverOverlay : 분노 100% 로 게임이 끝났을 때 보이는 결과 카드
// 이번 점수 · TOP5 기록(이번 기록은 강조) · 장난별 횟수 · 다시 하기 버튼
import React from 'react';
import { MischiefCounts, ScoreRecord } from '../types/game';

interface GameOverOverlayProps {
  score: number;
  stage: number;
  isNewRecord: boolean;
  currentRecordId: string | null;
  topRecords: ScoreRecord[];
  counts: MischiefCounts;
  onRestart: () => void;
}

export const GameOverOverlay: React.FC<GameOverOverlayProps> = ({
  score,
  stage,
  isNewRecord,
  currentRecordId,
  topRecords,
  counts,
  onRestart,
}) => {
  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-[#2C241E]/55 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-[#FFFDF8] border border-[#DED2BE] rounded-2xl shadow-xl p-5 sm:p-6 text-center">
        <p className="text-sm font-bold text-[#DC2626] mb-1">
          집사의 분노 100% 도달 · {stage}단계
        </p>
        <h2 className="font-display text-3xl sm:text-4xl text-[#2C241E] mb-1">
          오늘 간식은 압수다냥!
        </h2>
        <p className="text-xs sm:text-sm text-[#5C4F43] mb-4">
          집사가 참다못해 폭발해 버렸습니다.
        </p>

        {/* 이번 점수 */}
        <div className="bg-[#FFF7ED] border border-[#FDBA74] rounded-xl p-3.5 mb-4">
          <div className="text-xs font-semibold text-[#9A3412] mb-0.5">최종 점수</div>
          <div className="font-display text-4xl text-[#C2410C] tabular-nums">
            {score.toLocaleString('ko-KR')}점
          </div>
          {isNewRecord && (
            <div className="mt-1 text-xs font-bold text-[#EA580C]">
              새로운 1위 기록 달성!
            </div>
          )}
        </div>

        {/* TOP5 기록 */}
        <div className="bg-[#F7F1E4] border border-[#E5DAC5] rounded-xl p-3.5 text-left mb-4">
          <div className="text-xs font-bold text-[#4A3F35] mb-2">
            내 최고 기록 TOP 5
          </div>
          {topRecords.length === 0 ? (
            <p className="text-xs text-[#6B5E51]">아직 저장된 기록이 없습니다.</p>
          ) : (
            <div className="space-y-1.5 text-xs sm:text-sm tabular-nums">
              {topRecords.map((rec, index) => {
                // 이번 판 기록이면 색을 달리해 표시한다
                const isCurrent = rec.id === currentRecordId;
                return (
                  <div
                    key={rec.id}
                    className={`flex items-center justify-between gap-2 px-2 py-1 rounded-md ${
                      isCurrent ? 'bg-[#FFEDD5] text-[#9A3412] font-bold' : 'text-[#3F352C]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-7 shrink-0 font-bold">{index + 1}위</span>
                      <span className="truncate text-[#6B5E51] text-xs">{rec.date}</span>
                    </div>
                    <span className="font-bold whitespace-nowrap shrink-0">
                      {rec.score.toLocaleString('ko-KR')}점
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 장난별 횟수 */}
        <div className="bg-[#FAF6EC] border border-[#E5DAC5] rounded-xl p-3 text-xs text-[#3F352C] space-y-1 mb-4 tabular-nums">
          <div className="flex justify-between">
            <span>컵 {counts.cup}회 · 화분 {counts.pot}회 · 휴지 {counts.tissue}회</span>
            <span>소파 {counts.sofa}회 · 키보드 {counts.keyboard}회</span>
          </div>
          <div className="flex justify-between pt-1 border-t border-[#E8DEC8] text-[#9D174D]">
            <span>최고 콤보 x{counts.maxCombo} · 먹은 츄르 {counts.churuEaten}개</span>
            <span>애교 {counts.cuteSaves}회</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onRestart}
          className="touch-game-btn w-full min-h-[52px] px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] text-white font-display text-xl shadow-md transition-all cursor-pointer whitespace-nowrap"
        >
          다시 하기
        </button>
      </div>
    </div>
  );
};
