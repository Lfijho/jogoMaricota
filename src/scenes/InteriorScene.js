import { GAME_WIDTH, GAME_HEIGHT, TILE_SIZE, CAMERA_LERP } from '../config/constants.js';
import { LOCATIONS } from '../config/locations.js';
import { Player } from '../entities/Player.js';
import { InputManager } from '../systems/InputManager.js';
import { InteractionBox } from '../ui/InteractionBox.js';
import { EffectsManager } from '../systems/EffectsManager.js';

const IW = Math.floor(GAME_WIDTH / TILE_SIZE);
const IH = Math.floor(GAME_HEIGHT / TILE_SIZE);

export class InteriorScene extends Phaser.Scene {
    constructor() {
        super({ key: 'InteriorScene' });
    }

    init(data) {
        this.locationId = data.locationId;
        this.returnX = data.playerX;
        this.returnY = data.playerY;
    }

    create() {
        this.interactionBox = new InteractionBox(this);
        this.audioManager = this.game.registry.get('audioManager');

        const loc = LOCATIONS[this.locationId];
        const mapW = IW * TILE_SIZE;
        const mapH = IH * TILE_SIZE;
        this.physics.world.setBounds(0, 0, mapW, mapH);

        this.createFloor(loc, mapW, mapH);
        this.createWalls(mapW, mapH);
        this.addDetails(loc, mapW, mapH);
        this.createPlayer(mapW, mapH);
        this.setupCamera(mapW, mapH);
        this.effects = new EffectsManager(this);
        this.effects.addVignette(0.3);
        if (loc.interiorType === 'restaurant') {
            this.effects.addWarmTint(0.03);
        }
        this.setupInput(mapW, mapH);

        this.cameras.main.fadeIn(600);

        // Show interior memory dialog after fade-in completes
        this.cameras.main.once('camerafadeincomplete', () => {
            if (loc.interiorDialog && loc.interiorDialog.length > 0) {
                this.interactionBox.show(loc.interiorDialog, {
                    speaker: loc.speaker,
                    speakerColor: loc.speakerColor,
                });
            }
        });
    }

    createFloor(loc, mw, mh) {
        let key = 'tile_wood_floor';
        if (loc.interiorType === 'university' || loc.interiorType === 'card_shop') key = 'tile_tile_floor';
        else if (loc.interiorType === 'street_corner') key = 'tile_grass';
        else if (loc.interiorType === 'pier') key = 'tile_road';
        this.add.tileSprite(mw / 2, mh / 2, mw, mh, key).setDepth(0);
    }

    createWalls(mw, mh) {
        this.walls = this.physics.add.staticGroup();
        for (let col = 0; col < IW; col++) {
            const isDoor = col >= Math.floor(IW / 2) - 1 && col <= Math.floor(IW / 2) + 1;
            if (!isDoor) {
                const w = this.add.rectangle(col * TILE_SIZE + TILE_SIZE / 2, TILE_SIZE / 2, TILE_SIZE, TILE_SIZE);
                this.physics.add.existing(w, true);
                this.walls.add(w);
            }
            const b = this.add.rectangle(col * TILE_SIZE + TILE_SIZE / 2, mh - TILE_SIZE / 2, TILE_SIZE, TILE_SIZE);
            this.physics.add.existing(b, true);
            this.walls.add(b);
        }
        for (let row = 0; row < IH; row++) {
            for (const cx of [TILE_SIZE / 2, mw - TILE_SIZE / 2]) {
                const w = this.add.rectangle(cx, row * TILE_SIZE + TILE_SIZE / 2, TILE_SIZE, TILE_SIZE);
                this.physics.add.existing(w, true);
                this.walls.add(w);
            }
        }
    }

    addDetails(loc, mw, mh) {
        const t = loc.interiorType;
        if (t === 'restaurant' && loc.id === 'roister') {
            for (let c = 2; c < IW - 2; c++)
                this.add.image(c * TILE_SIZE, 2 * TILE_SIZE, 'tile_counter').setOrigin(0, 0).setDepth(2);
            [4, 9, 14, 19, 24].forEach(x => this.tableAt(x, 5));
            [4, 10, 16, 22].forEach(x => this.tableAt(x, 9));
            [7, 13, 19].forEach(x => this.tableAt(x, 13));
        } else if (t === 'restaurant' && loc.id === 'puppi') {
            for (let c = 2; c < IW - 2; c++)
                this.add.image(c * TILE_SIZE, 2 * TILE_SIZE, 'tile_counter').setOrigin(0, 0).setDepth(2);
            [4, 9, 14, 19, 24].forEach(x => this.tableAt(x, 5));
            [4, 10, 16, 22].forEach(x => this.tableAt(x, 9));
            [7, 13, 19].forEach(x => this.tableAt(x, 13));
            if (this.textures.exists('checkered_italian')) {
                for (let c = 0; c < IW; c += 2) {
                    const tile = this.add.image(c * TILE_SIZE, 0, 'checkered_italian');
                    tile.setOrigin(0, 0).setDepth(1).setAlpha(0.3);
                }
            }
            if (this.textures.exists('wine_bottle')) {
                this.add.image(6*TILE_SIZE, 3*TILE_SIZE, 'wine_bottle').setDepth(6);
                this.add.image(12*TILE_SIZE, 3*TILE_SIZE, 'wine_bottle').setDepth(6);
                this.add.image(18*TILE_SIZE, 3*TILE_SIZE, 'wine_bottle').setDepth(6);
                this.add.image(24*TILE_SIZE, 3*TILE_SIZE, 'wine_bottle').setDepth(6);
            }
        } else if (t === 'restaurant' && loc.id === 'mesa_poa') {
            const dimOverlay = this.add.rectangle(mw/2, mh/2, mw, mh, 0x000000, 0.4);
            dimOverlay.setDepth(4);
            for (let c = 2; c < IW - 2; c++)
                this.add.image(c * TILE_SIZE, 2 * TILE_SIZE, 'tile_counter').setOrigin(0, 0).setDepth(2);
            [4, 9, 14, 19, 24].forEach(x => this.tableAt(x, 5));
            [4, 10, 16, 22].forEach(x => this.tableAt(x, 9));
            [7, 13, 19].forEach(x => this.tableAt(x, 13));
            if (this.textures.exists('candle')) {
                [4,9,14,19,24].forEach(x => this.add.image(x*TILE_SIZE, 4*TILE_SIZE, 'candle').setDepth(6));
                [4,10,16,22].forEach(x => this.add.image(x*TILE_SIZE, 8*TILE_SIZE, 'candle').setDepth(6));
                [7,13,19].forEach(x => this.add.image(x*TILE_SIZE, 12*TILE_SIZE, 'candle').setDepth(6));
            }
            if (this.textures.exists('waitress')) {
                this.add.image(20 * TILE_SIZE, 4 * TILE_SIZE, 'waitress').setDepth(7);
                const balloon = this.add.graphics();
                balloon.fillStyle(0xffffff, 0.9);
                balloon.fillRoundedRect(20*TILE_SIZE, TILE_SIZE-8, TILE_SIZE*8, TILE_SIZE*3, 4);
                balloon.setDepth(8);
                const text = this.add.text(24*TILE_SIZE, TILE_SIZE*2+2, 'Seu cosmopolitan,\nmoça!', {
                    fontFamily: 'monospace', fontSize: '8px', color: '#1a1a2e', align: 'center',
                }).setOrigin(0.5, 0.5).setDepth(9);
            }
        } else if (t === 'restaurant' && loc.id === 'asiana') {
            for (let c = 2; c < IW - 2; c++)
                this.add.image(c * TILE_SIZE, 2 * TILE_SIZE, 'tile_counter').setOrigin(0, 0).setDepth(2);
            for (let c = 4; c < IW - 4; c += 4) {
                if (this.textures.exists('pot')) {
                    this.add.image(c * TILE_SIZE, 2 * TILE_SIZE - 10, 'pot').setDepth(6);
                }
                if (this.textures.exists('fire')) {
                    const f = this.add.image(c * TILE_SIZE + 2, 2 * TILE_SIZE - 16, 'fire');
                    f.setDepth(7);
                    this.tweens.add({
                        targets: f, alpha: 0.6, scaleX: 0.9, scaleY: 1.1,
                        duration: 200 + Math.random() * 200, yoyo: true, repeat: -1,
                    });
                }
            }
            [4, 9, 14, 19, 24].forEach(x => this.tableAt(x, 5));
            [4, 10, 16, 22].forEach(x => this.tableAt(x, 9));
            [7, 13, 19].forEach(x => this.tableAt(x, 13));
            if (this.textures.exists('flag_banner')) {
                this.add.image(2*TILE_SIZE, TILE_SIZE, 'flag_banner').setDepth(6);
                this.add.image(6*TILE_SIZE, TILE_SIZE, 'flag_banner').setDepth(6);
                this.add.image(mw-2*TILE_SIZE, TILE_SIZE, 'flag_banner').setDepth(6);
                this.add.image(mw-6*TILE_SIZE, TILE_SIZE, 'flag_banner').setDepth(6);
            }
            if (this.textures.exists('lantern_asian')) {
                this.add.image(4*TILE_SIZE, TILE_SIZE*4, 'lantern_asian').setDepth(6);
                this.add.image(14*TILE_SIZE, TILE_SIZE*4, 'lantern_asian').setDepth(6);
                this.add.image(24*TILE_SIZE, TILE_SIZE*4, 'lantern_asian').setDepth(6);
            }
            if (this.textures.exists('statue')) {
                this.add.image(8*TILE_SIZE, TILE_SIZE*14, 'statue').setDepth(6);
                this.add.image(22*TILE_SIZE, TILE_SIZE*14, 'statue').setDepth(6);
            }
        } else if (t === 'university') {
            [6, 12, 18, 24].forEach(x => this.tableAt(x, 3));
            [6, 12, 18, 24].forEach(x => this.tableAt(x, 8));
            [9, 15, 21].forEach(x => this.tableAt(x, 13));
            if (loc.interiorMessage) {
                this.add.text(mw / 2, TILE_SIZE * 5 + 2, loc.interiorMessage, {
                    fontFamily: 'monospace', fontSize: '10px', color: '#e8a87c',
                    align: 'center', wordWrap: { width: TILE_SIZE * 25 },
                }).setOrigin(0.5).setDepth(10);
            }
        } else if (t === 'card_shop') {
            [8, 14, 20].forEach(x => this.tableAt(x, 6));
            [11, 17].forEach(x => this.tableAt(x, 11));
            const people = ['person1', 'person2', 'person3', 'person4'];
            this.personAt(people[0], 7, 7); this.personAt(people[1], 9, 7);
            this.personAt(people[2], 13, 7); this.personAt(people[3], 15, 7);
            this.personAt(people[0], 10, 12); this.personAt(people[1], 12, 12);
            this.personAt(people[2], 16, 12); this.personAt(people[3], 18, 12);
        } else if (t === 'street_corner') {
            for (let r = 0; r < IH; r++) {
                this.add.image(TILE_SIZE, r * TILE_SIZE, 'tile_road').setOrigin(0, 0).setDepth(0);
                this.add.image(2 * TILE_SIZE, r * TILE_SIZE, 'tile_road').setOrigin(0, 0).setDepth(0);
                this.add.image(mw - 3 * TILE_SIZE, r * TILE_SIZE, 'tile_road').setOrigin(0, 0).setDepth(0);
                this.add.image(mw - 2 * TILE_SIZE, r * TILE_SIZE, 'tile_road').setOrigin(0, 0).setDepth(0);
            }
            if (this.textures.exists('lamp_post')) {
                this.add.image(4 * TILE_SIZE, 4 * TILE_SIZE, 'lamp_post').setDepth(5);
                this.add.image(6 * TILE_SIZE, 14 * TILE_SIZE, 'lamp_post').setDepth(5);
            }
            if (this.textures.exists('bench')) {
                this.add.image(8 * TILE_SIZE, 10 * TILE_SIZE, 'bench').setDepth(5);
                this.add.image(20 * TILE_SIZE, 10 * TILE_SIZE, 'bench').setDepth(5);
            }
            if (this.textures.exists('tree_small')) {
                this.add.image(4 * TILE_SIZE, 10 * TILE_SIZE, 'tree_small').setDepth(5);
                this.add.image(12 * TILE_SIZE, 6 * TILE_SIZE, 'tree_small').setDepth(5);
                this.add.image(24 * TILE_SIZE, 6 * TILE_SIZE, 'tree_small').setDepth(5);
                this.add.image(16 * TILE_SIZE, 14 * TILE_SIZE, 'tree_small').setDepth(5);
            }
            if (this.textures.exists('sign')) {
                this.add.image(12 * TILE_SIZE, 10 * TILE_SIZE, 'sign').setDepth(5);
            }

            this.add.image(4 * TILE_SIZE, TILE_SIZE + 4, 'tile_road').setOrigin(0, 0).setDepth(1);
            this.add.image(5 * TILE_SIZE, TILE_SIZE + 4, 'tile_road').setOrigin(0, 0).setDepth(1);
            for (let c = 0; c < IW; c++) {
                this.add.image(c * TILE_SIZE, TILE_SIZE * 2 + 4, 'tile_wall').setOrigin(0, 0).setDepth(1).setScale(1, 0.5);
            }
            this.add.image(25 * TILE_SIZE, TILE_SIZE + 4, 'tile_road').setOrigin(0, 0).setDepth(1);
            this.add.image(26 * TILE_SIZE, TILE_SIZE + 4, 'tile_road').setOrigin(0, 0).setDepth(1);

            for (let c = 0; c < IW; c++) {
                const dot = this.add.image(c * TILE_SIZE, TILE_SIZE * 2 + 2, 'tile_road');
                dot.setOrigin(0, 0).setDepth(1).setScale(0.3, 0.3);
                dot.setAlpha(0.5);
            }

            this.train = this.add.rectangle(-32, TILE_SIZE + 4, 48, 14, 0x4a6a8a, 1);
            this.train.setDepth(7);
            this.trainBody = this.add.rectangle(-30, TILE_SIZE, 44, 8, 0x5a7a9a, 1);
            this.trainBody.setDepth(7);
            this.tweens.add({
                targets: [this.train, this.trainBody],
                x: mw + 32,
                duration: 6000,
                repeat: -1,
                ease: 'Linear',
            });
        } else if (t === 'pier') {
            const waterTex = this.textures.exists('tile_water') ? 'tile_water' : 'tile_road';
            this.waterLeft = this.add.tileSprite(mw * 0.15 / 2, mh / 2, mw * 0.15, mh, waterTex).setDepth(0);
            this.waterRight = this.add.tileSprite(mw * 0.85 + mw * 0.15 / 2, mh / 2, mw * 0.15, mh, waterTex).setDepth(0);
            // Water shimmer overlays (added directly since effects not yet available)
            if (this.textures.exists('water_shimmer')) {
                const shimmerLeft = this.add.tileSprite(mw * 0.15 / 2, mh / 2, mw * 0.15, mh, 'water_shimmer').setAlpha(0.15).setDepth(3).setBlendMode(Phaser.BlendModes.ADD);
                const shimmerRight = this.add.tileSprite(mw * 0.85 + mw * 0.15 / 2, mh / 2, mw * 0.15, mh, 'water_shimmer').setAlpha(0.15).setDepth(3).setBlendMode(Phaser.BlendModes.ADD);
                this.tweens.add({ targets: [shimmerLeft, shimmerRight], alpha: { from: 0.08, to: 0.25 }, duration: 2000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
                this.waterShimmerLeft = shimmerLeft;
                this.waterShimmerRight = shimmerRight;
            }

            for (let r = 0; r < IH; r++) {
                for (let c = Math.floor(IW * 0.15); c < Math.floor(IW * 0.85); c++) {
                    this.add.image(c * TILE_SIZE, r * TILE_SIZE, 'tile_wood_floor').setOrigin(0, 0).setDepth(1);
                }
            }
            for (let c = Math.floor(IW * 0.15); c < Math.floor(IW * 0.85); c++) {
                this.add.image(c * TILE_SIZE, TILE_SIZE * 4, 'tile_wall').setOrigin(0, 0).setDepth(2);
                this.add.image(c * TILE_SIZE, mh - TILE_SIZE * 4, 'tile_wall').setOrigin(0, 0).setDepth(2);
            }

            if (this.textures.exists('bench')) {
                const b1 = this.add.image(8*TILE_SIZE, TILE_SIZE*15, 'bench').setDepth(5);
                const b2 = this.add.image(16*TILE_SIZE, TILE_SIZE*15, 'bench').setDepth(5);
                const b3 = this.add.image(22*TILE_SIZE, TILE_SIZE*15, 'bench').setDepth(5);
                if (this.textures.exists('person1')) {
                    this.add.image(7*TILE_SIZE, TILE_SIZE*14-2, 'person1').setDepth(6);
                    this.add.image(9*TILE_SIZE, TILE_SIZE*14-2, 'person2').setDepth(6);
                    this.add.image(15*TILE_SIZE, TILE_SIZE*14-2, 'person3').setDepth(6);
                    this.add.image(17*TILE_SIZE, TILE_SIZE*14-2, 'person4').setDepth(6);
                }
            }

            const pierStart = Math.floor(IW * 0.15);
            const pierEnd = Math.floor(IW * 0.85);
            if (this.textures.exists('fishing_rod')) {
                this.add.image((pierStart+1)*TILE_SIZE, TILE_SIZE*8, 'fishing_rod').setDepth(5).setAngle(-20);
                this.add.image((pierEnd-1)*TILE_SIZE, TILE_SIZE*10, 'fishing_rod').setDepth(5).setAngle(20);
            }
            if (this.textures.exists('person3')) {
                this.add.image((pierStart+1)*TILE_SIZE+10, TILE_SIZE*8-4, 'person3').setDepth(6);
                this.add.image((pierEnd-1)*TILE_SIZE-10, TILE_SIZE*10-4, 'person2').setDepth(6);
            }

            const lbl = this.add.text(mw / 2, mh / 2 - TILE_SIZE, 'Pontal', {
                fontFamily: 'monospace', fontSize: '14px', color: '#e8a87c',
            });
            lbl.setOrigin(0.5).setDepth(5);
            if (this.textures.exists('lamp_post')) {
                this.add.image(9 * TILE_SIZE, TILE_SIZE * 5, 'lamp_post').setDepth(5);
                this.add.image(21 * TILE_SIZE, TILE_SIZE * 5, 'lamp_post').setDepth(5);
            }
        }
    }

    tableAt(tx, ty) {
        this.add.image(tx * TILE_SIZE, ty * TILE_SIZE, 'tile_table').setOrigin(0, 0).setDepth(3);
        this.add.image(tx * TILE_SIZE, (ty - 1) * TILE_SIZE, 'tile_chair').setOrigin(0, 0).setDepth(3);
        this.add.image(tx * TILE_SIZE, (ty + 1) * TILE_SIZE, 'tile_chair').setOrigin(0, 0).setDepth(3);
    }

    personAt(key, tx, ty) {
        if (!this.textures.exists(key)) return;
        const p = this.add.image(tx * TILE_SIZE, ty * TILE_SIZE, key).setDepth(5);
        this.tweens.add({
            targets: p, x: p.x + Phaser.Math.Between(-4, 4),
            y: p.y + Phaser.Math.Between(-2, 2),
            duration: 1500 + Math.random() * 1500, yoyo: true, repeat: -1,
        });
    }

    createPlayer(mw, mh) {
        this.player = new Player(this, mw / 2, mh - TILE_SIZE * 3);
        this.physics.add.collider(this.player.sprite, this.walls);
        this.player.sprite.setCollideWorldBounds(true);
    }

    setupCamera(mw, mh) {
        this.cameras.main.setBounds(0, 0, mw, mh);
        this.cameras.main.startFollow(this.player.sprite, true, CAMERA_LERP, CAMERA_LERP);
    }

    setupInput(mw, mh) {
        this.inputManager = new InputManager(this);
        this.doorX = mw / 2;
        this.doorY = TILE_SIZE;
    }

    update() {
        if (!this.player) return;
        this.player.move(
            this.inputManager.getDirection().x,
            this.inputManager.getDirection().y
        );
        if (this.waterLeft) this.waterLeft.tilePositionX += 0.3;
        if (this.waterRight) this.waterRight.tilePositionX -= 0.3;
        if (this.waterShimmerLeft) this.waterShimmerLeft.tilePositionX += 0.15;
        if (this.waterShimmerRight) this.waterShimmerRight.tilePositionX -= 0.15;

        // Don't check for exit while dialog is showing — player must close it first
        if (this.interactionBox && this.interactionBox.isShowing()) return;

        if (!this.inputManager.isInteracting()) return;
        const dist = Phaser.Math.Distance.Between(
            this.player.sprite.x, this.player.sprite.y, this.doorX, this.doorY
        );
        if (dist < TILE_SIZE * 2.5) {
            this.exitInterior();
        }
    }

    exitInterior() {
        // Never call this.scene.stop() here — causes SceneManager corruption.
        // CityScene's resume handler will stop this scene.
        const c = this.scene.get('CityScene');
        if (c && c.player) {
            c.player.sprite.setPosition(
                this.returnX + TILE_SIZE * 2,
                this.returnY + TILE_SIZE * 2
            );
            c.scene.resume();
        }
    }

    /**
     * Show a cinematic dialog with speaker info.
     * Uses the new InteractionBox API.
     */
    showDialog(pages, speaker, speakerColor) {
        if (!this.interactionBox) return;
        this.interactionBox.show(pages, { speaker, speakerColor });
    }

    shutdown() {
        if (this.effects) {
            this.effects.destroy();
            this.effects = null;
        }
        this.tweens.killAll();
    }
}
