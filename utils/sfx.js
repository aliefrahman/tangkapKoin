class SoundFX {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.isMuted = localStorage.getItem('tangkap_koin_muted') === 'true';
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.isMuted ? 0 : 1;
            this.masterGain.connect(this.ctx.destination);
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        localStorage.setItem('tangkap_koin_muted', this.isMuted.toString());

        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 1, this.ctx.currentTime);
        }

        window.dispatchEvent(new CustomEvent('sfx-mute-changed', { detail: this.isMuted }));

        // Bunyikan nada konfirmasi hanya saat suara diaktifkan kembali
        if (!this.isMuted) {
            this.click();
        }
        return this.isMuted;
    }

    playTone(freq, type, duration, delay = 0, endFreq = null) {
        if (this.isMuted) return;

        this.init();
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq) {
            osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
        }

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + duration);
    }

    click() {
        this.playTone(520, 'triangle', 0.08);
    }

    coin(multiplier = 1) {
        const pitchBoost = 1 + (multiplier - 1) * 0.08;
        this.playTone(987.77 * pitchBoost, 'sine', 0.08, 0);
        this.playTone(1318.51 * pitchBoost, 'sine', 0.16, 0.07);
    }

    powerup() {
        this.playTone(440, 'sine', 0.08, 0);
        this.playTone(554.37, 'sine', 0.08, 0.06);
        this.playTone(659.25, 'sine', 0.08, 0.12);
        this.playTone(880, 'sine', 0.18, 0.18);
    }

    shieldBreak() {
        this.playTone(420, 'sawtooth', 0.18, 0, 140);
    }

    explosion() {
        this.playTone(180, 'sawtooth', 0.35, 0, 45);
    }

    newRecord() {
        this.playTone(523.25, 'triangle', 0.1, 0);
        this.playTone(659.25, 'triangle', 0.1, 0.1);
        this.playTone(783.99, 'triangle', 0.1, 0.2);
        this.playTone(1046.50, 'triangle', 0.25, 0.3);
    }
}

export const sfx = new SoundFX();