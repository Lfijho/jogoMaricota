import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';

export class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        const audio = this.game.registry.get('audioManager');
        if (audio) {
            audio.init();
            audio.resume();
        }

        this.cameras.main.setBackgroundColor(PALETTE.uiBg);

        this.createStars();
        this.createDustMotes();

        const titleText = 'Dia dos namorados';

        // Glow echo behind title
        const titleGlow = this.add.text(
            GAME_WIDTH / 2,
            GAME_HEIGHT / 2 - 50,
            titleText,
            { fontFamily: 'monospace', fontSize: '20px', color: '#e8a87c' }
        );
        titleGlow.setOrigin(0.5);
        titleGlow.setAlpha(0.15);
        titleGlow.setScale(1.15);
        titleGlow.setDepth(4);
        this.tweens.add({
            targets: titleGlow,
            alpha: { from: 0.08, to: 0.28 },
            duration: 3000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });

        const title = this.add.text(
            GAME_WIDTH / 2,
            GAME_HEIGHT / 2 - 50,
            titleText,
            { fontFamily: 'monospace', fontSize: '20px', color: '#e8a87c' }
        );
        title.setOrigin(0.5);
        title.setAlpha(0);
        title.setDepth(5);
        // Subtle floating scale pulse
        this.tweens.add({
            targets: title,
            scaleX: 1.03,
            scaleY: 1.02,
            alpha: 1,
            duration: 1200,
            ease: 'Sine.easeOut',
        });
        this.tweens.add({
            targets: title,
            scaleX: { from: 1.03, to: 0.98 },
            scaleY: { from: 1.02, to: 0.99 },
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });

        const subtitle = this.add.text(
            GAME_WIDTH / 2,
            GAME_HEIGHT / 2 - 15,
            'uma pequena história',
            { fontFamily: 'monospace', fontSize: '10px', color: '#6e6e8a' }
        );
        subtitle.setOrigin(0.5);
        subtitle.setAlpha(0);

        const instruction = this.add.text(
            GAME_WIDTH / 2,
            GAME_HEIGHT - 60,
            'pressione ENTER ou toque',
            { fontFamily: 'monospace', fontSize: '10px', color: '#5c5c7a' }
        );
        instruction.setOrigin(0.5);
        instruction.setAlpha(0);

        this.tweens.add({
            targets: subtitle,
            alpha: 1,
            duration: 1000,
            delay: 600,
            ease: 'Sine.easeOut',
        });

        this.tweens.add({
            targets: instruction,
            alpha: 1,
            duration: 800,
            delay: 1400,
            ease: 'Sine.easeOut',
            onComplete: () => {
                this.tweens.add({
                    targets: instruction,
                    alpha: 0.4,
                    duration: 800,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.easeInOut',
                });
                // Boost title glow pulse when instruction appears
                this.tweens.add({
                    targets: titleGlow,
                    alpha: { from: titleGlow.alpha, to: 0.45 },
                    duration: 600,
                    ease: 'Sine.easeOut',
                    yoyo: true,
                    repeat: 1,
                });
            },
        });

        const enterKey = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.ENTER
        );
        const spaceKey = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.SPACE
        );

        const startGame = () => {
            const audioMgr = this.game.registry.get('audioManager');
            if (audioMgr) {
                audioMgr.startMusic();
                audioMgr.startAmbient();
            }
            this.cameras.main.fadeOut(800, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('CityScene');
            });
        };

        enterKey.once('down', startGame);
        spaceKey.once('down', startGame);

        this.input.on('pointerdown', startGame);
    }

    createStars() {
        for (let i = 0; i < 20; i++) {
            const x = Phaser.Math.Between(0, GAME_WIDTH);
            const y = Phaser.Math.Between(0, GAME_HEIGHT);
            const star = this.add.rectangle(x, y, 2, 2, 0x5c5c7a, 0.5);
            star.setAlpha(0.3);
            star.setDepth(1);

            // Alpha tween
            this.tweens.add({
                targets: star,
                alpha: { from: 0.2, to: 0.8 },
                duration: Phaser.Math.Between(1500, 3000),
                yoyo: true,
                repeat: -1,
                delay: Phaser.Math.Between(0, 2000),
                ease: 'Sine.easeInOut',
            });

            // Scale pulse — makes stars "twinkle" physically
            this.tweens.add({
                targets: star,
                scaleX: { from: 0.5, to: 1.5 },
                scaleY: { from: 0.5, to: 1.5 },
                duration: Phaser.Math.Between(800, 2000),
                yoyo: true,
                repeat: -1,
                delay: Phaser.Math.Between(0, 1500),
                ease: 'Sine.easeInOut',
            });
        }
    }

    createDustMotes() {
        if (!this.textures.exists('particle_dust')) {
            // Fallback: generate inline
            const c = document.createElement('canvas');
            c.width = 2; c.height = 2;
            const ctx = c.getContext('2d');
            ctx.fillStyle = 'rgba(255,255,255,0.6)';
            ctx.fillRect(0, 0, 2, 2);
            this.textures.addCanvas('particle_dust', c);
        }

        for (let i = 0; i < 6; i++) {
            const x = Phaser.Math.Between(20, GAME_WIDTH - 20);
            const y = Phaser.Math.Between(GAME_HEIGHT * 0.3, GAME_HEIGHT - 20);
            const mote = this.add.image(x, y, 'particle_dust')
                .setAlpha(0.4)
                .setDepth(1)
                .setScale(1.5);

            const delay = Phaser.Math.Between(0, 3000);
            this.tweens.add({
                targets: mote,
                y: y - 30,
                alpha: { from: 0.4, to: 0 },
                duration: 4000,
                delay: delay,
                repeat: -1,
                ease: 'Linear',
                onRepeat: (tw, target) => {
                    // Wrap around when mote fades out
                    if (target.alpha <= 0.05) {
                        target.x = Phaser.Math.Between(20, GAME_WIDTH - 20);
                        target.y = Phaser.Math.Between(GAME_HEIGHT * 0.6, GAME_HEIGHT - 10);
                        target.setAlpha(0.4);
                    }
                },
            });
        }
    }
}