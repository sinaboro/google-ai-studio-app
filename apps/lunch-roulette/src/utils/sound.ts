// sound.ts : 음악 파일 없이 브라우저의 Web Audio API 로 소리를 직접 만든다
// (오실레이터 = 소리 파형 생성기, gain = 음량 조절기 → 스피커(destination) 로 연결)
let audioCtx: AudioContext | null = null;

// AudioContext 는 하나만 만들어 계속 쓴다. 브라우저는 사용자가 한 번 클릭하기 전에는 소리를 막아 두므로(suspended) resume 으로 깨운다
function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    // 옛 사파리는 webkitAudioContext 라는 이름을 쓴다
    window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

// 칸을 지날 때 '틱' : 높은 음(860Hz)에서 낮은 음으로 0.03초 만에 떨어지는 짧은 소리
export function playTickSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(860, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.028);

    // 음량도 0.03초 만에 거의 0 으로 줄여 '딱' 하고 끊기게 한다
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.032);
  } catch {
    // 브라우저 오디오 정책으로 차단된 경우 조용히 무시
  }
}

// 당첨 '딩동댕' : 도·미·솔·높은 도 4음을 0.085초 간격으로 차례로 울린다
export function playWinChime(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];  // C5, E5, G5, C6 의 주파수(Hz)
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = now + idx * 0.085;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      // 음량을 0 에서 0.02초 만에 키웠다가 0.42초 동안 서서히 줄인다 (종소리 느낌)
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(0.16, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.45);
    });
  } catch {
    // 브라우저 오디오 정책으로 차단된 경우 조용히 무시
  }
}
