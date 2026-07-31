import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { EffectsManager } from '../systems/EffectsManager.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';

export class FinalScene extends Phaser.Scene {
    constructor() {
        super({ key: 'FinalScene' });
        this.phase = 0;
        this.lineIndex = 0;
        this.typewriterActive = false;
        this.currentText = null;
        this.currentFullText = '';
        this.typewriterTimer = null;
        this.charIndex = 0;
        this.allLinesShown = false;
        this.particles = null;
        this.fireworksEvent = null;
        this.petalEvent = null;
        this.inputEnabled = false;
    }

    create() {
        const audio = this.game.registry.get('audioManager');
        if (audio) {
            audio.stopMusic();
            audio.startFinaleMusic();
        }

        // Background: romantic gradient
        if (this.textures.exists('finale_bg')) {
            const bg = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'finale_bg')
                .setOrigin(0.5, 0.5)
                .setDepth(0);
        } else {
            this.cameras.main.setBackgroundColor('#0a0a1e');
        }

        // Vignette overlay
        this.effects = new EffectsManager(this);
        this.effects.addVignette(0.45);

        // Particle system for petals and bursts
        this.particles = new ParticleSystem(this, 200);

        // Love message lines
        this.lines = [
            { text: 'Meu amor!', delayAfter: 1200, color: '#e8d5c0', size: '12px', isClimax: false },
            { text: 'cada lugar desta jornada', delayAfter: 1000, color: '#e8d5c0', size: '12px', isClimax: false },
            { text: 'representa um momento nosso', delayAfter: 1000, color: '#e8d5c0', size: '12px', isClimax: false },
            { text: 'que guardo comigo dentro do meu coração.', delayAfter: 1500, color: '#e8a87c', size: '14px', isClimax: true },
            { text: 'Obrigado por me amar tão intensamente', delayAfter: 1000, color: '#e8d5c0', size: '12px', isClimax: false },
            { text: 'e ser minha parceira!', delayAfter: 1200, color: '#e8d5c0', size: '12px', isClimax: false },
            { text: 'Feliz Dia dos Namorados, eu te amo infinitamente!!!!', delayAfter: 1500, color: '#ffb3c1', size: '13px', isClimax: false },
            { text: '— 8!', delayAfter: 0, color: '#e8a87c', size: '14px', isClimax: false },
        ];

        this.lineIndex = 0;

        // Phase 0: fade in from black (handled by scene transition)
        // Phase 1: brief pause then start typewriter sequence
        this.time.delayedCall(800, () => this.startSequence());
    }

    startSequence() {
        this.showNextLine();
    }

    showNextLine() {
        if (this.lineIndex >= this.lines.length) {
            this.onAllLinesShown();
            return;
        }

        const line = this.lines[this.lineIndex];
        this.inputEnabled = false;

        // Destroy previous line text to prevent overlap
        if (this.currentText && this.currentText.scene) {
            this.currentText.destroy();
        }

        // Create text object for typewriter
        this.currentText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, '', {
            fontFamily: 'monospace',
            fontSize: line.size,
            color: line.color,
            align: 'center',
            wordWrap: { width: GAME_WIDTH - 40 },
        }).setOrigin(0.5).setAlpha(0).setDepth(10);

        // Fade in the text
        this.tweens.add({
            targets: this.currentText,
            alpha: 1,
            duration: 600,
            ease: 'Sine.easeOut',
            onComplete: () => {
                this.startTypewriter(line);
            },
        });
    }

    startTypewriter(line) {
        this.typewriterActive = true;
        this.currentFullText = line.text;
        this.charIndex = 0;
        this.currentLine = line;

        // Single skip handler for the entire typewriter
        this.skipHandler = (e) => {
            if (!this.typewriterActive) return;
            if (e.key === 'Enter' || e.key === ' ' || e.code === 'Space') {
                this.typewriterActive = false;
                if (this.currentText) this.currentText.setText(this.currentFullText);
                this.charIndex = this.currentFullText.length;
                this.input.keyboard.off('keydown', this.skipHandler);
                this.onLineComplete(this.currentLine);
            }
        };
        this.input.keyboard.on('keydown', this.skipHandler);

        const typeNextChar = () => {
            if (!this.typewriterActive) return;

            if (this.charIndex >= this.currentFullText.length) {
                this.typewriterActive = false;
                this.input.keyboard.off('keydown', this.skipHandler);
                this.onLineComplete(this.currentLine);
                return;
            }

            this.charIndex++;
            const revealed = this.currentFullText.substring(0, this.charIndex);
            if (this.currentText) this.currentText.setText(revealed);

            this.typewriterTimer = this.time.delayedCall(30, typeNextChar);
        };

        this.time.delayedCall(30, typeNextChar);
    }

    onLineComplete(line) {
        // Small particle burst after each line (soft warm colors)
        this.particles.emit({
            x: GAME_WIDTH / 2,
            y: GAME_HEIGHT / 2 + 20,
            textureKey: `particle_confetti_${Phaser.Math.Between(0, 4)}`,
            count: 6,
            speed: { min: 10, max: 30 },
            angle: { min: 200, max: 340 },
            lifespan: 600,
            gravityY: 30,
            scale: { start: 0.6, end: 0.1 },
            alpha: { start: 0.8, end: 0 },
            tint: 0xffffff,
            blendMode: Phaser.BlendModes.NORMAL,
            delay: 0,
        });

        // If climax line, start fireworks + screen flash
        if (line.isClimax) {
            this.triggerClimax();
        }

        this.lineIndex++;

        // Wait delayAfter then show next line
        this.time.delayedCall(line.delayAfter, () => {
            this.inputEnabled = true;
            this.showNextLine();
        });
    }

    triggerClimax() {
        // Camera flash
        this.cameras.main.flash(300, 255, 200, 200, false);

        // Start fireworks loop
        this.startFireworks();

        // Start rose petals drifting down
        this.startRosePetals();
    }

    startFireworks() {
        const fireworkColors = [0xff6b6b, 0xfeca57, 0xff9ff3, 0x48dbfb, 0xfeca57, 0xff6b6b];
        const that = this;

        const spawnFirework = () => {
            const x = Phaser.Math.Between(40, GAME_WIDTH - 40);
            const y = Phaser.Math.Between(20, GAME_HEIGHT * 0.45);
            const tint = Phaser.Math.RND.pick(fireworkColors);

            that.particles.emit({
                x: x,
                y: y,
                textureKey: `particle_confetti_${Phaser.Math.Between(0, 4)}`,
                count: Phaser.Math.Between(20, 30),
                speed: { min: 60, max: 120 },
                angle: { min: 0, max: 360 },
                lifespan: Phaser.Math.Between(800, 1200),
                gravityY: 60,
                scale: { start: 1, end: 0 },
                alpha: { start: 1, end: 0 },
                tint: tint,
                blendMode: Phaser.BlendModes.ADD,
                delay: 0,
            });
        };

        // Initial burst
        for (let i = 0; i < 3; i++) {
            this.time.delayedCall(i * 300, spawnFirework);
        }

        // Continuous fireworks every 1.5-2.5s
        this.fireworksEvent = this.time.addEvent({
            delay: 2000,
            loop: true,
            callback: spawnFirework,
            callbackScope: this,
        });
    }

    startRosePetals() {
        // Continuously emit rose petals drifting down
        this.petalEvent = this.time.addEvent({
            delay: 100,
            loop: true,
            callback: () => {
                this.particles.emit({
                    x: Phaser.Math.Between(20, GAME_WIDTH - 20),
                    y: -10,
                    textureKey: 'particle_confetti_0', // pinkish
                    count: 1,
                    speed: { min: 15, max: 25 },
                    angle: { min: 260, max: 280 },
                    lifespan: 5000,
                    gravityY: 5,
                    scale: { start: 0.5, end: 0.2 },
                    alpha: { start: 0.6, end: 0 },
                    tint: 0xffffff,
                    blendMode: Phaser.BlendModes.NORMAL,
                    delay: Phaser.Math.Between(0, 2000),
                });
            },
            callbackScope: this,
        });
    }

    onAllLinesShown() {
        this.allLinesShown = true;
        this.inputEnabled = true;

        // Show restart prompt with pulse
        const restartText = this.add.text(
            GAME_WIDTH / 2,
            GAME_HEIGHT - 28,
            'pressione ENTER para recomeçar',
            {
                fontFamily: 'monospace',
                fontSize: '8px',
                color: '#5c5c7a',
                align: 'center',
            }
        ).setOrigin(0.5).setAlpha(0).setDepth(15);

        this.tweens.add({
            targets: restartText,
            alpha: 1,
            duration: 800,
            ease: 'Sine.easeOut',
            onComplete: () => {
                this.tweens.add({
                    targets: restartText,
                    alpha: 0.3,
                    duration: 800,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.easeInOut',
                });
            },
        });

        // Register input for restart
        this.input.keyboard.on('keydown-ENTER', () => this.handleRestart());
        this.input.keyboard.on('keydown-SPACE', () => this.handleRestart());
        this.input.on('pointerdown', () => this.handleRestart());
    }

    handleRestart() {
        if (!this.inputEnabled) return;
        this.inputEnabled = false;

        // Big confetti burst
        for (let i = 0; i < 6; i++) {
            this.particles.emit({
                x: Phaser.Math.Between(40, GAME_WIDTH - 40),
                y: Phaser.Math.Between(GAME_HEIGHT * 0.3, GAME_HEIGHT * 0.7),
                textureKey: `particle_confetti_${i % 5}`,
                count: 15,
                speed: { min: 80, max: 180 },
                angle: { min: 0, max: 360 },
                lifespan: 1500,
                gravityY: 80,
                scale: { start: 0.8, end: 0 },
                alpha: { start: 1, end: 0 },
                tint: 0xffffff,
                blendMode: Phaser.BlendModes.ADD,
                delay: 0,
            });
        }

        // Stop fireworks and petals
        if (this.fireworksEvent) this.fireworksEvent.remove();
        if (this.petalEvent) this.petalEvent.remove();

        // Fade to black and restart
        this.cameras.main.fadeOut(1000, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.reset();
            this.scene.start('CityScene');
        });
    }

    reset() {
        // Clean up
        if (this.fireworksEvent) this.fireworksEvent.remove();
        if (this.petalEvent) this.petalEvent.remove();
        if (this.particles) {
            // Release all particles
            this.particles.destroy();
        }

        // Reset save
        const sm = this.game.registry.get('saveManager');
        if (sm) sm.reset();

        // Reset state
        this.phase = 0;
        this.lineIndex = 0;
        this.typewriterActive = false;
        this.currentText = null;
        this.currentFullText = '';
        this.charIndex = 0;
        this.allLinesShown = false;
        this.particles = null;
        this.fireworksEvent = null;
        this.petalEvent = null;
        this.inputEnabled = false;
    }

    update(time, delta) {
        // Update particle physics
        if (this.particles) {
            this.particles.update(time, delta);
        }
    }
}
