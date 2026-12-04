// sound.ts : 효과음 엔진. 소리 파일 없이 Web Audio API 로 파형(오실레이터)을 만들어 소리를 낸다
// 공통 패턴 : 오실레이터(음 높이·파형) → gain(음량) → 스피커. 음 높이와 음량을 시간에 따라 바꿔 효과음을 흉내 낸다
class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  // AudioContext 는 처음 필요할 때 한 번만 만든다. 음소거면 null 을 돌려줘서 모든 play 함수가 아무것도 하지 않는다
  // 브라우저가 소리를 잠가 둔 상태(suspended)면 resume 으로 깨운다
  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') {
      return null;
    }
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        return null;
      }
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  // 게임 시작 버튼을 누를 때 불러서 소리를 미리 깨운다 (브라우저는 사용자 동작 뒤에만 소리를 허락한다)
  public unlock(): void {
    this.getContext();
  }

  // 컵 : 높은 음이 빠르게 내려가는 '휙' + 유리 부딪히는 '쨍' 두 번
  public playCupFall(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.18);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);

    [980, 1420].forEach((freq, idx) => {
      const clink = ctx.createOscillator();
      const cGain = ctx.createGain();
      clink.type = 'sine';
      clink.frequency.setValueAtTime(freq, now + 0.14 + idx * 0.03);
      cGain.gain.setValueAtTime(0.12, now + 0.14 + idx * 0.03);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28 + idx * 0.03);
      clink.connect(cGain);
      cGain.connect(ctx.destination);
      clink.start(now + 0.14 + idx * 0.03);
      clink.stop(now + 0.3 + idx * 0.03);
    });
  }

  // 화분 : 낮은 '쿵' + 도자기 깨지는 짧은 소리 세 번
  public playPotFall(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 화분이 떨어지는 낮은 '쿵'
    const thud = ctx.createOscillator();
    const tGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(220, now);
    thud.frequency.exponentialRampToValueAtTime(75, now + 0.24);
    tGain.gain.setValueAtTime(0.22, now);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    thud.connect(tGain);
    tGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.27);

    // 도자기 깨지는 소리
    [540, 390, 620].forEach((freq, idx) => {
      const crack = ctx.createOscillator();
      const cGain = ctx.createGain();
      crack.type = 'triangle';
      const start = now + 0.08 + idx * 0.04;
      crack.frequency.setValueAtTime(freq, start);
      crack.frequency.exponentialRampToValueAtTime(freq * 0.6, start + 0.07);
      cGain.gain.setValueAtTime(0.09, start);
      cGain.gain.exponentialRampToValueAtTime(0.001, start + 0.08);
      crack.connect(cGain);
      cGain.connect(ctx.destination);
      crack.start(start);
      crack.stop(start + 0.09);
    });
  }

  public playTissueUnravel(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    for (let i = 0; i < 4; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = now + i * 0.055;
      osc.frequency.setValueAtTime(420 + i * 95, start);
      osc.frequency.exponentialRampToValueAtTime(280 + i * 60, start + 0.045);
      gain.gain.setValueAtTime(0.1, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.055);
    }
  }

  public playSofaScratch(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 3 quick claw swipes
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const start = now + i * 0.075;
      osc.frequency.setValueAtTime(760 - i * 40, start);
      osc.frequency.exponentialRampToValueAtTime(310, start + 0.06);
      gain.gain.setValueAtTime(0.07, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.07);
    }
  }

  public playKeyboardStomp(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [520, 680, 440, 760, 580];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      const start = now + idx * 0.042;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.06, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.035);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.04);
    });
  }

  // 콤보 : 콤보가 클수록 높은 음 (최대 1100Hz)
  public playComboChime(combo: number): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const baseFreq = Math.min(1100, 520 + combo * 90);

    [baseFreq, baseFreq * 1.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.1, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.18);
    });
  }

  public playButlerWarning(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = now + idx * 0.09;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.09, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.12);
    });
  }

  // 귀여운 '야옹' : 음이 올라갔다 내려오는 소리 + 반짝이는 높은 음 두 개
  public playCuteMeow(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.linearRampToValueAtTime(860, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(610, now + 0.36);
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);

    [1046.5, 1318.5].forEach((freq, idx) => {
      const chime = ctx.createOscillator();
      const cGain = ctx.createGain();
      chime.type = 'sine';
      const start = now + 0.18 + idx * 0.08;
      chime.frequency.setValueAtTime(freq, start);
      cGain.gain.setValueAtTime(0.08, start);
      cGain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      chime.connect(cGain);
      cGain.connect(ctx.destination);
      chime.start(start);
      chime.stop(start + 0.24);
    });
  }

  public playChuruEat(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.12, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.2);
    });
  }

  public playStageUp(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [440, 554.37, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.09, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.16);
    });
  }

  public playGameOver(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const start = now + idx * 0.14;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.08, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.18);
    });
  }
}

// 앱 전체가 같은 효과음 엔진 하나를 쓴다
export const soundEngine = new SoundEngine();
