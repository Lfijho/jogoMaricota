import { PLAYER_SPEED, TILE_SIZE } from '../config/constants.js';

export class Player {
    constructor(scene, x, y) {
        this.scene = scene;
        this.sprite = scene.physics.add.sprite(x, y, 'player', 'player_down_0');
        this.sprite.setSize(10, 12);
        this.sprite.setOffset(1, 2);
        this.sprite.setDepth(10);
        this.sprite.setCollideWorldBounds(true);

        this.direction = 'down';
        this.moving = false;
        this.speed = PLAYER_SPEED;

        this.createAnimations();
    }

    createAnimations() {
        const dirs = ['down', 'left', 'right', 'up'];
        dirs.forEach(dir => {
            const key = `player_walk_${dir}`;
            if (!this.scene.anims.exists(key)) {
                const frames = [0, 1, 2, 3].map(f => ({
                    key: 'player',
                    frame: `player_${dir}_${f}`
                }));
                this.scene.anims.create({
                    key,
                    frames,
                    frameRate: 8,
                    repeat: -1,
                });
            }
        });
    }

    move(dx, dy) {
        if (dx === 0 && dy === 0) {
            if (this.moving) this.setIdle();
            this.sprite.setVelocity(0, 0);
            return;
        }

        this.moving = true;

        if (Math.abs(dy) >= Math.abs(dx)) {
            this.direction = dy < 0 ? 'up' : 'down';
        } else {
            this.direction = dx < 0 ? 'left' : 'right';
        }

        this.sprite.setVelocity(dx * this.speed, dy * this.speed);

        const animKey = `player_walk_${this.direction}`;
        if (this.sprite.anims.currentAnim?.key !== animKey) {
            this.sprite.play(animKey);
        }

        const audio = this.scene.game.registry.get('audioManager');
        if (audio) audio.playStep();
    }

    setIdle() {
        this.moving = false;
        this.sprite.setVelocity(0, 0);
        if (this.sprite.anims) this.sprite.anims.stop();
        const frameName = `player_${this.direction}_0`;
        const texture = this.scene.textures.get('player');
        if (texture && texture.has(frameName)) {
            this.sprite.setFrame(frameName);
        }
    }

    getPosition() {
        return { x: this.sprite.x, y: this.sprite.y };
    }

    setPosition(x, y) {
        this.sprite.setPosition(x, y);
    }

    getTilePosition() {
        return {
            tx: Math.floor(this.sprite.x / TILE_SIZE),
            ty: Math.floor(this.sprite.y / TILE_SIZE),
        };
    }

    destroy() {
        if (this.sprite) {
            this.sprite.destroy();
            this.sprite = null;
        }
    }
}
