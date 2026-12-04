// ConfettiBurst : 당첨 순간 화면 가운데서 꽃가루 64조각을 터뜨리는 컴포넌트
// <canvas> 에 직접 그린다 (조각 64개를 HTML 요소로 만들면 무거워서)
import {useEffect, useRef} from 'react';

// triggerKey 가 바뀔 때마다 한 번 터진다 (App 에서 당첨될 때 1씩 올린다)
interface ConfettiBurstProps {
  triggerKey: number;
  colors?: string[];
}

// 꽃가루 한 조각 : 위치(x, y) · 속도(vx, vy) · 크기 · 색 · 회전 각도와 회전 속도 · 투명도
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  alpha: number;
}

const DEFAULT_COLORS = ['#E11D48', '#FBBF24', '#2563EB', '#22C55E', '#F97316', '#2DD4BF', '#7C3AED', '#F472B6'];

export function ConfettiBurst({triggerKey, colors = DEFAULT_COLORS}: ConfettiBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (triggerKey === 0) return;  // 처음 화면을 열 때(0)는 터뜨리지 않는다

    // '동작 줄이기' 를 켠 사용자에게는 애니메이션을 보여 주지 않는다
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 고해상도 화면(레티나 등)에서 흐리지 않게 캔버스 픽셀 수를 화면 배율만큼 늘리고, 그리기 좌표는 scale 로 맞춘다
    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // 터지는 지점 : 화면 가운데, 룰렛이 있는 높이쯤
    const originX = width / 2;
    const originY = Math.min(height * 0.42, 340);
    const activeColors = colors.length > 0 ? colors : DEFAULT_COLORS;

    // 조각 64개를 만들고 사방(0~360도)으로 무작위 속도를 준다. vy 에서 4.5 를 빼서 처음엔 위로 솟구치게 한다
    const particles: Particle[] = Array.from({length: 64}, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 9;
      return {
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4.5,
        size: 6 + Math.random() * 6,
        color: activeColors[Math.floor(Math.random() * activeColors.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        alpha: 1,
      };
    });

    let rafId = 0;

    // 한 프레임 그리기 : 위치 이동 → 중력(vy += 0.24) → 공기 저항(vx 0.985배) → 회전 → 점점 투명하게
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      let active = 0;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.vx *= 0.985;
        p.rotation += p.vRot;
        p.alpha -= 0.011;

        if (p.alpha <= 0) continue;
        active++;

        // save/restore : 조각마다 바꾼 위치·회전·투명도 설정이 다음 조각에 번지지 않게 한다
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
        ctx.restore();
      }

      // 보이는 조각이 남아 있으면 다음 프레임, 다 사라지면 캔버스를 지우고 끝
      if (active > 0) {
        rafId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(render);

    // 정리 함수 : 다시 터지거나 화면이 바뀌면 이전 애니메이션을 멈춘다
    return () => {
      cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [triggerKey]);

  // aria-hidden : 화면 읽기 프로그램이 무시 / pointer-events-none : 캔버스가 화면을 덮어도 아래 버튼을 누를 수 있게 한다
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}
