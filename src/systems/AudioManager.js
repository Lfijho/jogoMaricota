export class AudioManager {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.musicGain = null;
        this.sfxGain = null;
        this.ambientGain = null;
        this.muted = false;
        this.musicPlaying = false;
        this.musicNodes = [];
        this.stepTimer = 0;
    }

    init() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.3;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.4;
        this.musicGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.5;
        this.sfxGain.connect(this.masterGain);

        this.ambientGain = this.ctx.createGain();
        this.ambientGain.gain.value = 0.15;
        this.ambientGain.connect(this.masterGain);
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    startMusic() {
        if (this.musicPlaying || !this.ctx) return;
        this.musicPlaying = true;
        this.playLoFiMusic();
    }

    playLoFiMusic() {
        const pentatonic = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
        const pattern = [0, 2, 3, 4, 2, 1, 0, 3, 4, 7, 6, 4, 3, 2, 0, 1];
        let noteIndex = 0;
        const bpm = 72;
        const noteDuration = 60 / bpm;

        const playNote = () => {
            if (!this.musicPlaying) return;
            const note = pentatonic[pattern[noteIndex % pattern.length]];
            this.playSoftTone(note, noteDuration * 0.8, 0.08);
            noteIndex++;

            if (noteIndex % 4 === 0 && Math.random() > 0.5) {
                const bassNote = pentatonic[pattern[noteIndex % pattern.length]] / 2;
                this.playSoftTone(bassNote, noteDuration * 1.5, 0.05);
            }

            this.musicTimer = setTimeout(playNote, noteDuration * 1000);
        };

        playNote();
    }

    /**
     * Start the special finale music: richer, slower, more harmonic.
     * 60 BPM, extended scale with chord tones, sub-bass, 24-note loop.
     */
    startFinaleMusic() {
        if (this.finalePlaying || !this.ctx) return;
        this.finalePlaying = true;
        this.stopMusic();
        this.playFinaleLoop();
    }

    playFinaleLoop() {
        // Extended pentatonic + occasional F4 and B4 for harmonic richness
        const notes = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99];
        const pattern = [
            0, 2, 4, 5, 7, 5, 4, 2,
            3, 5, 7, 9, 10, 9, 7, 5,
            2, 4, 6, 7, 9, 7, 6, 4,
        ];
        let noteIndex = 0;
        const bpm = 60;
        const noteDuration = 60 / bpm; // 1000ms per note

        const playNote = () => {
            if (!this.finalePlaying) return;

            const note = notes[pattern[noteIndex % pattern.length]];

            // 20% chance to add a harmonic 3rd/7th color note
            if (Math.random() > 0.8) {
                const chordNote = note * 1.5; // add perfect 5th-ish harmonic
                this.playSoftTone(chordNote, noteDuration * 0.5, 0.04);
            }

            // Main note
            this.playSoftTone(note, noteDuration * 0.85, 0.10);

            // Sub-bass one octave below, very quiet
            this.playSoftTone(note / 2, noteDuration * 0.9, 0.15);

            noteIndex++;
            this.musicTimer = setTimeout(playNote, noteDuration * 1000);
        };

        playNote();
    }

    playSoftTone(freq, duration, vol) {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(vol, this.ctx.currentTime + 0.02);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start();
        osc.stop(this.ctx.currentTime + duration + 0.1);
    }

    playStep() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        if (now - this.stepTimer < 0.25) return;
        this.stepTimer = now;

        const noise = this.ctx.createBufferSource();
        const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.05, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 500;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.05);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        noise.start();
    }

    playInteract() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const freq = 523.25;
        [0, 0.08, 0.16].forEach((delay, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq * (1 + i * 0.3);
            gain.gain.setValueAtTime(0, now + delay);
            gain.gain.linearRampToValueAtTime(0.08, now + delay + 0.02);
            gain.gain.linearRampToValueAtTime(0, now + delay + 0.3);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(now + delay);
            osc.stop(now + delay + 0.35);
        });
    }

    /**
     * Typing sound: very short white noise burst, highpass filtered, quiet.
     * Reuses a pre-generated noise buffer for efficiency.
     */
    playTyping() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        // Create noise buffer (10ms)
        const bufSize = Math.floor(this.ctx.sampleRate * 0.010);
        const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 2000;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.010);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        noise.start(now);
    }

    /**
     * Heart collect sound: triangular wave C6, E6, A6 (120ms each, rapid chirp).
     */
    playCollect() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        // C6 = 1046.5, E6 = 1318.5, A6 = 1760
        const tones = [1046.5, 1318.5, 1760.0];
        tones.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            const t0 = now + i * 0.12;
            gain.gain.setValueAtTime(0, t0);
            gain.gain.linearRampToValueAtTime(0.15, t0 + 0.015);
            gain.gain.linearRampToValueAtTime(0, t0 + 0.12);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(t0);
            osc.stop(t0 + 0.15);
        });
    }

    playDoor() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const noise = this.ctx.createBufferSource();
        const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.2, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 200;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.2);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        noise.start();
    }

    startAmbient() {
        if (!this.ctx || this.ambientPlaying) return;
        this.ambientPlaying = true;
        this.playWindAmbient();
        this.playCityHum();
    }

    playWindAmbient() {
        if (!this.ctx) return;
        const bufferSize = this.ctx.sampleRate * 2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.969 * b2 + white * 0.153852;
            data[i] = (b0 + b1 + b2) * 0.3;
        }
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 200;
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 0.15;
        lfoGain.gain.value = 100;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
        source.connect(filter);
        filter.connect(this.ambientGain);
        source.start();
    }

    playCityHum() {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 80;
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 0.3;
        lfoGain.gain.value = 10;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start();
        gain.gain.value = 0.02;
        osc.connect(gain);
        gain.connect(this.ambientGain);
        osc.start();
    }

    stopMusic() {
        this.musicPlaying = false;
        if (this.musicTimer) clearTimeout(this.musicTimer);
    }

    toggleMute() {
        this.muted = !this.muted;
        this.masterGain.gain.value = this.muted ? 0 : 0.3;
    }

    destroy() {
        this.stopMusic();
        if (this.ctx) {
            this.ctx.close();
            this.ctx = null;
        }
    }
}
