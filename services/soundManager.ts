
export class SoundManager {
    private ctx: AudioContext | null = null;
    private masterGain: GainNode | null = null;
    private bgmGain: GainNode | null = null;
    private sfxGain: GainNode | null = null;
    
    private isMuted: boolean = false;
    private initialized: boolean = false;
    
    // BGM Sequencing
    private isPlayingBgm: boolean = false;
    private nextNoteTime: number = 0;
    private currentNote: number = 0;
    private tempo: number = 120;
    private schedulerInterval: number | null = null;
    private currentBgmType: 'NORMAL' | 'BOSS' | 'SHOP' | 'RHYTHM' | null = null;

    // Settings
    public settings = {
        bgmVolume: 0.4,
        sfxVolume: 0.6 // Increased base volume for SFX
    };
  
    constructor() {
      // Singleton instance
    }
  
    init() {
      if (this.initialized) return;
      
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        this.ctx = new AudioContextClass();
        
        // Master Gain
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);
        this.masterGain.gain.value = 1.0;

        // Channel Gains
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = this.settings.bgmVolume;
        this.bgmGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.settings.sfxVolume;
        this.sfxGain.connect(this.masterGain);

        this.initialized = true;
      } catch (e) {
        console.warn('Web Audio API not supported', e);
      }
    }
  
    resume() {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    setVolumes(bgm: number, sfx: number) {
        this.settings.bgmVolume = Math.max(0, Math.min(1, bgm));
        this.settings.sfxVolume = Math.max(0, Math.min(1, sfx));
        
        if (this.bgmGain) this.bgmGain.gain.setTargetAtTime(this.settings.bgmVolume, this.ctx?.currentTime || 0, 0.1);
        if (this.sfxGain) this.sfxGain.gain.setTargetAtTime(this.settings.sfxVolume, this.ctx?.currentTime || 0, 0.1);
    }
  
    toggleMute() {
      this.isMuted = !this.isMuted;
      if (this.masterGain) {
        this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 1.0, this.ctx?.currentTime || 0, 0.1);
      }
      return this.isMuted;
    }

    // --- BGM ENGINE ---
    
    playBGM(type: 'NORMAL' | 'BOSS' | 'SHOP' | 'RHYTHM') {
        if (!this.initialized) this.init();
        if (this.currentBgmType === type && this.isPlayingBgm) return;
        
        this.stopBGM();
        this.currentBgmType = type;
        this.isPlayingBgm = true;
        this.currentNote = 0;
        
        if (this.ctx) {
            this.nextNoteTime = this.ctx.currentTime + 0.1;
            if (type === 'BOSS') this.tempo = 140;
            else if (type === 'SHOP') this.tempo = 90;
            else if (type === 'RHYTHM') this.tempo = 150; // Fast
            else this.tempo = 110;
            
            this.schedulerInterval = window.setInterval(() => this.scheduler(), 25);
        }
    }

    stopBGM() {
        this.isPlayingBgm = false;
        if (this.schedulerInterval) {
            clearInterval(this.schedulerInterval);
            this.schedulerInterval = null;
        }
        this.currentBgmType = null;
    }

    private scheduler() {
        if (!this.ctx) return;
        while (this.nextNoteTime < this.ctx.currentTime + 0.1) {
            this.scheduleNote(this.currentNote, this.nextNoteTime);
            this.advanceNote();
        }
    }

    private advanceNote() {
        const secondsPerBeat = 60.0 / this.tempo;
        // 16th notes
        this.nextNoteTime += 0.25 * secondsPerBeat;
        this.currentNote++;
        if (this.currentNote === 16) this.currentNote = 0;
    }

    private scheduleNote(beatNumber: number, time: number) {
        if (!this.ctx || !this.bgmGain || this.isMuted) return;

        // --- NORMAL THEME (Synthwave) ---
        if (this.currentBgmType === 'NORMAL') {
            // Bass: Every quarter note (0, 4, 8, 12)
            if (beatNumber % 4 === 0) {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                const freqs = [65.41, 65.41, 77.78, 87.31]; 
                osc.frequency.value = freqs[Math.floor((this.currentNote / 16) * 4) % 4] || 65.41; 
                
                const filter = this.ctx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.value = 400;

                gain.gain.setValueAtTime(0.3, time);
                gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);

                osc.connect(filter);
                filter.connect(gain);
                gain.connect(this.bgmGain);
                osc.start(time);
                osc.stop(time + 0.3);
            }

            // Lead Arpeggio
            if (beatNumber % 2 === 0) {
                 const osc = this.ctx.createOscillator();
                 const gain = this.ctx.createGain();
                 osc.type = 'square';
                 const notes = [261.63, 311.13, 349.23, 392.00, 466.16];
                 const note = notes[beatNumber % 5];
                 osc.frequency.value = note;
                 
                 gain.gain.setValueAtTime(0.05, time);
                 gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
                 
                 osc.connect(gain);
                 gain.connect(this.bgmGain);
                 osc.start(time);
                 osc.stop(time + 0.1);
            }
        } 
        // --- BOSS THEME ---
        else if (this.currentBgmType === 'BOSS') {
            // Heavy Kick
            if (beatNumber % 4 === 0) {
                 const osc = this.ctx.createOscillator();
                 const gain = this.ctx.createGain();
                 osc.type = 'triangle';
                 osc.frequency.setValueAtTime(100, time);
                 osc.frequency.exponentialRampToValueAtTime(30, time + 0.1);
                 
                 gain.gain.setValueAtTime(0.5, time);
                 gain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);
                 
                 osc.connect(gain);
                 gain.connect(this.bgmGain);
                 osc.start(time);
                 osc.stop(time + 0.2);
            }

            // Anxiety Lead
            if (beatNumber % 2 !== 0) {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                const note = Math.random() > 0.5 ? 554.37 : 587.33; 
                osc.frequency.value = note;
                
                gain.gain.setValueAtTime(0.08, time);
                gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
                
                const filter = this.ctx.createBiquadFilter();
                filter.type = 'highpass';
                filter.frequency.value = 1000;

                osc.connect(filter);
                filter.connect(gain);
                gain.connect(this.bgmGain);
                osc.start(time);
                osc.stop(time + 0.1);
            }
        }
        // --- SHOP THEME (Chill Bossa/Lounge) ---
        else if (this.currentBgmType === 'SHOP') {
            // Soft Electric Piano Chords (Sine/Triangle stack)
            if (beatNumber === 0 || beatNumber === 8) { // Every half bar
                const root = beatNumber === 0 ? 349.23 : 392.00; // F4 -> G4
                const chord = [root, root * 1.25, root * 1.5]; // Major triad approx
                
                chord.forEach(freq => {
                    const osc = this.ctx!.createOscillator();
                    const gain = this.ctx!.createGain();
                    osc.type = 'sine';
                    osc.frequency.value = freq;
                    
                    gain.gain.setValueAtTime(0.1, time);
                    gain.gain.exponentialRampToValueAtTime(0.001, time + 1.0);
                    
                    osc.connect(gain);
                    gain.connect(this.bgmGain!);
                    osc.start(time);
                    osc.stop(time + 1.0);
                });
            }
            
            // Light Hi-hat/Shaker
            if (beatNumber % 2 === 0) {
                this.playNoise(0.05, 0.05, true);
            }
            
            // Sparse Melody
            if (beatNumber === 4 || beatNumber === 12 || beatNumber === 14) {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                // Pentatonic F major ish
                const notes = [523.25, 587.33, 659.25, 698.46, 783.99]; 
                const note = notes[Math.floor(Math.random() * notes.length)];
                osc.frequency.value = note;
                
                gain.gain.setValueAtTime(0.05, time);
                gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
                
                osc.connect(gain);
                gain.connect(this.bgmGain);
                osc.start(time);
                osc.stop(time + 0.2);
            }
        }
        // --- RHYTHM THEME (Fast Breakbeat) ---
        else if (this.currentBgmType === 'RHYTHM') {
            // Kick: 0, 10 (syncopated)
            if (beatNumber === 0 || beatNumber === 10) {
                this.playTone('sine', 150, 40, 0.1, 0.6);
            }
            // Snare: 4, 12
            if (beatNumber === 4 || beatNumber === 12) {
                this.playNoise(0.1, 0.4, false);
            }
            // High Hats: Every odd
            if (beatNumber % 2 !== 0) {
                this.playNoise(0.03, 0.2, true);
            }
            // Bass Line
            if (beatNumber === 0 || beatNumber === 3 || beatNumber === 6) {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.value = 55; // Low A
                gain.gain.setValueAtTime(0.2, time);
                gain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);
                osc.connect(gain);
                gain.connect(this.bgmGain);
                osc.start(time);
                osc.stop(time + 0.15);
            }
        }
    }
  
    // --- OPTIMIZED SFX GENERATORS ---

    /**
     * Creates a sharp, punchy sound using an envelope.
     */
    private playTone(
        type: OscillatorType,
        freqStart: number,
        freqEnd: number,
        duration: number,
        vol: number
    ) {
        if (!this.ctx || !this.sfxGain || this.isMuted) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, this.ctx.currentTime);
        if (freqEnd !== freqStart) {
            osc.frequency.exponentialRampToValueAtTime(freqEnd, this.ctx.currentTime + duration);
        }

        // Sharp Attack, Exponential Decay
        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(vol, this.ctx.currentTime + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start();
        osc.stop(this.ctx.currentTime + duration + 0.1);
    }

    /**
     * Creates noise based SFX (Explosions, Breaks)
     */
    private playNoise(duration: number, vol: number, highPass: boolean = false) {
        if (!this.ctx || !this.sfxGain || this.isMuted) return;

        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        
        const gain = this.ctx.createGain();
        
        // Filter
        const filter = this.ctx.createBiquadFilter();
        if (highPass) {
             filter.type = 'highpass';
             filter.frequency.value = 1000;
        } else {
             filter.type = 'lowpass';
             filter.frequency.setValueAtTime(1000, this.ctx.currentTime);
             filter.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + duration);
        }

        gain.gain.setValueAtTime(vol, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        
        noise.start();
    }
  
    playUI(type: 'CLICK' | 'CONFIRM' | 'ERROR') {
      if (type === 'CLICK') {
          // Short high blip
          this.playTone('square', 800, 800, 0.05, 0.1);
      } else if (type === 'CONFIRM') {
          // Ascending major third
          this.playTone('square', 440, 440, 0.08, 0.1);
          setTimeout(() => this.playTone('square', 554, 554, 0.08, 0.1), 80);
      } else if (type === 'ERROR') {
          // Low buzzing saw
          this.playTone('sawtooth', 150, 100, 0.3, 0.2);
      }
    }
  
    playHit(isHeavy: boolean = false) {
      if (isHeavy) {
         // Deep thud
         this.playTone('square', 100, 50, 0.1, 0.3);
      } else {
         // Crisp hit (High ping)
         this.playTone('triangle', 2000, 1000, 0.05, 0.1); 
      }
    }

    playRhythmHit() {
        // Metallic punch
        this.playTone('square', 300, 100, 0.1, 0.3);
        // Echo
        setTimeout(() => this.playTone('sine', 600, 300, 0.15, 0.1), 50);
    }

    playCombo(count: number) {
        if (!this.ctx || this.isMuted) return;
        
        // Escalating pitch based on combo
        const baseFreq = 440; // A4
        // Pentatonic scale-ish math
        const semitones = count % 12; 
        const freq = baseFreq * Math.pow(2, (semitones * 2) / 12) * (1 + Math.floor(count / 12) * 0.5);
        const clampFreq = Math.min(2000, freq);

        // Sine wave for clean "coin" sound
        this.playTone('sine', clampFreq, clampFreq, 0.1, 0.15);
    }
  
    playBreak() {
      // Crisp shattering noise (High Pass)
      this.playNoise(0.1, 0.25, true);
    }
    
    playMegaBreak() {
        // Impact + Sweep
        this.playNoise(0.5, 0.6, false); // Heavy rumble
        this.playTone('square', 100, 800, 0.3, 0.3); // Upward sweep
        setTimeout(() => this.playTone('triangle', 880, 1760, 0.2, 0.2), 100); // Shimmer
    }
  
    playPaddle() {
      // Classic Pong-like beep
      this.playTone('square', 600, 600, 0.05, 0.15);
    }
  
    playPowerup() {
      // Fast arpeggio
      const now = this.ctx?.currentTime || 0;
      [440, 554, 659, 880].forEach((freq, i) => {
         setTimeout(() => this.playTone('triangle', freq, freq, 0.1, 0.1), i * 60);
      });
    }
    
    playAlert() {
       this.playTone('sawtooth', 800, 400, 0.3, 0.2);
       setTimeout(() => this.playTone('sawtooth', 800, 400, 0.3, 0.2), 300);
    }
    
    playThunder() {
        // Heavy, extended rumble for lightning
        this.playNoise(0.8, 0.8, false); // Long, loud, lowpass noise
        // Add a low rumbly saw tone
        this.playTone('sawtooth', 50, 20, 0.5, 0.4);
    }
    
    playBurn(intensity: number) {
        if (!this.ctx || this.isMuted) return;
        const safeInt = Math.min(10, Math.max(1, intensity));
        // Crackling fire sound
        this.playNoise(0.3 + safeInt * 0.05, 0.4, true); // Highpass noise
        // Low rumble
        this.playTone('sawtooth', 50 + safeInt * 5, 20, 0.5, 0.2 * safeInt);
    }

    playIceShatter(intensity: number) {
        if (!this.ctx || this.isMuted) return;
        // High pitched noise for shatter
        this.playNoise(0.1 + intensity * 0.05, 0.3, true);
        // Crystal ring
        this.playTone('sine', 2000, 1500, 0.1, 0.1);
        setTimeout(() => this.playTone('triangle', 3000, 4000, 0.1, 0.05), 50);
    }

    playPoisonBreak(intensity: number) {
        if (!this.ctx || !this.sfxGain || this.isMuted) return;
        
        // Bubbling/Squelching Sound
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        // Low freq modulation
        osc.frequency.setValueAtTime(50, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(20, this.ctx.currentTime + 0.3);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 5;
        filter.frequency.setValueAtTime(200, this.ctx.currentTime);
        filter.frequency.linearRampToValueAtTime(800, this.ctx.currentTime + 0.3); // Sweep up "Bloop"

        gain.gain.setValueAtTime(0.4 + intensity * 0.05, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        
        osc.start();
        osc.stop(this.ctx.currentTime + 0.4);
    }
    
    playBallLost() {
        if (!this.ctx || !this.sfxGain || this.isMuted) return;
        
        // Dull thud + crunch
        this.playNoise(0.15, 0.5, false); // Lowpass noise
        this.playTone('square', 60, 30, 0.2, 0.3); // Low square drop
    }
    
    // --- UPDATED ELEMENT SOUNDS ---
    
    playExplosion() {
        // Deep, heavy impact with lowpass sweep
        this.playNoise(0.4, 0.5, false); // Lowpass noise
        // Add a sub-bass kick
        this.playTone('sine', 100, 30, 0.3, 0.5);
    }

    playVolt() {
        // Zappy high frequency jitter
        this.playTone('sawtooth', 2000, 500, 0.15, 0.15);
        // Secondary crackle
        setTimeout(() => this.playNoise(0.05, 0.1, true), 50);
    }
}
  
export const soundManager = new SoundManager();
