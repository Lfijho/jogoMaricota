import {
    TILE_SIZE, MAP_COLS, MAP_ROWS, MAP_WIDTH, MAP_HEIGHT, CAMERA_LERP,
} from '../config/constants.js';
import { LOCATIONS, ALL_LOCATION_IDS } from '../config/locations.js';
import { COLLECTIBLE_HEARTS } from '../utils/CollectiblesData.js';
import { NPCS } from '../config/npcs.js';
import { Player } from '../entities/Player.js';
import { NPC } from '../entities/NPC.js';
import { InputManager } from '../systems/InputManager.js';
import { InteractionBox } from '../ui/InteractionBox.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';
import { EffectsManager } from '../systems/EffectsManager.js';

export class CityScene extends Phaser.Scene {
    constructor() {
        super({ key: 'CityScene' });
    }

    create() {
        this.saveManager = this.game.registry.get('saveManager');
        this.audioManager = this.game.registry.get('audioManager');
        this.interactionBox = new InteractionBox(this);
        this.colliders = this.physics.add.staticGroup();

        this.buildMap();
        this.placeBuildings();
        this.placeDecorations();
        this.createPlayer();
        this.setupNPCs();
        this.setupCamera();
        this.effects = new EffectsManager(this);
        this.effects.addVignette(0.35);
        this.setupInput();
        this.createFinalButton();
        this.createHearts();
        this.createDogsAndBall();
        this.particles = new ParticleSystem(this);

        this.scene.launch('UIScene');
        this.cameras.main.fadeIn(800);

        this.events.on('resume', () => {
            this.scene.stop('InteriorScene');
            this.cameras.main.fadeIn(400);
            if (this.saveManager.hasVisitedAll()) {
                this.time.delayedCall(500, () => this.goToFinal());
            }
        });
    }

    buildMap() {
        this.physics.world.setBounds(0, 0, MAP_WIDTH, MAP_HEIGHT);
        const c = document.createElement('canvas');
        c.width = MAP_WIDTH; c.height = MAP_HEIGHT;
        const ctx = c.getContext('2d');
        for (let r = 0; r < MAP_ROWS; r++)
            for (let k = 0; k < MAP_COLS; k++) {
                const px = k * TILE_SIZE, py = r * TILE_SIZE;
                ctx.fillStyle = '#2d5a27';
                ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                if ((k + r * 7) % 5 === 0) {
                    ctx.fillStyle = '#3a7a33';
                    ctx.fillRect(px + 4, py + 4, 2, 2);
                }
            }
        const edges = [
            [14,10,10,18],[42,10,48,18],[10,18,16,28],[48,18,42,28],
            [10,18,30,22],[30,22,48,18],[16,28,30,35],[42,28,30,35],
            [30,35,30,22],
        ];
        const drawn = new Set();
        edges.forEach(([ax,ay,bx,by]) => {
            const n = Math.ceil(Math.sqrt((bx-ax)**2+(by-ay)**2)*6);
            for(let i=0;i<=n;i++){
                const t=i/n,cx=Math.round(ax+(bx-ax)*t),cy=Math.round(ay+(by-ay)*t);
                for(let dr=-3;dr<=3;dr++)for(let dc=-3;dc<=3;dc++){
                    const tx=cx+dc,ty=cy+dr;
                    if(tx<0||ty<0||tx>=MAP_COLS||ty>=MAP_ROWS)continue;
                    const k2=`${tx},${ty}`;if(drawn.has(k2))continue;drawn.add(k2);
                    ctx.fillStyle=(Math.abs(dc)+Math.abs(dr)<=1)?'#3a3a4a':'#5c5c7a';
                    ctx.fillRect(tx*TILE_SIZE,ty*TILE_SIZE,TILE_SIZE,TILE_SIZE);
                }
            }
        });
        this.textures.addCanvas('map_base',c);
        this.add.image(0,0,'map_base').setOrigin(0,0).setDepth(0);
    }

    placeBuildings() {
        for(const id of ALL_LOCATION_IDS){
            const loc=LOCATIONS[id],bx=loc.mapX*TILE_SIZE,by=loc.mapY*TILE_SIZE;
            const bw=loc.width*TILE_SIZE,bh=loc.height*TILE_SIZE;
            if(this.textures.exists(`bldg_${id}`))
                this.add.image(bx,by,`bldg_${id}`).setOrigin(0.5,0.5).setDepth(5);
            const w=this.add.rectangle(bx,by,bw+TILE_SIZE,bh+TILE_SIZE);
            this.physics.add.existing(w,true);this.colliders.add(w);
        }
    }

    placeDecorations() {
        const d=[['lamp_post',20,14],['lamp_post',40,14],['lamp_post',22,25],['lamp_post',38,25],['lamp_post',30,32],['lamp_post',12,16],['lamp_post',48,16],['bench',22,20],['bench',38,20],['bench',18,14],['bench',44,14],['tree_small',12,12],['tree_small',48,12],['tree_small',8,22],['tree_small',52,22],['tree_small',14,34],['tree_small',46,34],['tree_small',28,38],['tree_small',32,38],['table_small',13,13],['table_small',43,13],['bike',24,16],['bike',36,16],['flower_pot',16,12],['flower_pot',44,12],['flower_pot',28,26],['sign',15,15],['sign',43,15],['sign',30,24]];
        for(const[k,cx,cy]of d){
            if(!this.textures.exists(k))continue;
            const img=this.add.image(cx*TILE_SIZE,cy*TILE_SIZE,k).setOrigin(0.5,0.5).setDepth(6);
            if(k==='lamp_post'&&this.effects){
                this.effects.addLampGlow(img.x,img.y,0xffaa00);
            }
        }
    }

    createPlayer() {
        this.player=new Player(this,30*TILE_SIZE,26*TILE_SIZE);
        this.physics.add.collider(this.player.sprite,this.colliders);
    }

    setupNPCs() {
        this.npcs = NPCS.map(cfg => new NPC(this, cfg.x * TILE_SIZE, cfg.y * TILE_SIZE, cfg));
    }

    setupCamera() {
        this.cameras.main.setBounds(0,0,MAP_WIDTH,MAP_HEIGHT);
        this.cameras.main.startFollow(this.player.sprite,true,CAMERA_LERP,CAMERA_LERP);
    }

    setupInput() {
        this.inputManager=new InputManager(this);
        this.input.keyboard.on('keydown-ENTER', ()=>this.onInteract());
        this.input.keyboard.on('keydown-SPACE', ()=>this.onInteract());
        this.input.on('pointerdown', ()=>this.onInteract());
    }

    createFinalButton() {
        this.fx=24*TILE_SIZE;
        this.fy=16*TILE_SIZE;
        const btn=this.add.circle(this.fx,this.fy,8,0xe8a87c,0.5);
        btn.setDepth(50);
        this.tweens.add({targets:btn,alpha:0.3,scale:1.2,duration:900,yoyo:true,repeat:-1});
        this.add.text(this.fx,this.fy+TILE_SIZE,'♥',{
            fontFamily:'monospace',fontSize:'6px',color:'#e8a87c'
        }).setOrigin(0.5).setDepth(50);
    }

    update(time, delta) {
        if(!this.player)return;
        this.player.move(
            this.inputManager.getDirection().x,
            this.inputManager.getDirection().y
        );
        this.checkHeartCollisions();
        this.npcs.forEach(npc => npc.update(delta));

        // Advance particles (movement + gravity)
        if (this.particles) {
            this.particles.update(time, delta);
        }

        // Golden aura follows Mariana
        if (this._heartAura && this.player && this.player.sprite) {
            this._heartAura.setPosition(this.player.sprite.x, this.player.sprite.y);
        }

        // Clear pending enter if player walked too far away
        if (this._pendingEnterId) {
            const dist = Phaser.Math.Distance.Between(
                this.player.sprite.x, this.player.sprite.y,
                this._pendingEnterX || 0, this._pendingEnterY || 0
            );
            if (dist >= TILE_SIZE * 3) {
                this._pendingEnterId = null;
                this._pendingEnterX = null;
                this._pendingEnterY = null;
            }
        }
    }

    _doEnterInterior(id) {
        if (this.interactionBox.isShowing()) this.interactionBox.hideImmediate();
        this.scene.pause();
        this.scene.launch('InteriorScene', {
            locationId: id,
            playerX: this.player.sprite.x,
            playerY: this.player.sprite.y,
        });
    }

    createHearts() {
        this.hearts = [];
        for (const heartData of COLLECTIBLE_HEARTS) {
            if (this.saveManager.hasCollected(heartData.id)) continue;
            const x = heartData.x * TILE_SIZE + TILE_SIZE / 2;
            const y = heartData.y * TILE_SIZE + TILE_SIZE / 2;
            const sprite = this.add.image(x, y, 'heart');
            sprite.setOrigin(0.5, 0.5);
            sprite.setDepth(7);
            // Bobbing vertical tween
            this.tweens.add({
                targets: sprite,
                y: y - 3,
                duration: 800,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
            });
            // Scale pulse
            this.tweens.add({
                targets: sprite,
                scaleX: 1.15,
                scaleY: 1.15,
                duration: 600,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
            });
            this.hearts.push({ id: heartData.id, sprite });
        }
    }

    checkHeartCollisions() {
        if (!this.player || !this.hearts) return;
        const px = this.player.sprite.x;
        const py = this.player.sprite.y;
        const threshold = TILE_SIZE * 1.2;
        for (const heart of this.hearts) {
            if (!heart.sprite || !heart.sprite.active) continue;
            const dist = Phaser.Math.Distance.Between(px, py, heart.sprite.x, heart.sprite.y);
            if (dist < threshold) {
                this.collectHeart(heart.id);
            }
        }
    }

    collectHeart(id) {
        const heartIndex = this.hearts.findIndex((h) => h.id === id);
        if (heartIndex === -1) return;
        const heart = this.hearts[heartIndex];
        const sprite = heart.sprite;

        const isNew = this.saveManager.collectHeart(id);
        if (!isNew) return;

        // Particle burst
        if (this.particles) {
            this.particles.emit({
                x: sprite.x,
                y: sprite.y,
                textureKey: 'particle_star',
                count: 8,
                speed: { min: 40, max: 80 },
                angle: { min: 0, max: 360 },
                lifespan: 500,
                gravityY: 60,
                scale: { start: 1.2, end: 0.1 },
                alpha: { start: 1, end: 0 },
                tint: 0xff8fa3,
            });
        }

        // Play collect sound
        if (this.audioManager) {
            this.audioManager.playCollect();
        }

        // Tween out and destroy heart sprite
        this.tweens.killTweensOf(sprite);
        this.tweens.add({
            targets: sprite,
            scaleX: 0,
            scaleY: 0,
            alpha: 0,
            duration: 200,
            ease: 'Cubic.easeOut',
            onComplete: () => {
                if (sprite) sprite.destroy();
            },
        });

        this.hearts.splice(heartIndex, 1);

        // Notify UI via game events (UIScene listens on game.events)
        this.game.events.emit('heartsUpdated');

        // Check if all hearts collected
        if (this.saveManager.getHeartsCount() >= this.saveManager.getTotalHearts()) {
            this.onAllHeartsCollected();
        }
    }

    onAllHeartsCollected() {
        // 1. Golden heart rain
        this.triggerHeartRain();

        // 2. Special message from Leandro
        this.time.delayedCall(800, () => {
            this.interactionBox.show([
                'Você encontrou todos os meus corações... literalmente.',
                'Cada um representa um motivo pelo qual eu te amo.',
            ], {
                speaker: 'Leandro',
                speakerColor: '#e8a87c',
            });
        });

        // 3. Golden aura around Mariana
        if (this.textures.exists('glow_soft') && !this._heartAura) {
            const aura = this.add.image(this.player.sprite.x, this.player.sprite.y, 'glow_soft')
                .setTint(0xffd700)
                .setAlpha(0.35)
                .setScale(2.5)
                .setBlendMode(Phaser.BlendModes.ADD)
                .setDepth(this.player.sprite.depth - 1);
            this.tweens.add({
                targets: aura,
                alpha: { from: 0.2, to: 0.55 },
                scale: { from: 2.2, to: 2.8 },
                duration: 1200,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
            });
            this._heartAura = aura;
        }
    }

    triggerHeartRain() {
        let count = 0;
        const maxRain = 40;
        const rainEvent = this.time.addEvent({
            delay: 100,
            loop: true,
            callback: () => {
                count++;
                if (count > maxRain) {
                    rainEvent.remove();
                    return;
                }
                const cam = this.cameras.main;
                const x = Phaser.Math.Between(cam.worldView.x + 20, cam.worldView.right - 20);
                const y = cam.worldView.y - 30;
                this.particles.emit({
                    x: x,
                    y: y,
                    textureKey: 'heart',
                    count: 1,
                    speed: { min: 60, max: 100 },
                    angle: { min: 80, max: 100 },
                    lifespan: 4000,
                    gravityY: 120,
                    scale: { start: 0.9, end: 0.3 },
                    alpha: { start: 0.9, end: 0 },
                    tint: 0xffd700,
                    blendMode: Phaser.BlendModes.NORMAL,
                });
            },
        });
    }

    onInteract() {
        if(!this.player||this.interactionBox.isShowing())return;

        // Check dogs first
        if (this.dogs) {
            const nearbyDog = this.dogs.find(d => {
                const dist = Phaser.Math.Distance.Between(
                    this.player.sprite.x, this.player.sprite.y,
                    d.sprite.x, d.sprite.y
                );
                return dist < TILE_SIZE * 2.5;
            });
            if (nearbyDog) {
                this.interactionBox.show('Auauauauauau, lambeijos !!', {
                    speaker: nearbyDog.name,
                    speakerColor: nearbyDog.color,
                });
                return;
            }
        }

        // Check NPC proximity
        const nearbyNpc = this.npcs.find(npc => npc.isPlayerNearby(this.player.sprite));
        if (nearbyNpc) {
            nearbyNpc.interact(this.interactionBox);
            return;
        }

        const dist=Phaser.Math.Distance.Between(
            this.player.sprite.x,this.player.sprite.y,this.fx,this.fy
        );
        if(dist<TILE_SIZE*2.5){
            this.goToFinal();
            return;
        }

        // If pending enter is set and dialog is gone, enter now
        if (this._pendingEnterId && !this.interactionBox.isShowing()) {
            const id = this._pendingEnterId;
            const pDist = Phaser.Math.Distance.Between(
                this.player.sprite.x, this.player.sprite.y,
                this._pendingEnterX || 0, this._pendingEnterY || 0
            );
            if (pDist < TILE_SIZE * 3) {
                this._pendingEnterId = null;
                this._pendingEnterX = null;
                this._pendingEnterY = null;
                this._doEnterInterior(id);
                return;
            }
        }

        const nearby=this.findNearbyLocation();
        if(nearby)this.handleInteraction(nearby);
    }

    goToFinal() {
        if(this._gone)return;
        this._gone=true;
        this.cameras.main.fadeOut(1000,0,0,0);
        this.cameras.main.once('camerafadeoutcomplete',()=>{
            this.scene.start('FinalScene');
        });
    }

    findNearbyLocation() {
        const pt=this.player.getTilePosition();
        for(const id of ALL_LOCATION_IDS){
            const loc=LOCATIONS[id];
            if(Math.abs(pt.tx-loc.mapX)<=loc.width/2+2&&Math.abs(pt.ty-loc.mapY)<=loc.height/2+2)
                return id;
        }
        return null;
    }

    handleInteraction(id) {
        const loc=LOCATIONS[id];
        this.saveManager.markVisited(id);
        if(this.audioManager)this.audioManager.playInteract();

        this.interactionBox.show(loc.dialog || loc.text, {
            speaker: loc.speaker,
            speakerColor: loc.speakerColor,
        });

        if (!loc.enterable) return;

        // Flag pending entry — _doEnterInterior is called from update()
        // once the dialog has been dismissed
        this._pendingEnterId = id;
        this._pendingEnterX = this.player.sprite.x;
        this._pendingEnterY = this.player.sprite.y;
    }

    createDogsAndBall() {
        this.dogs = [];

        // Frida at (21, 22) — closer to the ball
        const fridaX = 21 * TILE_SIZE;
        const fridaY = 22 * TILE_SIZE;
        // Dala at (24, 22)
        const dalaX = 24 * TILE_SIZE;
        const dalaY = 22 * TILE_SIZE;

        // Create ball that bounces between them
        this.ball = this.add.image(fridaX, fridaY - TILE_SIZE / 2, 'ball_red')
            .setOrigin(0.5)
            .setDepth(6);

        // Ball goes all the way between the dogs
        this.tweens.add({
            targets: this.ball,
            x: { from: fridaX, to: dalaX },
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Power1.easeInOut',
        });
        this.tweens.add({
            targets: this.ball,
            y: `+=${TILE_SIZE / 2}`,
            duration: 500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeOut',
        });

        // Dog configs
        const dogDefs = [
            { key: 'dog_frida', x: fridaX, y: fridaY, name: 'Frida', color: '#f5efe6' },
            { key: 'dog_dala', x: dalaX, y: dalaY, name: 'Dala', color: '#daa520' },
        ];

        for (const d of dogDefs) {
            const sprite = this.add.sprite(d.x, d.y, d.key, 0)
                .setOrigin(0.5)
                .setDepth(6);

            // Wag animation
            if (!this.anims.exists(`${d.key}_wag`)) {
                this.anims.create({
                    key: `${d.key}_wag`,
                    frames: [
                        { key: d.key, frame: `${d.key}_0` },
                        { key: d.key, frame: `${d.key}_1` },
                    ],
                    frameRate: 4,
                    repeat: -1,
                });
            }
            sprite.play(`${d.key}_wag`);

            this.dogs.push({ key: d.key, sprite, name: d.name, color: d.color });
        }
    }

    shutdown() {
        if (this.ball) { this.ball.destroy(); this.ball = null; }
        if (this.dogs) {
            this.dogs.forEach(d => { if (d.sprite) d.sprite.destroy(); });
            this.dogs = null;
        }
        if (this.particles) {
            this.particles.destroy();
            this.particles = null;
        }
        if (this.effects) {
            this.effects.destroy();
            this.effects = null;
        }
        if (this._heartAura) {
            this._heartAura.destroy();
            this._heartAura = null;
        }
        if (this.npcs) {
            for (const npc of this.npcs) {
                this.tweens.killTweensOf(npc);
            }
            this.npcs = null;
        }
        this.input.keyboard.off('keydown-ENTER');
        this.input.keyboard.off('keydown-SPACE');
        this.input.off('pointerdown');
    }
}
