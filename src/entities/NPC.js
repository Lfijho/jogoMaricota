import { TILE_SIZE } from '../config/constants.js';

// Building collision rectangles in pixels (without origin offset)
// Matches CityScene.placeBuildings() building positions
const BUILDINGS = [
    { x: 14 * TILE_SIZE, y: 10 * TILE_SIZE, w: 5 * TILE_SIZE, h: 4 * TILE_SIZE }, // roister
    { x: 42 * TILE_SIZE, y: 10 * TILE_SIZE, w: 4 * TILE_SIZE, h: 4 * TILE_SIZE }, // mesa_poa
    { x: 48 * TILE_SIZE, y: 18 * TILE_SIZE, w: 3 * TILE_SIZE, h: 3 * TILE_SIZE }, // puppi
    { x: 10 * TILE_SIZE, y: 18 * TILE_SIZE, w: 4 * TILE_SIZE, h: 3 * TILE_SIZE }, // garibaldi
    { x: 42 * TILE_SIZE, y: 28 * TILE_SIZE, w: 3 * TILE_SIZE, h: 3 * TILE_SIZE }, // troca_fig
    { x: 27 * TILE_SIZE, y: 19 * TILE_SIZE, w: 6 * TILE_SIZE, h: 5 * TILE_SIZE }, // ufrgs
    { x: 16 * TILE_SIZE, y: 28 * TILE_SIZE, w: 4 * TILE_SIZE, h: 4 * TILE_SIZE }, // asiana
    { x: 26 * TILE_SIZE, y: 35 * TILE_SIZE, w: 8 * TILE_SIZE, h: 3 * TILE_SIZE }, // rua_iluminada
];

const MAP_PIXEL_WIDTH = 60 * TILE_SIZE;
const MAP_PIXEL_HEIGHT = 40 * TILE_SIZE;

const NPC_SPEED_WANDER = 35;  // px/s
const NPC_SPEED_PATH = 40;    // px/s
const INTERACTION_DIST = TILE_SIZE * 2;

function rectContainsPoint(rx, ry, rw, rh, px, py) {
    return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh;
}

export class NPC {
    /**
     * @param {Phaser.Scene} scene
     * @param {number} x  pixel x
     * @param {number} y  pixel y
     * @param {object} config  from NPCS array
     */
    constructor(scene, x, y, config) {
        this.scene = scene;
        this.name = config.name;
        this.palette = config.palette;   // 0-3
        this.color = config.color || '#e8a87c';
        this.dialogLines = config.dialogLines || [];
        this.behavior = config.behavior || 'wander';
        this.pathPoints = config.pathPoints || [];

        // Pixel position (no physics body)
        this.x = x;
        this.y = y;

        // Velocity
        this.vx = 0;
        this.vy = 0;

        // AI state
        this.state = 'idle';  // idle | moving
        this.stateTimer = 0;
        this.moveTimer = 0;

        // Path follower state
        this.pathIndex = 0;
        this.pathWaitTimer = 0;
        this.atWaypoint = false;

        // Direction (for sprite facing)
        this.direction = 'down';

        // Create sprite
        const texKey = `npc_${this.palette}`;
        this.sprite = scene.add.sprite(x, y, texKey);
        this.sprite.setOrigin(0.5, 1);   // bottom-center anchor like player
        this.sprite.setDepth(6);

        // Bob tween for walking motion
        this._bobTween = null;

        // Pick first direction
        this._pickDirection();
    }

    // ─── Public API ───────────────────────────────────────────────────────────

    /** Called each frame by CityScene */
    update(dt) {
        const seconds = dt / 1000;

        if (this.behavior === 'wander') {
            this._updateWander(seconds);
        } else {
            this._updatePath(seconds);
        }

        // Move
        this.x += this.vx * seconds;
        this.y += this.vy * seconds;

        // Clamp to map bounds
        this.x = Phaser.Math.Clamp(this.x, TILE_SIZE, MAP_PIXEL_WIDTH - TILE_SIZE);
        this.y = Phaser.Math.Clamp(this.y, TILE_SIZE, MAP_PIXEL_HEIGHT - TILE_SIZE);

        // Building collision bounce
        this._bounceOffBuildings();

        // Apply position to sprite
        this.sprite.setPosition(this.x, this.y);
    }

    /** Show a dialog line when player interacts */
    interact(interactionBox) {
        const line = Phaser.Utils.Array.GetRandom(this.dialogLines);
        interactionBox.show([line], {
            speaker: this.name,
            speakerColor: this.color,
        });
    }

    /** True if player sprite is within interaction distance */
    isPlayerNearby(playerSprite) {
        const dist = Phaser.Math.Distance.Between(
            playerSprite.x, playerSprite.y,
            this.x, this.y
        );
        return dist < INTERACTION_DIST;
    }

    // ─── Wander AI ────────────────────────────────────────────────────────────

    _updateWander(dt) {
        this.stateTimer += dt;

        if (this.state === 'idle') {
            this.vx = 0;
            this.vy = 0;
            this._stopBob();

            // Idle for 1-2s then pick new direction
            if (this.stateTimer >= this._idleDuration()) {
                this.state = 'moving';
                this.stateTimer = 0;
                this._pickDirection();
            }
        } else if (this.state === 'moving') {
            this.vx = this._dirX * NPC_SPEED_WANDER;
            this.vy = this._dirY * NPC_SPEED_WANDER;
            this._startBob();

            // Move for 2-4s then idle
            if (this.stateTimer >= this._moveDuration()) {
                this.state = 'idle';
                this.stateTimer = 0;
            }
        }
    }

    _pickDirection() {
        const dirs = [
            { x: 1, y: 0 },
            { x: -1, y: 0 },
            { x: 0, y: 1 },
            { x: 0, y: -1 },
        ];
        const d = Phaser.Utils.Array.GetRandom(dirs);
        this._dirX = d.x;
        this._dirY = d.y;

        // Set facing direction
        if (d.x > 0) this.direction = 'right';
        else if (d.x < 0) this.direction = 'left';
        else if (d.y > 0) this.direction = 'down';
        else this.direction = 'up';
    }

    _idleDuration() {
        return 1 + Math.random() * 1;   // 1-2s
    }

    _moveDuration() {
        return 2 + Math.random() * 2;   // 2-4s
    }

    // ─── Path AI ─────────────────────────────────────────────────────────────

    _updatePath(dt) {
        if (this.pathPoints.length < 2) {
            this.vx = 0;
            this.vy = 0;
            return;
        }

        if (this.atWaypoint) {
            this.pathWaitTimer -= dt;
            this.vx = 0;
            this.vy = 0;
            this._stopBob();

            if (this.pathWaitTimer <= 0) {
                this.atWaypoint = false;
                this.pathIndex = (this.pathIndex + 1) % this.pathPoints.length;
            }
            return;
        }

        const target = this.pathPoints[this.pathIndex];
        const tx = target.x * TILE_SIZE;
        const ty = target.y * TILE_SIZE;
        const dx = tx - this.x;
        const dy = ty - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 3) {
            // Arrived at waypoint
            this.x = tx;
            this.y = ty;
            this.vx = 0;
            this.vy = 0;
            this.atWaypoint = true;
            this.pathWaitTimer = 0.5;
            this._stopBob();
            return;
        }

        // Move toward waypoint
        const speed = NPC_SPEED_PATH;
        this.vx = (dx / dist) * speed;
        this.vy = (dy / dist) * speed;
        this._startBob();

        // Facing
        if (Math.abs(dx) >= Math.abs(dy)) {
            this.direction = dx > 0 ? 'right' : 'left';
        } else {
            this.direction = dy > 0 ? 'down' : 'up';
        }
    }

    // ─── Building Collision ───────────────────────────────────────────────────

    _bounceOffBuildings() {
        const r = 8; // approximate NPC half-width for collision

        for (const b of BUILDINGS) {
            // Check if NPC center is inside building rect
            if (!rectContainsPoint(b.x - r, b.y - r, b.w + r * 2, b.h + r * 2, this.x, this.y)) {
                continue;
            }

            // Find minimum push-out direction
            const overlapLeft = (this.x + r) - b.x;
            const overlapRight = (b.x + b.w) - (this.x - r);
            const overlapTop = (this.y + r) - b.y;
            const overlapBottom = (b.y + b.h) - (this.y - r);

            const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

            if (minOverlap === overlapLeft) {
                this.x = b.x - r - 1;
                this.vx = -Math.abs(this.vx) * 0.5;
            } else if (minOverlap === overlapRight) {
                this.x = b.x + b.w + r + 1;
                this.vx = Math.abs(this.vx) * 0.5;
            } else if (minOverlap === overlapTop) {
                this.y = b.y - r - 1;
                this.vy = -Math.abs(this.vy) * 0.5;
            } else {
                this.y = b.y + b.h + r + 1;
                this.vy = Math.abs(this.vy) * 0.5;
            }
        }
    }

    // ─── Bob Animation ────────────────────────────────────────────────────────

    _startBob() {
        if (this._bobTween && this._bobTween.isActive()) return;
        this._bobTween = this.scene.tweens.add({
            targets: this.sprite,
            y: this.sprite.y - 2,
            duration: 200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });
    }

    _stopBob() {
        if (this._bobTween) {
            this._bobTween.stop();
            this._bobTween = null;
        }
    }

    destroy() {
        this._stopBob();
        if (this.sprite) {
            this.sprite.destroy();
            this.sprite = null;
        }
    }
}