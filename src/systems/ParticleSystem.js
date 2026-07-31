/**
 * Lightweight particle system using object pooling.
 * Particles are reused from a static group to avoid GC.
 */
export class ParticleSystem {
    /**
     * @param {Phaser.Scene} scene
     * @param {number} maxSize - max pooled particles (default 200)
     */
    constructor(scene, maxSize = 200) {
        this.scene = scene;
        this.maxSize = maxSize;

        this.group = scene.add.group({
            maxSize: maxSize,
            runChildUpdate: false,
        });

        this._active = new Set();
    }

    /**
     * Spawn a burst of particles.
     * config = {
     *   x, y,               // origin
     *   textureKey,         // texture to use (must exist in scene)
     *   count: 10,          // particles
     *   speed: {min:20, max:60},
     *   angle: {min:0, max:360}, // degrees
     *   lifespan: 800,      // ms
     *   gravityY: 40,       // px/s^2
     *   scale: {start:1, end:0.2},
     *   alpha: {start:1, end:0},
     *   tint: 0xffffff,
     *   blendMode: Phaser.BlendModes.NORMAL,
     *   delay: 0
     * }
     */
    emit(config) {
        const {
            x = 0,
            y = 0,
            textureKey = '__missing',
            count = 10,
            speed = { min: 20, max: 60 },
            angle = { min: 0, max: 360 },
            lifespan = 800,
            gravityY = 0,
            scale = { start: 1, end: 0.2 },
            alpha = { start: 1, end: 0 },
            tint = 0xffffff,
            blendMode = Phaser.BlendModes.NORMAL,
            delay = 0,
        } = config;

        for (let i = 0; i < count; i++) {
            const particle = this._acquire();
            if (!particle) break;

            const angleRad = Phaser.Math.DegToRad(
                Phaser.Math.Between(angle.min, angle.max)
            );
            const spd = Phaser.Math.Between(speed.min, speed.max);
            const vx = Math.cos(angleRad) * spd;
            const vy = Math.sin(angleRad) * spd;

            particle
                .setTexture(textureKey)
                .setPosition(x, y)
                .setAlpha(alpha.start)
                .setScale(scale.start)
                .setTint(tint)
                .setBlendMode(blendMode)
                .setVisible(true)
                .setActive(true)
                .setData('vx', vx);
            particle.data.values.vy = vy;
            particle.data.values.life = lifespan;
            particle.data.values.maxLife = lifespan;
            particle.data.values.gravityY = gravityY;
            particle.data.values.startScale = scale.start;
            particle.data.values.endScale = scale.end;
            particle.data.values.startAlpha = alpha.start;
            particle.data.values.endAlpha = alpha.end;
            particle.data.values.active = true;

            this._active.add(particle);

            // Animate via tween, auto-release on complete
            const tween = this.scene.tweens.add({
                targets: particle,
                alpha: alpha.end,
                scaleX: scale.end,
                scaleY: scale.end,
                duration: lifespan,
                delay: delay,
                ease: 'Cubic.easeOut',
                onComplete: () => {
                    this._release(particle);
                },
            });
        }
    }

    /**
     * Called from scene update. Advances particle physics.
     * @param {number} time
     * @param {number} delta - ms
     */
    update(time, delta) {
        const dt = delta / 1000; // convert to seconds
        for (const p of this._active) {
            if (!p.data.values.active) continue;
            p.x += p.data.values.vx * dt;
            p.y += p.data.values.vy * dt;
            p.data.values.vy += p.data.values.gravityY * dt;

            const life = p.data.values.life - delta;
            p.data.values.life = life;
            if (life <= 0) {
                p.data.values.active = false;
                p.setActive(false).setVisible(false);
                this._active.delete(p);
            }
        }
    }

    /** Get an inactive particle from the pool, creating if needed. */
    _acquire() {
        let obj = this.group.getFirstDead();
        if (!obj) {
            if (this.group.getLength() >= this.maxSize) return null;
            obj = this.scene.add.image(0, 0, '__missing');
            this.group.add(obj);
        }
        obj.setActive(true).setVisible(true);
        return obj;
    }

    /** Return a particle to the inactive pool. */
    _release(particle) {
        this._active.delete(particle);
        particle.setActive(false).setVisible(false);
        this.group.killAndHide(particle);
    }
}