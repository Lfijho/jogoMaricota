import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';

export class EffectsManager {
    constructor(scene) {
        this.scene = scene;
        this.effects = [];
    }

    addVignette(alpha = 0.35) {
        if (!this.scene.textures.exists('vignette_overlay')) return;
        const vignette = this.scene.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'vignette_overlay')
            .setOrigin(0.5, 0.5)
            .setAlpha(alpha)
            .setDepth(95)
            .setScrollFactor(0)
            .setBlendMode(Phaser.BlendModes.NORMAL);
        this.effects.push(vignette);
        return vignette;
    }

    addLampGlow(x, y, color = 0xffaa00) {
        if (!this.scene.textures.exists('glow_soft')) return;
        const glow = this.scene.add.image(x, y, 'glow_soft')
            .setTint(color)
            .setAlpha(0.4)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setDepth(4)
            .setScale(1.5);
        this.scene.tweens.add({
            targets: glow,
            alpha: { from: 0.25, to: 0.55 },
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });
        this.effects.push(glow);
        return glow;
    }

    addWaterShimmer(worldX, worldY, worldWidth, worldHeight) {
        if (!this.scene.textures.exists('water_shimmer')) return;
        const shimmer = this.scene.add.tileSprite(
            worldX, worldY, worldWidth, worldHeight, 'water_shimmer'
        )
            .setAlpha(0.18)
            .setDepth(3)
            .setBlendMode(Phaser.BlendModes.ADD);
        this.scene.tweens.add({
            targets: shimmer,
            alpha: { from: 0.08, to: 0.28 },
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });
        this.effects.push(shimmer);
        return shimmer;
    }

    addWarmTint(alpha = 0.03) {
        const tint = this.scene.add.rectangle(
            GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0xe8833c, alpha
        )
            .setDepth(90)
            .setScrollFactor(0)
            .setBlendMode(Phaser.BlendModes.NORMAL);
        this.effects.push(tint);
        return tint;
    }

    destroy() {
        this.effects.forEach(e => {
            if (e && e.destroy) e.destroy();
        });
        this.effects = [];
    }
}