// RouletteWheel : SVG 로 그린 원형 룰렛. 각도(rotation)는 App 이 계산해서 넘겨주고 이 컴포넌트는 그리기만 한다
import {UtensilsCrossed} from 'lucide-react';
import type {LunchMenu} from '../data/menus';

interface RouletteWheelProps {
  menus: LunchMenu[];
  rotation: number;
  pointerKick: number;
  isSpinning: boolean;
  winnerId: string | null;
  rimColor: string;
  tabLabel: string;
  onCenterClick: () => void;
}

// SVG 좌표계(400×400) 기준 크기 : 중심점, 바깥 테두리, 칸, 경계 핀, 글자 위치의 반지름
const CENTER = 200;
const OUTER_RIM_RADIUS = 188;
const SLICE_RADIUS = 176;
const PEG_RADIUS = 181;
const TANGENTIAL_LABEL_RADIUS = 122;
const RADIAL_LABEL_RADIUS = 116;

// 시계 각도(12시 = 0도, 시계 방향) 를 x, y 좌표로 바꾼다. 수학 각도는 3시가 0도라서 90도를 뺀다
function polarToCartesian(cx: number, cy: number, r: number, clockDeg: number) {
  const rad = ((clockDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

// 부채꼴 한 칸의 SVG path : 중심(M) → 시작점까지 선(L) → 끝점까지 호(A) → 닫기(Z)
// 180도보다 큰 호면 largeArcFlag 를 1 로 해야 반대쪽 짧은 호로 그려지지 않는다
function createSlicePath(startDeg: number, endDeg: number, radius: number): string {
  const start = polarToCartesian(CENTER, CENTER, radius, startDeg);
  const end = polarToCartesian(CENTER, CENTER, radius, endDeg);
  const largeArcFlag = endDeg - startDeg <= 180 ? '0' : '1';
  return [
    `M ${CENTER} ${CENTER}`,
    `L ${start.x.toFixed(3)} ${start.y.toFixed(3)}`,
    `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x.toFixed(3)} ${end.y.toFixed(3)}`,
    'Z',
  ].join(' ');
}

export function RouletteWheel({
  menus,
  rotation,
  pointerKick,
  isSpinning,
  winnerId,
  rimColor,
  tabLabel,
  onCenterClick,
}: RouletteWheelProps) {
  const sliceAngle = 360 / menus.length;  // 칸 하나의 각도
  const maxNameLength = menus.reduce((max, item) => Math.max(max, item.name.length), 0);
  // 9칸 이상이거나 긴 메뉴 이름이 있으면 방사형(radial) 텍스트 배치로 겹침 방지
  const useRadialLabels = menus.length >= 9 || maxNameLength >= 6;

  return (
    <div className="relative mx-auto flex w-full max-w-[330px] items-center justify-center sm:max-w-[390px] lg:max-w-[430px] aspect-square select-none">
      {/* 상단 고정 포인터 (12시 방향) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-1/2 z-20 -translate-x-1/2"
      >
        <div
          style={{
            transform: `rotate(${pointerKick}deg)`,
            transformOrigin: '50% 8px',
            transition: 'transform 70ms ease-out',
          }}
        >
          <svg width="40" height="46" viewBox="0 0 40 46" className="drop-shadow-md">
            <path
              d="M20 44 L4 12 C2 6 6 2 12 2 L28 2 C34 2 38 6 36 12 Z"
              fill={rimColor}
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="20" cy="13" r="4.5" fill="#FBBF24" />
          </svg>
        </div>
      </div>

      {/* 원형 룰렛 SVG */}
      <div className="relative h-full w-full rounded-full bg-white p-1.5 shadow-[0_20px_50px_-14px_rgba(28,25,23,0.28)]">
        <svg
          viewBox="0 0 400 400"
          className="h-full w-full overflow-visible"
          role="img"
          aria-label={`오늘의 ${tabLabel} 메뉴 ${menus.length}칸 원형 룰렛`}
        >
          {/* 바깥 고정 프레임 */}
          <circle cx={CENTER} cy={CENTER} r={OUTER_RIM_RADIUS + 6} fill={rimColor} />
          <circle
            cx={CENTER}
            cy={CENTER}
            r={OUTER_RIM_RADIUS + 1}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.18"
            strokeWidth="1.5"
          />

          {/* 회전하는 룰렛 그룹 */}
          <g
            style={{
              transform: `rotate(${rotation}deg)`,
              transformOrigin: `${CENTER}px ${CENTER}px`,
            }}
          >
            {/* 칸마다 부채꼴과 메뉴 이름을 그린다 */}
            {menus.map((menu, index) => {
              const startDeg = index * sliceAngle;
              const endDeg = (index + 1) * sliceAngle;
              const midDeg = startDeg + sliceAngle / 2;
              // 멈춘 뒤 당첨된 칸이면 테두리로 강조하고, 나머지 칸은 조금 흐리게(0.78) 한다
              const isWinner = !isSpinning && winnerId === menu.id;

              // 칸 수와 이름 길이에 따라 글자 크기를 고른다 (칸이 많고 이름이 길수록 작게)
              const fontSize = useRadialLabels
                ? menus.length >= 11
                  ? menu.name.length >= 7
                    ? '13px'
                    : '15px'
                  : menu.name.length >= 7
                    ? '14px'
                    : '17px'
                : menus.length <= 3
                  ? '22px'
                  : menu.name.length >= 5
                    ? '16px'
                    : menu.name.length >= 4
                      ? '18px'
                      : '20px';

              return (
                <g key={menu.id}>
                  <path
                    d={createSlicePath(startDeg, endDeg, SLICE_RADIUS)}
                    fill={menu.color}
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    opacity={winnerId && !isSpinning && !isWinner ? 0.78 : 1}
                  />

                  {/* 당첨 조각 강조 테두리 */}
                  {isWinner && (
                    <path
                      d={createSlicePath(startDeg, endDeg, SLICE_RADIUS - 2)}
                      fill="none"
                      stroke="#1C1917"
                      strokeWidth="3.5"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* 메뉴 이름 텍스트 */}
                  {useRadialLabels ? (
                    <g transform={`rotate(${midDeg - 90} ${CENTER} ${CENTER})`}>
                      <text
                        x={CENTER + RADIAL_LABEL_RADIUS}
                        y={CENTER}
                        fill={menu.textColor}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="font-display"
                        style={{
                          fontSize,
                          letterSpacing: '-0.02em',
                        }}
                      >
                        {menu.name}
                      </text>
                    </g>
                  ) : (
                    <g transform={`rotate(${midDeg} ${CENTER} ${CENTER})`}>
                      <text
                        x={CENTER}
                        y={CENTER - TANGENTIAL_LABEL_RADIUS}
                        fill={menu.textColor}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="font-display"
                        style={{
                          fontSize,
                          letterSpacing: '-0.02em',
                        }}
                      >
                        {menu.name}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* 경계 핀(못) */}
            {menus.map((menu, index) => {
              // 칸 경계마다 작은 원(핀)을 찍는다. 이 핀이 바늘 아래를 지날 때 틱 소리가 난다
              const pegPos = polarToCartesian(CENTER, CENTER, PEG_RADIUS, index * sliceAngle);
              return (
                <g key={`peg-${menu.id}`}>
                  <circle
                    cx={pegPos.x}
                    cy={pegPos.y}
                    r="4.5"
                    fill="#FEF3C7"
                    stroke="#1C1917"
                    strokeWidth="1.5"
                  />
                </g>
              );
            })}

            {/* 안쪽 링 장식 */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r="39"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
              opacity="0.9"
            />
          </g>
        </svg>

        {/* 중앙 허브 버튼 (터치/클릭으로도 돌리기 가능) */}
        <button
          type="button"
          onClick={onCenterClick}
          disabled={isSpinning}
          aria-label={isSpinning ? '룰렛이 돌아가는 중입니다' : '룰렛 돌리기'}
          style={{backgroundColor: rimColor}}
          className="absolute left-1/2 top-1/2 z-10 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white text-white shadow-lg transition-transform duration-150 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 sm:h-[72px] sm:w-[72px]"
        >
          <UtensilsCrossed className={`h-6 w-6 ${isSpinning ? 'animate-spin' : ''}`} />
        </button>
      </div>
    </div>
  );
}
