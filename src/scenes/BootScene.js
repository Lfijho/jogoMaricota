import { AssetGenerator } from '../utils/AssetGenerator.js';
import { PALETTE } from '../config/constants.js';

export class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor(PALETTE.uiBg);

        const text = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            'gerando...',
            { fontFamily: 'monospace', fontSize: '12px', color: '#e8a87c' }
        );
        text.setOrigin(0.5);

        this.time.delayedCall(100, () => {
            const generator = new AssetGenerator(this);
            generator.generateAll();
            this.scene.start('PreloadScene');
        });
    }
}
