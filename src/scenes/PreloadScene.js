import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';

export class PreloadScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PreloadScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor(PALETTE.uiBg);

        const title = this.add.text(
            GAME_WIDTH / 2,
            GAME_HEIGHT / 2 - 30,
            'Dia dos namorados',
            { fontFamily: 'monospace', fontSize: '18px', color: '#e8a87c' }
        );
        title.setOrigin(0.5);
        title.setAlpha(0);

        const subtitle = this.add.text(
            GAME_WIDTH / 2,
            GAME_HEIGHT / 2 + 10,
            'carregando...',
            { fontFamily: 'monospace', fontSize: '10px', color: '#6e6e8a' }
        );
        subtitle.setOrigin(0.5);
        subtitle.setAlpha(0);

        this.tweens.add({
            targets: title,
            alpha: 1,
            duration: 600,
            ease: 'Sine.easeOut',
        });

        this.tweens.add({
            targets: subtitle,
            alpha: 1,
            duration: 600,
            delay: 200,
            ease: 'Sine.easeOut',
        });

        this.time.delayedCall(1200, () => {
            this.scene.start('MenuScene');
        });
    }
}
