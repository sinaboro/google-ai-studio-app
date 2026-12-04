// GameSceneSvg : 거실 장면 전체를 SVG(900×490 좌표)로 그린다. 그림 파일 없이 도형으로만 그렸다
// 화분·컵·소파·휴지·키보드를 직접 눌러도 장난이 된다. 집사와 고양이는 아래쪽 작은 컴포넌트로 나눠 그린다
// 게임 상태는 모두 App 에서 props 로 받고, 이 컴포넌트는 받은 값대로 그리기만 한다
import React from 'react';
import {
  ButlerState,
  CatPose,
  ChuruItem,
  FloatingPopup,
  MischiefType,
} from '../types/game';

interface GameSceneSvgProps {
  butlerState: ButlerState;
  butlerNagLine: string;
  catPose: CatPose;
  catPos: { x: number; y: number };
  anger: number;
  cupBroken: boolean;
  potFallen: boolean;
  tissueUnraveled: boolean;
  sofaScratched: boolean;
  keyboardStomped: boolean;
  churuItem: ChuruItem | null;
  popups: FloatingPopup[];
  comboBanner: { key: number; combo: number } | null;
  stageBanner: { key: number; stage: number } | null;
  isPlaying: boolean;
  onTriggerMischief: (type: MischiefType) => void;
  onCollectChuru: () => void;
}

// 말풍선 대사가 13자보다 길면 가운데에 가장 가까운 띄어쓰기에서 두 줄로 나눈다 (띄어쓰기가 없으면 반으로)
function splitBubbleLines(text: string): [string, string?] {
  if (text.length <= 13) return [text];
  const mid = Math.floor(text.length / 2);
  let bestSpace = -1;
  let minDiff = Infinity;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === ' ') {
      const diff = Math.abs(i - mid);
      if (diff < minDiff) {
        minDiff = diff;
        bestSpace = i;
      }
    }
  }
  if (bestSpace > 2 && bestSpace < text.length - 2) {
    return [text.slice(0, bestSpace), text.slice(bestSpace + 1)];
  }
  return [text.slice(0, mid), text.slice(mid)];
}

export const GameSceneSvg: React.FC<GameSceneSvgProps> = ({
  butlerState,
  butlerNagLine,
  catPose,
  catPos,
  anger,
  cupBroken,
  potFallen,
  tissueUnraveled,
  sofaScratched,
  keyboardStomped,
  churuItem,
  popups,
  comboBanner,
  stageBanner,
  isPlaying,
  onTriggerMischief,
  onCollectChuru,
}) => {
  const isLooking = butlerState === 'LOOKING';  // 집사가 쳐다보는 중이면 빨간 시선 영역을 그린다

  return (
    <div className="relative w-full h-full flex items-center justify-center select-none overflow-hidden">
      <svg
        viewBox="0 0 900 490"
        className="w-full h-full max-h-full object-contain drop-shadow-sm"
        role="img"
        aria-label="고양이가 집사 몰래 사고 치는 거실 화면"
      >
        <defs>
          {/* <defs> : 아래에서 url(#이름) 으로 불러 쓸 그라데이션 색을 미리 정의한다 */}
          <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FAF6EC" />
            <stop offset="100%" stopColor="#EFE7D6" />
          </linearGradient>
          <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E4CBA8" />
            <stop offset="100%" stopColor="#D4B387" />
          </linearGradient>
          <linearGradient id="sunBeam" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFF7D6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
          <linearGradient id="monitorGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="gazeCone" x1="1" y1="0.3" x2="0" y2="0.7">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* 벽과 걸레받이 */}
        <rect x="0" y="0" width="900" height="332" fill="url(#wallGrad)" />
        <rect x="0" y="324" width="900" height="10" fill="#DFD4BE" />
        <line x1="0" y1="334" x2="900" y2="334" stroke="#C5B69B" strokeWidth="2" />

        {/* 나무 바닥 */}
        <rect x="0" y="334" width="900" height="156" fill="url(#floorGrad)" />
        <g stroke="#C6A174" strokeWidth="1.5" opacity="0.55">
          <line x1="0" y1="365" x2="900" y2="365" />
          <line x1="0" y1="402" x2="900" y2="402" />
          <line x1="0" y1="444" x2="900" y2="444" />
          <line x1="140" y1="334" x2="110" y2="365" />
          <line x1="420" y1="365" x2="400" y2="402" />
          <line x1="690" y1="334" x2="670" y2="365" />
          <line x1="260" y1="402" x2="235" y2="444" />
          <line x1="590" y1="402" x2="575" y2="444" />
          <line x1="780" y1="444" x2="770" y2="490" />
        </g>

        {/* 햇살이 들어오는 창문 */}
        <g>
          <rect x="74" y="38" width="176" height="162" rx="8" fill="url(#skyGrad)" stroke="#C8B69A" strokeWidth="6" />
          <ellipse cx="132" cy="92" rx="26" ry="11" fill="#FFFFFF" opacity="0.88" />
          <ellipse cx="150" cy="85" rx="17" ry="10" fill="#FFFFFF" opacity="0.88" />
          <ellipse cx="206" cy="126" rx="21" ry="8.5" fill="#FFFFFF" opacity="0.75" />
          <line x1="162" y1="38" x2="162" y2="200" stroke="#C8B69A" strokeWidth="5" />
          <line x1="74" y1="119" x2="250" y2="119" stroke="#C8B69A" strokeWidth="5" />
          <path d="M66 34 Q94 96 76 206 L56 206 L56 34 Z" fill="#EAE0CE" stroke="#D5C7B0" strokeWidth="2" />
          <path d="M258 34 Q230 96 248 206 L268 206 L268 34 Z" fill="#EAE0CE" stroke="#D5C7B0" strokeWidth="2" />
          <rect x="50" y="28" width="224" height="6" rx="3" fill="#8C6D53" />
          <polygon points="78,200 246,200 390,420 120,420" fill="url(#sunBeam)" pointerEvents="none" />
        </g>

        {/* 액자와 벽시계 */}
        <g>
          <rect x="308" y="64" width="96" height="72" rx="6" fill="#FFFDF9" stroke="#B69B7D" strokeWidth="4" />
          <rect x="318" y="74" width="76" height="52" rx="2" fill="#F3E9D7" />
          <ellipse cx="358" cy="100" rx="16" ry="9" fill="#E87A5D" />
          <polygon points="338,100 328,92 328,108" fill="#E87A5D" />
          <circle cx="367" cy="98" r="2" fill="#2C241E" />

          <circle cx="500" cy="92" r="28" fill="#FFFDF8" stroke="#8C6D53" strokeWidth="4" />
          <circle cx="500" cy="92" r="2.5" fill="#2C241E" />
          <line x1="500" y1="92" x2="500" y2="75" stroke="#2C241E" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="500" y1="92" x2="513" y2="96" stroke="#E86A33" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* 러그 */}
        <g>
          <ellipse cx="442" cy="426" rx="188" ry="42" fill="#58776D" />
          <ellipse cx="442" cy="426" rx="170" ry="33" fill="none" stroke="#86A399" strokeWidth="2.5" strokeDasharray="8 6" />
        </g>

        {/* 집사가 쳐다볼 때 보이는 빨간 시선 영역 */}
        {isLooking && (
          <polygon
            points="750,248 40,200 40,470 750,310"
            fill="url(#gazeCone)"
            pointerEvents="none"
          />
        )}

        {/* ==================== 1. 화분 (+150점) : 눌러도 장난 ==================== */}
        <g
          onClick={() => isPlaying && onTriggerMischief('pot')}
          className={isPlaying ? 'cursor-pointer' : ''}
          role="button"
          tabIndex={isPlaying ? 0 : -1}
          aria-label="화분 넘어뜨리기, 150점"
          onKeyDown={(e) => {
            if (isPlaying && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onTriggerMischief('pot');
            }
          }}
        >
          {!potFallen ? (
            <g>
              <ellipse cx="64" cy="368" rx="30" ry="8" fill="#B59369" opacity="0.5" />
              {isPlaying && (
                <ellipse
                  cx="64"
                  cy="315"
                  rx="38"
                  ry="52"
                  fill="none"
                  stroke="#E86A33"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  opacity="0.7"
                />
              )}
              <path d="M56 306 Q26 266 56 238 Q68 272 62 306 Z" fill="#4D7C5B" />
              <path d="M64 306 Q62 246 88 228 Q94 274 70 306 Z" fill="#5D926C" />
              <path d="M68 306 Q98 264 112 280 Q92 304 74 308 Z" fill="#3F6B4C" />
              <polygon points="40,302 88,302 80,366 48,366" fill="#C97352" stroke="#9A4E33" strokeWidth="2.2" />
              <rect x="36" y="296" width="56" height="10" rx="3" fill="#D98262" stroke="#9A4E33" strokeWidth="2.2" />
            </g>
          ) : (
            <g>
              <ellipse cx="102" cy="384" rx="34" ry="11" fill="#5C4033" opacity="0.88" />
              <circle cx="128" cy="389" r="4" fill="#5C4033" />
              <circle cx="118" cy="376" r="3" fill="#4A3228" />
              <circle cx="136" cy="379" r="2.5" fill="#5C4033" />
              <g transform="translate(52, 376) rotate(82)">
                <path d="M-8 -16 Q-30 -44 -4 -66 Q6 -40 -2 -16 Z" fill="#4D7C5B" />
                <path d="M0 -16 Q4 -58 26 -68 Q28 -36 6 -16 Z" fill="#5D926C" />
                <polygon points="-24,-18 24,-18 16,44 -16,44" fill="#C97352" stroke="#9A4E33" strokeWidth="2.2" />
                <rect x="-28" y="-24" width="56" height="10" rx="3" fill="#D98262" stroke="#9A4E33" strokeWidth="2.2" />
              </g>
            </g>
          )}

          {isPlaying && !potFallen && (
            <g transform="translate(64, 214)">
              <rect x="-44" y="-12" width="88" height="22" rx="6" fill="#FFFDF8" stroke="#E86A33" strokeWidth="1.5" />
              <text x="0" y="3" textAnchor="middle" className="font-bold" fontSize="12" fill="#C2410C">
                화분 · +150
              </text>
            </g>
          )}

          <rect x="16" y="198" width="108" height="205" fill="transparent" />
        </g>

        {/* ==================== 2. 협탁과 컵 (+100점) ==================== */}
        <g
          onClick={() => isPlaying && onTriggerMischief('cup')}
          className={isPlaying ? 'cursor-pointer' : ''}
          role="button"
          tabIndex={isPlaying ? 0 : -1}
          aria-label="컵 떨어뜨리기, 100점"
          onKeyDown={(e) => {
            if (isPlaying && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onTriggerMischief('cup');
            }
          }}
        >
          <ellipse cx="184" cy="396" rx="46" ry="11" fill="#B59369" opacity="0.5" />
          <rect x="156" y="318" width="9" height="76" rx="3" fill="#8C6239" />
          <rect x="204" y="318" width="9" height="76" rx="3" fill="#8C6239" />
          <rect x="180" y="322" width="9" height="70" rx="3" fill="#734E2B" />
          <ellipse cx="184" cy="316" rx="54" ry="15" fill="#A6784E" stroke="#7A5330" strokeWidth="2.5" />
          <ellipse cx="184" cy="313" rx="48" ry="11" fill="#BC8B5E" />

          {!cupBroken ? (
            <g>
              {isPlaying && (
                <ellipse
                  cx="196"
                  cy="296"
                  rx="23"
                  ry="23"
                  fill="none"
                  stroke="#E86A33"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  opacity="0.7"
                />
              )}
              <path
                d="M209 286 Q221 286 221 296 Q221 306 209 306"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <rect x="181" y="279" width="29" height="33" rx="5" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
              <ellipse cx="195.5" cy="280" rx="13.5" ry="4" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
              <ellipse cx="195.5" cy="281" rx="9.5" ry="2.5" fill="#6F4E37" />
              <path d="M190 272 Q186 264 192 258" fill="none" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
              <path d="M200 271 Q204 263 198 256" fill="none" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <ellipse cx="152" cy="414" rx="30" ry="10" fill="#6F4E37" opacity="0.82" />
              <ellipse cx="170" cy="422" rx="16" ry="5.5" fill="#6F4E37" opacity="0.78" />
              <g transform="translate(156, 396) rotate(-78)">
                <path
                  d="M27 8 Q37 8 37 16 Q37 24 27 24"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <rect x="0" y="0" width="28" height="30" rx="5" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
                <ellipse cx="14" cy="2" rx="12" ry="3.5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
              </g>
            </g>
          )}

          {isPlaying && !cupBroken && (
            <g transform="translate(184, 246)">
              <rect x="-40" y="-12" width="80" height="22" rx="6" fill="#FFFDF8" stroke="#E86A33" strokeWidth="1.5" />
              <text x="0" y="3" textAnchor="middle" className="font-bold" fontSize="12" fill="#C2410C">
                컵 · +100
              </text>
            </g>
          )}

          <rect x="130" y="232" width="110" height="198" fill="transparent" />
        </g>

        {/* ==================== 3. 소파 (+250점) ==================== */}
        <g
          onClick={() => isPlaying && onTriggerMischief('sofa')}
          className={isPlaying ? 'cursor-pointer' : ''}
          role="button"
          tabIndex={isPlaying ? 0 : -1}
          aria-label="소파 긁기, 250점"
          onKeyDown={(e) => {
            if (isPlaying && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onTriggerMischief('sofa');
            }
          }}
        >
          <ellipse cx="348" cy="348" rx="92" ry="12" fill="#B59369" opacity="0.5" />
          <rect x="272" y="330" width="9" height="16" rx="3" fill="#7A5330" />
          <rect x="415" y="330" width="9" height="16" rx="3" fill="#7A5330" />

          {isPlaying && !sofaScratched && (
            <rect
              x="252"
              y="246"
              width="192"
              height="92"
              rx="18"
              fill="none"
              stroke="#E86A33"
              strokeWidth="2"
              strokeDasharray="5 5"
              opacity="0.7"
            />
          )}

          <rect x="268" y="252" width="160" height="58" rx="14" fill="#D4963D" stroke="#9B6720" strokeWidth="2.4" />
          <line x1="348" y1="258" x2="348" y2="306" stroke="#B67B2A" strokeWidth="2" />
          <rect
            x="284"
            y="264"
            width="34"
            height="32"
            rx="7"
            transform="rotate(-8 301 280)"
            fill="#FFF7EB"
            stroke="#D5C7B0"
            strokeWidth="2"
          />
          <rect x="270" y="298" width="78" height="28" rx="8" fill="#E3A84E" stroke="#9B6720" strokeWidth="2.2" />
          <rect x="348" y="298" width="78" height="28" rx="8" fill="#E3A84E" stroke="#9B6720" strokeWidth="2.2" />
          <rect x="266" y="318" width="164" height="16" rx="5" fill="#B67B2A" stroke="#9B6720" strokeWidth="2" />
          <rect x="256" y="276" width="22" height="56" rx="9" fill="#C98932" stroke="#9B6720" strokeWidth="2.2" />
          <rect x="418" y="276" width="22" height="56" rx="9" fill="#C98932" stroke="#9B6720" strokeWidth="2.2" />

          {sofaScratched && (
            <g>
              <g stroke="#7C2D12" strokeWidth="2.8" strokeLinecap="round">
                <line x1="364" y1="274" x2="386" y2="298" />
                <line x1="374" y1="271" x2="396" y2="295" />
                <line x1="384" y1="268" x2="406" y2="292" />
                <line x1="262" y1="286" x2="275" y2="306" />
                <line x1="268" y1="284" x2="281" y2="304" />
              </g>
              <g stroke="#FFFDF8" strokeWidth="1.4" strokeLinecap="round" opacity="0.85">
                <line x1="366" y1="275" x2="385" y2="296" />
                <line x1="376" y1="272" x2="395" y2="293" />
              </g>
              <circle cx="386" cy="298" r="6" fill="#FFFDF8" stroke="#E2E8F0" strokeWidth="1.2" />
              <circle cx="394" cy="301" r="4.5" fill="#FFFDF8" stroke="#E2E8F0" strokeWidth="1.2" />
              <circle cx="272" cy="312" r="4.5" fill="#FFFDF8" stroke="#E2E8F0" strokeWidth="1.2" />
              <circle cx="372" cy="346" r="4" fill="#FFFDF8" stroke="#E2E8F0" strokeWidth="1" />
              <circle cx="402" cy="350" r="3.5" fill="#FFFDF8" stroke="#E2E8F0" strokeWidth="1" />
            </g>
          )}

          {isPlaying && !sofaScratched && (
            <g transform="translate(348, 224)">
              <rect x="-44" y="-12" width="88" height="22" rx="6" fill="#FFFDF8" stroke="#E86A33" strokeWidth="1.5" />
              <text x="0" y="3" textAnchor="middle" className="font-bold" fontSize="12" fill="#C2410C">
                소파 · +250
              </text>
            </g>
          )}

          <rect x="248" y="210" width="200" height="145" fill="transparent" />
        </g>

        {/* ==================== 4. 휴지 걸이와 두루마리 (+200점) ==================== */}
        <g
          onClick={() => isPlaying && onTriggerMischief('tissue')}
          className={isPlaying ? 'cursor-pointer' : ''}
          role="button"
          tabIndex={isPlaying ? 0 : -1}
          aria-label="휴지 풀어헤치기, 200점"
          onKeyDown={(e) => {
            if (isPlaying && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onTriggerMischief('tissue');
            }
          }}
        >
          <ellipse cx="495" cy="404" rx="34" ry="9" fill="#B59369" opacity="0.5" />
          <rect x="474" y="354" width="8" height="48" rx="3" fill="#8C6239" />
          <rect x="508" y="354" width="8" height="48" rx="3" fill="#8C6239" />
          <rect x="464" y="346" width="62" height="10" rx="4" fill="#B8885C" stroke="#7A5330" strokeWidth="2" />
          <rect x="491" y="302" width="8" height="46" rx="3" fill="#9E734B" />

          {tissueUnraveled && (
            <g>
              <path
                d="M512 338 C536 348 530 376 555 384 C580 392 520 410 490 416 C455 423 428 406 410 420 C396 430 420 442 452 438"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="22"
                strokeLinecap="round"
              />
              <path
                d="M512 338 C536 348 530 376 555 384 C580 392 520 410 490 416 C455 423 428 406 410 420 C396 430 420 442 452 438"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="22"
                strokeLinecap="round"
                strokeDasharray="1 28"
              />
              <polygon points="438,396 454,392 450,404" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
              <polygon points="556,404 574,400 568,413" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
            </g>
          )}

          {isPlaying && !tissueUnraveled && (
            <circle
              cx="495"
              cy="326"
              r="28"
              fill="none"
              stroke="#E86A33"
              strokeWidth="2"
              strokeDasharray="4 4"
              opacity="0.7"
            />
          )}

          <g>
            <rect
              x="477"
              y="308"
              width={tissueUnraveled ? 32 : 36}
              height="36"
              rx="4"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="2"
            />
            <ellipse
              cx={tissueUnraveled ? 493 : 495}
              cy="308"
              rx={tissueUnraveled ? 16 : 18}
              ry="5"
              fill="#F8FAFC"
              stroke="#CBD5E1"
              strokeWidth="1.5"
            />
            <ellipse cx={tissueUnraveled ? 493 : 495} cy="308" rx="6" ry="2.2" fill="#94A3B8" />
            {!tissueUnraveled && (
              <path d="M513 314 L519 340 L507 342 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            )}
          </g>

          {isPlaying && !tissueUnraveled && (
            <g transform="translate(495, 278)">
              <rect x="-42" y="-12" width="84" height="22" rx="6" fill="#FFFDF8" stroke="#E86A33" strokeWidth="1.5" />
              <text x="0" y="3" textAnchor="middle" className="font-bold" fontSize="12" fill="#C2410C">
                휴지 · +200
              </text>
            </g>
          )}

          <rect x="448" y="264" width="106" height="175" fill="transparent" />
        </g>

        {/* ==================== 5. 책상·모니터·키보드 (+300점) 와 집사 ==================== */}
        <g>
          <ellipse cx="705" cy="408" rx="135" ry="15" fill="#B59369" opacity="0.5" />

          <rect x="572" y="308" width="14" height="96" rx="3" fill="#634229" />
          <rect x="822" y="308" width="14" height="96" rx="3" fill="#634229" />
          <rect x="580" y="330" width="248" height="12" fill="#523620" opacity="0.45" />
          <rect x="556" y="295" width="296" height="18" rx="5" fill="#8C5E3C" stroke="#634229" strokeWidth="2.5" />

          <rect x="742" y="268" width="14" height="27" fill="#475569" />
          <rect x="724" y="290" width="50" height="6" rx="2" fill="#334155" />
          <rect x="688" y="185" width="122" height="84" rx="7" fill="#334155" stroke="#1E293B" strokeWidth="3" />
          <rect x="695" y="192" width="108" height="70" rx="3" fill="url(#monitorGlow)" />

          {!keyboardStomped ? (
            <g opacity="0.88">
              <rect x="703" y="201" width="44" height="5" rx="2" fill="#38BDF8" />
              <rect x="703" y="212" width="76" height="4" rx="2" fill="#94A3B8" />
              <rect x="711" y="222" width="60" height="4" rx="2" fill="#64748B" />
              <rect x="703" y="232" width="84" height="4" rx="2" fill="#34D399" />
              <rect x="711" y="242" width="52" height="4" rx="2" fill="#94A3B8" />
            </g>
          ) : (
            <g>
              <rect x="695" y="192" width="108" height="70" rx="3" fill="#7F1D1D" opacity="0.8" />
              <text x="749" y="220" textAnchor="middle" fontSize="13" fill="#FDE047" className="font-bold">
                ㅁㄴㅇㄹ;ㅑ!
              </text>
              <text x="749" y="242" textAnchor="middle" fontSize="11" fill="#FCA5A5" className="font-bold">
                냥냥펀치입력!
              </text>
            </g>
          )}

          <g
            onClick={() => isPlaying && onTriggerMischief('keyboard')}
            className={isPlaying ? 'cursor-pointer' : ''}
            role="button"
            tabIndex={isPlaying ? 0 : -1}
            aria-label="키보드 위에 올라가기, 300점"
            onKeyDown={(e) => {
              if (isPlaying && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onTriggerMischief('keyboard');
              }
            }}
          >
            {isPlaying && !keyboardStomped && (
              <rect
                x="598"
                y="273"
                width="106"
                height="26"
                rx="8"
                fill="none"
                stroke="#E86A33"
                strokeWidth="2"
                strokeDasharray="4 4"
                opacity="0.75"
              />
            )}

            <g transform={keyboardStomped ? 'translate(604, 280) rotate(-3)' : 'translate(604, 280)'}>
              <rect x="0" y="0" width="94" height="15" rx="3" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
              <g fill="#475569">
                <rect x="6" y="3" width="10" height="4" rx="1" />
                <rect x="19" y="3" width="10" height="4" rx="1" />
                <rect x="32" y="3" width="10" height="4" rx="1" />
                <rect x="45" y="3" width="10" height="4" rx="1" />
                <rect x="58" y="3" width="10" height="4" rx="1" />
                <rect x="71" y="3" width="16" height="4" rx="1" />
                <rect x="8" y="9" width="14" height="3.5" rx="1" />
                <rect x="25" y="9" width="40" height="3.5" rx="1" fill="#F97316" />
                <rect x="68" y="9" width="18" height="3.5" rx="1" />
              </g>
            </g>

            {isPlaying && !keyboardStomped && (
              <g transform="translate(646, 252)">
                <rect x="-46" y="-12" width="92" height="22" rx="6" fill="#FFFDF8" stroke="#E86A33" strokeWidth="1.5" />
                <text x="0" y="3" textAnchor="middle" className="font-bold" fontSize="12" fill="#C2410C">
                  키보드 · +300
                </text>
              </g>
            )}

            <rect x="572" y="230" width="148" height="90" fill="transparent" />
          </g>

          <ButlerCharacter state={butlerState} nagLine={butlerNagLine} anger={anger} />
        </g>

        {/* ==================== 보너스 츄르 (누르면 분노 -20) ==================== */}
        {churuItem && isPlaying && (
          <g
            transform={`translate(${churuItem.x}, ${churuItem.y})`}
            onClick={onCollectChuru}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="츄르 먹기, 분노 20% 감소"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onCollectChuru();
              }
            }}
          >
            {/* 깜빡이는 빛 테두리 */}
            <circle cx="0" cy="0" r="32" fill="#FDF2F8" opacity="0.65" stroke="#EC4899" strokeWidth="2" strokeDasharray="4 4" className="animate-sparkle" />
            {/* 츄르 봉지 */}
            <g transform="rotate(-18)">
              <rect x="-24" y="-8" width="40" height="16" rx="4" fill="#F43F5E" stroke="#9F1239" strokeWidth="2" />
              <rect x="-18" y="-5" width="22" height="10" rx="2" fill="#FFF1F2" />
              <text x="-7" y="2.5" textAnchor="middle" fontSize="8" className="font-bold" fill="#BE123C">
                츄르
              </text>
              {/* 봉지 끝으로 나온 츄르 */}
              <path d="M16 -4 Q26 -3 25 2 Q22 5 16 4 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
            </g>
            {/* 글자 */}
            <g transform="translate(0, -34)">
              <rect x="-52" y="-12" width="104" height="22" rx="6" fill="#FDF2F8" stroke="#EC4899" strokeWidth="1.8" />
              <text x="0" y="3" textAnchor="middle" fontSize="11.5" className="font-bold" fill="#9D174D">
                츄르 · 분노 -20%
              </text>
            </g>
            {/* 손가락으로 누르기 쉽게 넓힌 투명 터치 영역 */}
            <rect x="-48" y="-44" width="96" height="84" fill="transparent" />
          </g>
        )}

        {/* 고양이 : catPos 로 옮기고, 위치가 바뀌면 0.22초 동안 부드럽게 미끄러진다 (CSS transition) */}
        {/* ==================== 고양이 ==================== */}
        <g
          style={{
            transform: `translate(${catPos.x}px, ${catPos.y}px)`,
            transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <CatCharacter pose={catPose} />
        </g>

        {/* ==================== 떠오르는 점수·효과음 말풍선 ==================== */}
        {popups.map((popup) => (
          <g key={popup.id} transform={`translate(${popup.x}, ${popup.y})`} pointerEvents="none">
            <g className="animate-float-up">
              <rect
                x="-76"
                y="-24"
                width="152"
                height={popup.subText ? 44 : 28}
                rx="8"
                fill={
                  popup.tone === 'calm'
                    ? '#FDF2F8'
                    : popup.tone === 'warn'
                      ? '#FEF2F2'
                      : '#FFFBEB'
                }
                stroke={
                  popup.tone === 'calm'
                    ? '#EC4899'
                    : popup.tone === 'warn'
                      ? '#DC2626'
                      : '#F59E0B'
                }
                strokeWidth="2"
              />
              <text
                x="0"
                y="-5"
                textAnchor="middle"
                fontSize="15"
                className="font-display"
                fill={
                  popup.tone === 'calm'
                    ? '#BE185D'
                    : popup.tone === 'warn'
                      ? '#B91C1C'
                      : '#B45309'
                }
              >
                {popup.text}
              </text>
              {popup.subText && (
                <text
                  x="0"
                  y="13"
                  textAnchor="middle"
                  fontSize="10.5"
                  className="font-bold"
                  fill={popup.tone === 'calm' ? '#DB2777' : '#78350F'}
                >
                  {popup.subText}
                </text>
              )}
            </g>
          </g>
        ))}
      </svg>

      {/* 화면 가운데 큰 콤보 표시 */}
      {comboBanner && comboBanner.combo >= 2 && (
        <div
          key={`combo-${comboBanner.key}`}
          className="pointer-events-none absolute inset-0 flex items-center justify-center z-10"
          aria-live="polite"
        >
          <div className="animate-combo-pop text-center px-6 py-3 rounded-2xl bg-[#FFFDF8]/92 border-2 border-[#EA580C] shadow-lg">
            <div className="font-display text-4xl sm:text-6xl text-[#EA580C] tracking-tight drop-shadow-sm">
              콤보 x{comboBanner.combo}!
            </div>
            <div className="text-xs sm:text-sm font-bold text-[#9A3412] mt-0.5">
              점수 {comboBanner.combo}배 적용 중!
            </div>
          </div>
        </div>
      )}

      {/* 단계가 오를 때 위쪽 가운데에 잠깐 뜨는 알림 */}
      {stageBanner && (!comboBanner || comboBanner.combo < 2) && (
        <div
          key={`stage-${stageBanner.key}`}
          className="pointer-events-none absolute top-4 inset-x-0 flex justify-center z-10"
          aria-live="polite"
        >
          <div className="animate-combo-pop px-5 py-2 rounded-xl bg-[#1E3A8A]/92 border border-[#93C5FD] text-white shadow-md text-center">
            <div className="font-display text-xl sm:text-2xl">
              {stageBanner.stage}단계 진입!
            </div>
            <div className="text-xs font-medium text-blue-100">
              집사가 더 자주, 더 오래 돌아봅니다!
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------- 작은 컴포넌트 : 집사 그림 -------------------- */

const ButlerCharacter: React.FC<{ state: ButlerState; nagLine: string; anger: number }> = ({
  state,
  nagLine,
  anger,
}) => {
  // 쳐다보기·녹음·폭발 상태에서는 얼굴을 왼쪽(고양이 쪽)으로 돌린다
  const isLookingLeft = state === 'LOOKING' || state === 'MELTED' || state === 'EXPLODED';
  const isWarning = state === 'WARNING';
  const [nagLine1, nagLine2] = splitBubbleLines(nagLine || '아이고... 귀여워서 봐준다');  // 잔소리 대사를 두 줄로 나눠 말풍선에 넣는다

  return (
    <g transform="translate(795, 305)">
      <line x1="0" y1="68" x2="0" y2="95" stroke="#334155" strokeWidth="8" />
      <line x1="-26" y1="98" x2="26" y2="98" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
      <circle cx="-24" cy="103" r="4.5" fill="#0F172A" />
      <circle cx="24" cy="103" r="4.5" fill="#0F172A" />
      <circle cx="0" cy="103" r="4.5" fill="#0F172A" />

      <rect x="-32" y="56" width="64" height="14" rx="6" fill="#334155" />
      <rect
        x={isLookingLeft ? 16 : 10}
        y="-14"
        width="16"
        height="74"
        rx="7"
        fill="#475569"
        stroke="#1E293B"
        strokeWidth="2"
      />

      <path d="M-12 56 L-30 62 L-34 94" fill="none" stroke="#334155" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="-38" cy="96" rx="9" ry="5" fill="#F97316" />

      <path
        d={
          state === 'EXPLODED'
            ? 'M-24 58 L-28 -8 Q0 -22 24 -6 L20 58 Z'
            : 'M-20 58 L-22 -4 Q0 -16 20 -4 L18 58 Z'
        }
        fill="#3B5978"
        stroke="#1E293B"
        strokeWidth="2"
      />

      {!isLookingLeft ? (
        <path d="M-10 8 L-48 2 L-72 -8" fill="none" stroke="#4D7094" strokeWidth="11" strokeLinecap="round" />
      ) : state === 'MELTED' ? (
        <path d="M-12 12 Q-34 28 -26 42" fill="none" stroke="#4D7094" strokeWidth="11" strokeLinecap="round" />
      ) : (
        <path d="M-14 10 L-46 -4" fill="none" stroke="#4D7094" strokeWidth="11" strokeLinecap="round" />
      )}

      <g transform={state === 'EXPLODED' ? 'translate(-2, -32) scale(1.06)' : 'translate(0, -26)'}>
        <circle
          cx="0"
          cy="0"
          r="24"
          fill={state === 'EXPLODED' ? '#FCA5A5' : '#FDE2C8'}
          stroke="#2C241E"
          strokeWidth="2"
        />

        <path d="M-24 -2 C-24 -24 24 -26 24 -2 C18 -14 0 -16 -24 -2 Z" fill="#2D2424" />
        <circle cx="18" cy="-18" r="9" fill="#2D2424" />

        {state === 'WORKING' && (
          <g>
            <path d="M-6 -24 C18 -24 25 -8 24 8 C14 14 2 8 -6 -24 Z" fill="#2D2424" />
            <circle cx="-13" cy="0" r="2.2" fill="#1E293B" />
            <circle cx="-13" cy="0" r="7" fill="none" stroke="#475569" strokeWidth="1.8" />
          </g>
        )}

        {isWarning && (
          <g>
            <circle cx="-10" cy="-1" r="2.8" fill="#1E293B" />
            <circle cx="-10" cy="-1" r="7.5" fill="none" stroke="#475569" strokeWidth="2" />
            <line x1="-17" y1="-10" x2="-4" y2="-8" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M-12 10 Q-6 12 -2 9" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {state === 'LOOKING' && (
          <g>
            <circle cx="-11" cy="-1" r="3" fill="#1E293B" />
            <circle cx="3" cy="-1" r="3" fill="#1E293B" />
            <circle cx="-11" cy="-1" r="7" fill="none" stroke="#1E293B" strokeWidth="2" />
            <circle cx="3" cy="-1" r="7" fill="none" stroke="#1E293B" strokeWidth="2" />
            <line x1="-17" y1="-11" x2="-6" y2="-7" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="-1" y1="-7" x2="10" y2="-11" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M-10 11 L0 11" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {state === 'MELTED' && (
          <g>
            <ellipse cx="-14" cy="6" rx="5" ry="3" fill="#F472B6" opacity="0.65" />
            <ellipse cx="6" cy="6" rx="5" ry="3" fill="#F472B6" opacity="0.65" />
            <path d="M-15 -1 Q-11 -6 -7 -1" fill="none" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M-1 -1 Q3 -6 7 -1" fill="none" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M-9 9 Q-4 14 2 9" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
            <text x="-34" y="-14" fontSize="16" fill="#EC4899" className="animate-sparkle">♥</text>
            <text x="16" y="-22" fontSize="13" fill="#F43F5E" className="animate-sparkle">♥</text>
          </g>
        )}

        {state === 'EXPLODED' && (
          <g>
            <circle cx="-11" cy="-2" r="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.8" />
            <circle cx="3" cy="-2" r="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.8" />
            <circle cx="-12" cy="-2" r="1.8" fill="#1E293B" />
            <circle cx="2" cy="-2" r="1.8" fill="#1E293B" />
            <line x1="-18" y1="-12" x2="-6" y2="-6" stroke="#7F1D1D" strokeWidth="3" strokeLinecap="round" />
            <line x1="-1" y1="-6" x2="10" y2="-12" stroke="#7F1D1D" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="-4" cy="11" rx="7" ry="6" fill="#7F1D1D" />
          </g>
        )}

        {anger >= 60 && state !== 'MELTED' && (
          <g transform="translate(14, -18)">
            <path d="M-4 -4 L0 0 L-4 4 M4 -4 L0 0 L4 4" fill="none" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}
      </g>

      {isWarning && (
        <g transform="translate(-76, -84)">
          <rect x="-56" y="-20" width="112" height="32" rx="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <polygon points="36,12 46,20 48,12" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <text x="0" y="1" textAnchor="middle" fontSize="13" className="font-bold" fill="#92400E">
            어라...? 무슨 소리지
          </text>
        </g>
      )}

      {state === 'LOOKING' && (
        <g transform="translate(-82, -88)">
          <rect x="-66" y="-22" width="132" height="34" rx="10" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.2" />
          <polygon points="44,12 54,20 56,12" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.2" />
          <text x="0" y="0" textAnchor="middle" fontSize="13.5" className="font-bold" fill="#991B1B">
            👀 뭐 하는 거야?!
          </text>
        </g>
      )}

      {state === 'MELTED' && (
        <g transform="translate(-105, -104)">
          <rect
            x="-92"
            y="-22"
            width="184"
            height={nagLine2 ? 48 : 34}
            rx="10"
            fill="#FCE7F3"
            stroke="#EC4899"
            strokeWidth="2.2"
          />
          <polygon
            points={nagLine2 ? '64,26 74,34 76,26' : '64,12 74,20 76,12'}
            fill="#FCE7F3"
            stroke="#EC4899"
            strokeWidth="2.2"
          />
          <text
            x="0"
            y={nagLine2 ? -2 : 0}
            textAnchor="middle"
            fontSize="12.5"
            className="font-bold"
            fill="#9D174D"
          >
            {nagLine1}
          </text>
          {nagLine2 && (
            <text x="0" y="16" textAnchor="middle" fontSize="12.5" className="font-bold" fill="#9D174D">
              {nagLine2}
            </text>
          )}
        </g>
      )}

      {state === 'EXPLODED' && (
        <g transform="translate(-96, -96)">
          <rect x="-82" y="-22" width="164" height="36" rx="10" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.2" />
          <text x="0" y="1" textAnchor="middle" fontSize="14" className="font-display" fill="#FFFFFF">
            너 이 녀석!! 간식 압수!
          </text>
        </g>
      )}
    </g>
  );
};

/* -------------------- 작은 컴포넌트 : 고양이 그림 -------------------- */

const CatCharacter: React.FC<{ pose: CatPose }> = ({ pose }) => {
  const isCute = pose === 'CUTE_CAUGHT';
  // 자세에 따라 꼬리·눈·발 모양을 바꾼다. 장난 중에는 앞발 휘두르기, 평소에는 숨쉬기 애니메이션
  const isChuru = pose === 'CHURU_EATING';
  const isAction =
    pose === 'CUP_ACTION' ||
    pose === 'POT_ACTION' ||
    pose === 'TISSUE_ACTION' ||
    pose === 'SOFA_ACTION' ||
    pose === 'KEYBOARD_ACTION';

  return (
    <g className={isAction ? 'animate-cat-swat' : 'animate-cat-breathe'}>
      <ellipse cx="0" cy="24" rx="34" ry="9" fill="#9A7D56" opacity="0.35" />

      <path
        d={
          isCute || isChuru
            ? 'M22 14 Q44 10 42 -6 Q41 -14 34 -10'
            : 'M20 12 Q46 4 44 -16 Q42 -26 32 -20'
        }
        fill="none"
        stroke="#E99A4B"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path d="M36 -2 Q44 -6 43 -13" fill="none" stroke="#C46E22" strokeWidth="3" strokeLinecap="round" />

      <ellipse cx="0" cy="8" rx="25" ry="20" fill="#F4A85B" stroke="#7C4315" strokeWidth="2.2" />
      <ellipse cx="-2" cy="12" rx="14" ry="12" fill="#FFF7EB" />

      {isCute || isChuru ? (
        <g>
          <ellipse cx="-8" cy="4" rx="6" ry="5" fill="#FFF7EB" stroke="#7C4315" strokeWidth="1.8" />
          <ellipse cx="6" cy="4" rx="6" ry="5" fill="#FFF7EB" stroke="#7C4315" strokeWidth="1.8" />
        </g>
      ) : pose === 'CUP_ACTION' || pose === 'POT_ACTION' || pose === 'TISSUE_ACTION' || pose === 'SOFA_ACTION' ? (
        <g>
          <ellipse cx="-26" cy="-12" rx="7" ry="6" fill="#FFF7EB" stroke="#7C4315" strokeWidth="2" />
          <circle cx="-27" cy="-12" r="2.2" fill="#FDA4AF" />
          {pose === 'SOFA_ACTION' && (
            <g stroke="#FFFDF8" strokeWidth="1.6" strokeLinecap="round">
              <line x1="-32" y1="-15" x2="-37" y2="-17" />
              <line x1="-33" y1="-11" x2="-38" y2="-12" />
              <line x1="-31" y1="-7" x2="-36" y2="-7" />
            </g>
          )}
          <ellipse cx="8" cy="22" rx="7" ry="4.5" fill="#FFF7EB" stroke="#7C4315" strokeWidth="1.8" />
        </g>
      ) : (
        <g>
          <ellipse cx="-11" cy="22" rx="7" ry="4.5" fill="#FFF7EB" stroke="#7C4315" strokeWidth="1.8" />
          <ellipse cx="9" cy="22" rx="7" ry="4.5" fill="#FFF7EB" stroke="#7C4315" strokeWidth="1.8" />
        </g>
      )}

      <g transform={isCute ? 'translate(-2, -19) rotate(-6)' : 'translate(-2, -20)'}>
        <polygon points="-20,-6 -24,-28 -4,-17" fill="#F4A85B" stroke="#7C4315" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="20,-6 24,-28 4,-17" fill="#F4A85B" stroke="#7C4315" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="-18,-9 -20,-22 -7,-15" fill="#FDA4AF" />
        <polygon points="18,-9 20,-22 7,-15" fill="#FDA4AF" />

        <ellipse cx="0" cy="-2" rx="24" ry="20" fill="#F4A85B" stroke="#7C4315" strokeWidth="2.2" />
        <ellipse cx="-2" cy="5" rx="12" ry="8.5" fill="#FFF7EB" />
        <path d="M-5 -20 L-3 -14 M0 -21 L0 -13 M5 -20 L3 -14" stroke="#C46E22" strokeWidth="2.4" strokeLinecap="round" />

        {isCute ? (
          <g>
            <ellipse cx="-14" cy="4" rx="5.5" ry="3.2" fill="#F472B6" opacity="0.65" />
            <ellipse cx="10" cy="4" rx="5.5" ry="3.2" fill="#F472B6" opacity="0.65" />
            <circle cx="-10" cy="-4" r="6.5" fill="#1E1B18" />
            <circle cx="7" cy="-4" r="6.5" fill="#1E1B18" />
            <circle cx="-12" cy="-6" r="2.6" fill="#FFFFFF" />
            <circle cx="5" cy="-6" r="2.6" fill="#FFFFFF" />
            <circle cx="-8" cy="-1.5" r="1.3" fill="#FFFFFF" />
            <circle cx="9" cy="-1.5" r="1.3" fill="#FFFFFF" />
            <polygon points="-3.5,2 0.5,2 -1.5,4.5" fill="#FB7185" />
            <path d="M-7 6 Q-4 9 -1.5 5.5 Q1 9 4 6" fill="none" stroke="#7C4315" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        ) : isChuru ? (
          <g>
            <ellipse cx="-14" cy="4" rx="5.5" ry="3.2" fill="#F472B6" opacity="0.65" />
            <ellipse cx="10" cy="4" rx="5.5" ry="3.2" fill="#F472B6" opacity="0.65" />
            <path d="M-14 -3 Q-10 -8 -6 -3" fill="none" stroke="#1E1B18" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M2 -3 Q6 -8 10 -3" fill="none" stroke="#1E1B18" strokeWidth="2.4" strokeLinecap="round" />
            <polygon points="-4,2 0,2 -2,4.5" fill="#FB7185" />
            <ellipse cx="-2" cy="7.5" rx="3.5" ry="2.8" fill="#FB7185" />
          </g>
        ) : (
          <g>
            <ellipse cx="-10" cy="-4" rx="3.4" ry="4.2" fill="#1E1B18" />
            <ellipse cx="6" cy="-4" rx="3.4" ry="4.2" fill="#1E1B18" />
            <circle cx="-11" cy="-5.5" r="1.3" fill="#FFFFFF" />
            <circle cx="5" cy="-5.5" r="1.3" fill="#FFFFFF" />
            {isAction && (
              <>
                <line x1="-15" y1="-10" x2="-6" y2="-8" stroke="#7C4315" strokeWidth="2" strokeLinecap="round" />
                <line x1="2" y1="-8" x2="11" y2="-10" stroke="#7C4315" strokeWidth="2" strokeLinecap="round" />
              </>
            )}
            <polygon points="-4,2 0,2 -2,4.5" fill="#FB7185" />
            <path d="M-7 6 Q-4 8.5 -2 5.5 Q0 8.5 3 6" fill="none" stroke="#7C4315" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}

        <g stroke="#7C4315" strokeWidth="1.5" strokeLinecap="round" opacity="0.75">
          <line x1="-16" y1="2" x2="-28" y2="0" />
          <line x1="-16" y1="6" x2="-28" y2="8" />
          <line x1="12" y1="2" x2="24" y2="0" />
          <line x1="12" y1="6" x2="24" y2="8" />
        </g>

        {isCute && (
          <g>
            <text x="-34" y="-22" fontSize="15" fill="#F59E0B" className="animate-sparkle">✦</text>
            <text x="22" y="-20" fontSize="14" fill="#EC4899" className="animate-sparkle">♡</text>
            <g transform="translate(0, -44)">
              <rect x="-36" y="-13" width="72" height="24" rx="9" fill="#FFFDF8" stroke="#EC4899" strokeWidth="2" />
              <text x="0" y="3" textAnchor="middle" fontSize="12.5" className="font-display" fill="#DB2777">
                야옹...♡
              </text>
            </g>
          </g>
        )}

        {isChuru && (
          <g>
            <text x="22" y="-20" fontSize="15" fill="#EC4899" className="animate-sparkle">♥</text>
            <g transform="translate(0, -44)">
              <rect x="-38" y="-13" width="76" height="24" rx="9" fill="#FFFDF8" stroke="#F43F5E" strokeWidth="2" />
              <text x="0" y="3" textAnchor="middle" fontSize="12.5" className="font-display" fill="#E11D48">
                냠냠! ♡
              </text>
            </g>
          </g>
        )}
      </g>
    </g>
  );
};
