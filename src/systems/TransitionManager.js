import { FADE_DURATION } from '../config/constants.js';
import { PALETTE } from '../config/constants.js';

export class TransitionManager {
    constructor(scene) {
        this.scene = scene;
        this.overlay = null;
    }

    fadeOut(callback, duration = FADE_DURATION) {
        this.overlay = this.scene.add.rectangle(
            this.scene.cameras.main.centerX,
            this.scene.cameras.main.centerY,
            this.scene.cameras.main.width,
            this.scene.cameras.main.height,
            PALETTE.uiBg,
            0
        );
        this.overlay.setScrollFactor(0);
        this.overlay.setDepth(999);

        this.scene.tweens.add({
            targets: this.overlay,
            alpha: 1,
            duration,
            ease: 'Sine.easeInOut',
            onComplete: () => {
                if (callback) callback();
            },
        });
    }

    fadeIn(duration = FADE_DURATION) {
        this.overlay = this.scene.add.rectangle(
            this.scene.cameras.main.centerX,
            this.scene.cameras.main.centerY,
            this.scene.cameras.main.width,
            this.scene.cameras.main.height,
            PALETTE.uiBg,
            1
        );
        this.overlay.setScrollFactor(0);
        this.overlay.setDepth(999);

        this.scene.tweens.add({
            targets: this.overlay,
            alpha: 0,
            duration,
            ease: 'Sine.easeInOut',
            onComplete: () => {
                if (this.overlay) {
                    this.overlay.destroy();
                    this.overlay = null;
                }
            },
        });
    }

    fadeOutAndDestroy(duration = FADE_DURATION) {
        return new Promise((resolve) => {
            this.fadeOut(() => {
                this.scene.scene.stop();
                resolve();
            }, duration);
        });
    }

    destroy() {
        if (this.overlay) {
            this.overlay.destroy();
            this.overlay = null;
        }
    }
}
