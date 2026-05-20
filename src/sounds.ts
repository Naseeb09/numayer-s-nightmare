// A simple retro sound generator using Web Audio API
class SoundManager {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private currentBgmType: 'home' | 'game' | null = null;
  private bgmTimeout: any = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playClick() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.02, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  playButtonSound() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  playWeaponSound() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.02, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  playActivitySound() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(50, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.02, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  playUnlock() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.1);
      gain.gain.setValueAtTime(0.05, now + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.2);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.2);
    });
  }

  playBattleComplete() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [261.63, 392.00, 523.25, 783.99, 1046.50].forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, now + i * 0.1);
      gain.gain.setValueAtTime(0.04, now + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.2);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.2);
    });
  }

  // Weapon-specific sounds
  playPoke() { this.playOsc('sine', 440, 110, 0.1, 0.05); }
  playTickle() { this.playOsc('triangle', 880, 1760, 0.1, 0.04, true); }
  playSplash() { this.playOsc('sawtooth', 200, 50, 0.2, 0.03); }
  playBonk() { this.playOsc('square', 150, 40, 0.15, 0.06); }
  playPop() { this.playOsc('sine', 1200, 50, 0.05, 0.08); }

  private playOsc(type: OscillatorType, startFreq: number, endFreq: number, duration: number, vol: number, rampUp = false) {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, this.ctx.currentTime);
    if (rampUp) osc.frequency.linearRampToValueAtTime(endFreq, this.ctx.currentTime + duration);
    else osc.frequency.exponentialRampToValueAtTime(endFreq, this.ctx.currentTime + duration);
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  switchBGM(type: 'home' | 'game') {
    if (this.currentBgmType === type) return;
    this.stopBGM();
    this.currentBgmType = type;
    setTimeout(() => this.startBGM(type), 200);
  }

  startBGM(type: 'home' | 'game') {
    this.init();
    if (!this.ctx) return;

    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.bgmGain.gain.linearRampToValueAtTime(0.15, this.ctx.currentTime + 1.0);
    this.bgmGain.connect(this.ctx.destination);

    const playNote = (freq: number, time: number, duration: number, wave: OscillatorType = 'triangle', volume = 0.2) => {
      if (!this.ctx || !this.bgmGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, time);
      g.gain.setValueAtTime(0, time);
      g.gain.linearRampToValueAtTime(volume, time + 0.02);
      g.gain.linearRampToValueAtTime(0, time + duration);
      osc.connect(g);
      g.connect(this.bgmGain);
      osc.start(time);
      osc.stop(time + duration);
    };

    // Melodies in A Minor / C Major for better vibe
    // Home: Chill but catchy
    const homeMelody = [440.00, 493.88, 523.25, 587.33, 523.25, 493.88];
    // Game: Fast and rhythmic
    const gameBass = [110.00, 110.00, 130.81, 146.83];
    const gameArp = [220.00, 261.63, 329.63, 392.00, 440.00, 392.00, 329.63, 261.63];
    
    const tempo = type === 'home' ? 0.4 : 0.15;
    
    let startTime = this.ctx.currentTime + 0.1;
    const loop = () => {
      if (!this.bgmGain || this.currentBgmType !== type) return;
      
      const currentTime = this.ctx?.currentTime || 0;
      if (startTime < currentTime) startTime = currentTime + 0.1;

      if (type === 'home') {
        homeMelody.forEach((freq, i) => {
          playNote(freq, startTime + i * tempo, tempo * 0.9, 'sine', 0.1);
        });
        startTime += homeMelody.length * tempo;
        this.bgmTimeout = setTimeout(loop, homeMelody.length * tempo * 1000);
      } else {
        // Game loop: Fast bass + fast arpeggio
        gameBass.forEach((freq, i) => {
          playNote(freq, startTime + i * (tempo * 2), tempo * 1.8, 'square', 0.08);
        });
        gameArp.forEach((freq, i) => {
          playNote(freq, startTime + i * tempo, tempo * 0.8, 'triangle', 0.15);
        });
        startTime += gameArp.length * tempo;
        this.bgmTimeout = setTimeout(loop, gameArp.length * tempo * 1000);
      }
    };
    
    loop();
  }

  stopBGM() {
    clearTimeout(this.bgmTimeout);
    if (this.bgmGain) {
      this.bgmGain.gain.cancelScheduledValues(this.ctx?.currentTime || 0);
      this.bgmGain.gain.linearRampToValueAtTime(0, (this.ctx?.currentTime || 0) + 0.2);
      const prevGain = this.bgmGain;
      setTimeout(() => {
        try { prevGain.disconnect(); } catch(e) {}
      }, 300);
      this.bgmGain = null;
    }
  }
}

export const sounds = new SoundManager();
