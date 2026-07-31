import { TILE_SIZE, PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';

export class AssetGenerator {
    constructor(scene) {
        this.scene = scene;
    }

    generateAll() {
        this.generateTiles();
        this.generatePlayerSpritesheet();
        this.generateBuildings();
        this.generateDecorations();
        this.generateUI();
        this.generatePeople();
        this.generateNPCs();
        this.generateDogs();
        this.generateThemedItems();
        this.generateHeart();
        this.generateParticleStar();
        this.generateParticleConfetti();
        this.generateVignetteTexture();
        this.generateGlowTexture();
        this.generateWaterShimmer();
        this.generateParticleDust();
        this.generateFinaleBackground();
    }

    toHex(num) {
        return '#' + num.toString(16).padStart(6, '0');
    }

    makeTileTexture(key, drawFn) {
        const canvas = document.createElement('canvas');
        canvas.width = TILE_SIZE;
        canvas.height = TILE_SIZE;
        const ctx = canvas.getContext('2d');
        drawFn(ctx);
        this.scene.textures.addCanvas(key, canvas);
    }

    generateTiles() {
        this.makeTileTexture('tile_grass', (ctx) => {
            ctx.fillStyle = '#2d5a27';
            ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#3a7a33';
            ctx.fillRect(4, 4, 2, 2);
            ctx.fillRect(10, 8, 2, 2);
            ctx.fillRect(2, 12, 2, 2);
            ctx.fillRect(8, 2, 2, 1);
            ctx.fillStyle = '#4a8a3f';
            ctx.fillRect(6, 10, 2, 2);
            ctx.fillRect(12, 4, 1, 2);
        });

        this.makeTileTexture('tile_sidewalk', (ctx) => {
            ctx.fillStyle = '#5c5c7a';
            ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#6e6e8a';
            ctx.fillRect(0, 0, TILE_SIZE, 1);
            ctx.fillRect(0, 7, TILE_SIZE, 1);
            ctx.fillRect(0, 14, TILE_SIZE, 1);
        });

        this.makeTileTexture('tile_road', (ctx) => {
            ctx.fillStyle = '#3a3a4a';
            ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#333345';
            ctx.fillRect(3, 5, 2, 2);
            ctx.fillRect(10, 8, 2, 2);
            ctx.fillRect(6, 12, 2, 1);
            ctx.fillRect(13, 3, 1, 2);
        });

        this.makeTileTexture('tile_road_line', (ctx) => {
            ctx.fillStyle = '#3a3a4a';
            ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#5a5a6a';
            ctx.fillRect(7, 0, 2, TILE_SIZE);
        });

        this.makeTileTexture('tile_wall', (ctx) => {
            ctx.fillStyle = '#2d2d44';
            ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#3a3a55';
            ctx.fillRect(0, 0, 4, 4);
            ctx.fillRect(8, 0, 4, 4);
            ctx.fillRect(0, 8, 4, 4);
            ctx.fillRect(8, 8, 4, 4);
            ctx.fillRect(4, 4, 4, 4);
            ctx.fillRect(12, 4, 4, 4);
            ctx.fillRect(4, 12, 4, 4);
            ctx.fillRect(12, 12, 4, 4);
        });

        this.makeTileTexture('tile_building', (ctx) => {
            ctx.fillStyle = '#2d2d44';
            ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#3a3a55';
            ctx.fillRect(0, 0, 4, 4);
            ctx.fillRect(8, 0, 4, 4);
            ctx.fillRect(0, 8, 4, 4);
            ctx.fillRect(8, 8, 4, 4);
            ctx.fillRect(4, 4, 4, 4);
            ctx.fillRect(12, 4, 4, 4);
            ctx.fillRect(4, 12, 4, 4);
            ctx.fillRect(12, 12, 4, 4);
        });

        this.makeTileTexture('tile_roof', (ctx) => {
            ctx.fillStyle = '#252540';
            ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#2a2a48';
            ctx.fillRect(0, 0, 8, 2);
            ctx.fillRect(8, 2, 4, 2);
            ctx.fillRect(0, 4, 8, 2);
            ctx.fillRect(8, 6, 4, 2);
            ctx.fillRect(0, 8, 8, 2);
            ctx.fillRect(8, 10, 4, 2);
            ctx.fillRect(0, 12, 8, 2);
            ctx.fillRect(8, 14, 4, 2);
        });

        this.makeTileTexture('tile_door', (ctx) => {
            ctx.fillStyle = '#2d2d44';
            ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#6b4226';
            ctx.fillRect(4, 2, 8, 12);
            ctx.fillStyle = '#8b5a3a';
            ctx.fillRect(5, 3, 3, 5);
            ctx.fillRect(8, 3, 3, 5);
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(10, 8, 1, 1);
        });

        this.makeTileTexture('tile_window', (ctx) => {
            ctx.fillStyle = '#2d2d44';
            ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#1a1a2e';
            ctx.fillRect(3, 3, 10, 8);
            ctx.fillStyle = '#ffaa00';
            ctx.fillRect(4, 4, 4, 6);
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(8, 4, 4, 6);
            ctx.fillStyle = '#3a3a55';
            ctx.fillRect(7, 3, 2, 8);
            ctx.fillRect(3, 6, 10, 2);
        });

        this.makeTileTexture('tile_wood_floor', (ctx) => {
            ctx.fillStyle = '#6b4a30';
            ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#7a5a3a';
            ctx.fillRect(0, 0, TILE_SIZE, 4);
            ctx.fillRect(0, 8, TILE_SIZE, 4);
            ctx.fillStyle = '#5a3a20';
            ctx.fillRect(0, 4, TILE_SIZE, 1);
            ctx.fillRect(0, 12, TILE_SIZE, 1);
        });

        this.makeTileTexture('tile_tile_floor', (ctx) => {
            ctx.fillStyle = '#4a4a5a';
            ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#55556a';
            ctx.fillRect(0, 0, 8, 8);
            ctx.fillRect(8, 8, 8, 8);
            ctx.fillStyle = '#404050';
            ctx.fillRect(8, 0, 8, 8);
            ctx.fillRect(0, 8, 8, 8);
        });

        this.makeTileTexture('tile_counter', (ctx) => {
            ctx.fillStyle = '#5a4a3a';
            ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#7a6a5a';
            ctx.fillRect(0, 4, TILE_SIZE, 6);
            ctx.fillStyle = '#8a7a6a';
            ctx.fillRect(0, 4, TILE_SIZE, 2);
            ctx.fillStyle = '#6b5640';
            ctx.fillRect(4, 0, 2, 4);
            ctx.fillRect(10, 0, 2, 4);
        });

        this.makeTileTexture('tile_table', (ctx) => {
            ctx.fillStyle = '#4a3a2a';
            ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#6b4a30';
            ctx.fillRect(2, 3, 12, 6);
            ctx.fillStyle = '#8b6a4a';
            ctx.fillRect(2, 3, 12, 1);
            ctx.fillStyle = '#5a3a20';
            ctx.fillRect(3, 9, 2, 5);
            ctx.fillRect(11, 9, 2, 5);
        });

        this.makeTileTexture('tile_chair', (ctx) => {
            ctx.fillStyle = '#4a3a2a';
            ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#6b4a30';
            ctx.fillRect(4, 2, 8, 6);
            ctx.fillStyle = '#7a5a3a';
            ctx.fillRect(4, 8, 3, 6);
            ctx.fillRect(9, 8, 3, 6);
        });

        this.makeTileTexture('tile_water', (ctx) => {
            ctx.fillStyle = '#2a3a5c';
            ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#3a4a7c';
            ctx.fillRect(2, 4, 4, 1);
            ctx.fillRect(8, 6, 3, 1);
            ctx.fillRect(5, 10, 4, 1);
            ctx.fillRect(1, 2, 2, 1);
        });
    }

    drawLuciaSprite(ctx, bob = 0) {
        // Palette used for Lucia (npc_1) sprite
        const shirtColor = '#2980b9';
        const pantsColor = '#34495e';
        const skinColor  = '#d4a574';
        const hairColor  = '#4a3a2a';

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(2, 14 + bob, 8, 2);

        // Shoes
        ctx.fillStyle = '#2a2a3a';
        ctx.fillRect(3, 13 + bob, 3, 2);
        ctx.fillRect(6, 13 + bob, 3, 2);

        // Pants
        ctx.fillStyle = pantsColor;
        ctx.fillRect(3, 10 + bob, 3, 3);
        ctx.fillRect(6, 10 + bob, 3, 3);

        // Shirt
        ctx.fillStyle = shirtColor;
        ctx.fillRect(3, 6 + bob, 6, 4);

        // Arms + hands (visible)
        ctx.fillStyle = shirtColor;
        ctx.fillRect(1, 6 + bob, 2, 3);
        ctx.fillRect(9, 6 + bob, 2, 3);
        ctx.fillStyle = skinColor;
        ctx.fillRect(1, 9 + bob, 2, 1);
        ctx.fillRect(9, 9 + bob, 2, 1);

        // Head
        ctx.fillStyle = skinColor;
        ctx.fillRect(3, 2 + bob, 6, 5);

        // Long hair (Lucia look)
        ctx.fillStyle = hairColor;
        ctx.fillRect(3, 1 + bob, 6, 2);
        ctx.fillRect(2, 2 + bob, 1, 5);
        ctx.fillRect(9, 2 + bob, 1, 5);

        // Eyes
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(4, 4 + bob, 1, 1);
        ctx.fillRect(7, 4 + bob, 1, 1);

        // Mouth
        ctx.fillStyle = '#a07060';
        ctx.fillRect(5, 6 + bob, 2, 1);
    }

    generatePlayerSpritesheet() {
        const directions = ['down', 'left', 'right', 'up'];
        const frameCount = 4;
        const spriteW = 12;
        const spriteH = 16;
        const totalW = spriteW * 4;
        const totalH = spriteH * 4;
        const canvas = document.createElement('canvas');
        canvas.width = totalW;
        canvas.height = totalH;
        const ctx = canvas.getContext('2d');

        directions.forEach((_dir, dirIdx) => {
            for (let f = 0; f < frameCount; f++) {
                const fx = spriteW * f;
                const fy = spriteH * dirIdx;
                ctx.save();
                ctx.translate(fx, fy);
                // Bob on frames 1 and 3 to simulate walk
                this.drawLuciaSprite(ctx, (f === 1 || f === 3) ? 1 : 0);
                ctx.restore();
            }
        });

        this.scene.textures.addCanvas('player', canvas);

        const texture = this.scene.textures.get('player');
        directions.forEach((_dir, dirIdx) => {
            for (let f = 0; f < frameCount; f++) {
                const key = `player_${_dir}_${f}`;
                texture.add(key, 0, spriteW * f, spriteH * dirIdx, spriteW, spriteH);
            }
        });
    }

    drawPlayerFrame(ctx, dir, frame) {
        const { playerSkin, playerHair, playerShirt, playerPants, playerShoes, playerGlasses } = PALETTE;
        const h = this.toHex;
        let bob = 0;
        if (frame === 1 || frame === 3) bob = 1;

        // -- Shadow --
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(2, 14 + bob, 8, 2);

        // -- Shoes (small flats) --
        ctx.fillStyle = h(playerShoes);
        ctx.fillRect(3, 13 + bob, 3, 2);
        ctx.fillRect(6, 13 + bob, 3, 2);

        // -- Pants / legs (animated in side views) --
        ctx.fillStyle = h(playerPants);
        if (dir === 'left' || dir === 'right') {
            const legOff = (frame % 2);
            ctx.fillRect(3, 10 + bob, 3, 3);
            ctx.fillRect(6, 10 + bob + legOff, 3, 4 - legOff);
        } else {
            ctx.fillRect(3, 10 + bob, 3, 4);
            ctx.fillRect(6, 10 + bob, 3, 4);
        }

        // -- Shirt --
        ctx.fillStyle = h(playerShirt);
        ctx.fillRect(3, 6 + bob, 6, 4);

        // -- Arms (visible sleeves) --
        ctx.fillStyle = h(playerShirt);
        ctx.fillRect(1, 6 + bob, 2, 3);
        ctx.fillRect(9, 6 + bob, 2, 3);
        // Hands
        ctx.fillStyle = h(playerSkin);
        ctx.fillRect(1, 9 + bob, 2, 1);
        ctx.fillRect(9, 9 + bob, 2, 1);

        // -- Head --
        ctx.fillStyle = h(playerSkin);
        ctx.fillRect(3, 2 + bob, 6, 5);

        // -- Hair (long locks) --
        ctx.fillStyle = h(playerHair);
        ctx.fillRect(3, 1 + bob, 6, 2);   // top
        ctx.fillRect(2, 2 + bob, 1, 5);   // left lock
        ctx.fillRect(9, 2 + bob, 1, 5);   // right lock

        // -- Eyes --
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(4, 4 + bob, 1, 1);
        ctx.fillRect(7, 4 + bob, 1, 1);

        // -- Mouth (tiny smile) --
        ctx.fillStyle = '#a07060';
        ctx.fillRect(5, 6 + bob, 2, 1);

        // -- Glasses --
        ctx.fillStyle = h(playerGlasses);
        ctx.fillRect(5, 3 + bob, 2, 2);
        ctx.fillRect(3, 4 + bob, 1, 1);
        ctx.fillRect(8, 4 + bob, 1, 1);
    }

    generateBuildings() {
        const specs = [
            { key: 'bldg_roister', w: 80, h: 64 },
            { key: 'bldg_mesa_poa', w: 64, h: 64 },
            { key: 'bldg_puppi', w: 48, h: 48 },
            { key: 'bldg_garibaldi', w: 64, h: 48 },
            { key: 'bldg_troca_fig', w: 48, h: 48 },
            { key: 'bldg_ufrgs', w: 96, h: 80 },
            { key: 'bldg_asiana', w: 64, h: 64 },
            { key: 'bldg_rua_iluminada', w: 96, h: 32 },
        ];

        specs.forEach(({ key, w, h }) => {
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            this.drawBuilding(ctx, key, w, h);
            this.scene.textures.addCanvas(key, canvas);
        });
    }

    drawBuilding(ctx, key, w, h) {
        ctx.fillStyle = '#2d2d44';
        ctx.fillRect(0, 0, w, h);

        if (key === 'bldg_roister') {
            ctx.fillStyle = '#3d3d5c';
            ctx.fillRect(4, 8, w - 8, h - 16);
            ctx.fillStyle = '#252540';
            ctx.fillRect(0, 0, w, 12);
            ctx.fillStyle = '#e8a87c';
            ctx.fillRect(4, 8, w - 8, 3);
            for (let ix = 12; ix < w - 12; ix += 12) {
                ctx.fillStyle = '#ffaa00';
                ctx.fillRect(ix, 16, 8, 10);
            }
            ctx.fillStyle = '#6b4226';
            ctx.fillRect(w / 2 - 8, h - 20, 16, 20);
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(w / 2, h - 8, 2, 2);
        } else if (key === 'bldg_mesa_poa') {
            ctx.fillStyle = '#3d3d5c';
            ctx.fillRect(4, 12, w - 8, h - 20);
            ctx.fillStyle = '#252540';
            ctx.fillRect(0, 0, w, 12);
            for (let ix = 8; ix < w - 8; ix += 14) {
                ctx.fillStyle = '#ff8800';
                ctx.fillRect(ix, 18, 10, 12);
            }
            ctx.fillStyle = '#6b4226';
            ctx.fillRect(w / 2 - 7, h - 20, 14, 20);
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(w / 2 - 2, h - 8, 2, 2);
        } else if (key === 'bldg_puppi') {
            ctx.fillStyle = '#4a4a6a';
            ctx.fillRect(2, 6, w - 4, h - 12);
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(4, 8, w - 8, h - 18);
            ctx.fillStyle = '#55557a';
            ctx.fillRect(2, 6, w - 4, 2);
            ctx.fillStyle = '#6b4226';
            ctx.fillRect(w / 2 - 5, h - 16, 10, 16);
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(w / 2 - 1, h - 6, 2, 2);
        } else if (key === 'bldg_garibaldi') {
            ctx.fillStyle = '#3d3d5c';
            ctx.fillRect(4, 8, w - 8, h - 16);
            ctx.fillStyle = '#252540';
            ctx.fillRect(0, 0, w, 12);
            ctx.fillStyle = '#55557a';
            ctx.fillRect(4, 8, w - 8, 3);
            ctx.fillStyle = '#ff8800';
            ctx.fillRect(10, 16, 10, 8);
            ctx.fillRect(26, 16, 10, 8);
            ctx.fillRect(42, 16, 10, 8);
            ctx.fillStyle = '#5a5a7a';
            ctx.fillRect(0, h - 8, w, 8);
        } else if (key === 'bldg_troca_fig') {
            ctx.fillStyle = '#4a4a6a';
            ctx.fillRect(2, 4, w - 4, h - 8);
            ctx.fillStyle = '#ffaa00';
            ctx.fillRect(6, 8, 14, 10);
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(22, 8, 14, 10);
            ctx.fillStyle = '#252540';
            ctx.fillRect(0, 0, w, 8);
            ctx.fillStyle = '#5a5a7a';
            ctx.fillRect(2, 4, w - 4, 2);
        } else if (key === 'bldg_ufrgs') {
            ctx.fillStyle = '#3d3d5c';
            ctx.fillRect(4, 16, w - 8, h - 24);
            ctx.fillStyle = '#252540';
            ctx.fillRect(0, 0, w, 16);
            ctx.fillStyle = '#55557a';
            ctx.fillRect(4, 16, w - 8, 3);
            ctx.fillStyle = '#e8a87c';
            ctx.fillRect(0, 16, w, 3);
            for (let ix = 16; ix < w - 16; ix += 14) {
                ctx.fillStyle = '#ffd700';
                ctx.fillRect(ix, 24, 10, 10);
            }
            ctx.fillStyle = '#6b4226';
            ctx.fillRect(w / 2 - 10, h - 20, 20, 20);
        } else if (key === 'bldg_asiana') {
            ctx.fillStyle = '#4a4a6a';
            ctx.fillRect(4, 12, w - 8, h - 20);
            ctx.fillStyle = '#252540';
            ctx.fillRect(0, 0, w, 12);
            ctx.fillStyle = '#e8a87c';
            ctx.fillRect(4, 12, w - 8, 3);
            ctx.fillStyle = '#ff8800';
            ctx.fillRect(8, 20, 10, 8);
            ctx.fillRect(24, 20, 10, 8);
            ctx.fillRect(42, 20, 8, 8);
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(4, 2, 8, 8);
            ctx.fillRect(w - 12, 2, 8, 8);
            ctx.fillStyle = '#6b4226';
            ctx.fillRect(w / 2 - 7, h - 20, 14, 20);
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(w / 2 - 2, h - 8, 2, 2);
        } else if (key === 'bldg_rua_iluminada') {
            ctx.fillStyle = '#2a3a5c';
            ctx.fillRect(0, 0, Math.floor(w * 0.3), h);
            ctx.fillRect(Math.floor(w * 0.7), 0, Math.ceil(w * 0.3), h);
            ctx.fillStyle = '#3a4a7c';
            for (let x = 0; x < w * 0.3; x += 4)
                ctx.fillRect(x, (Math.sin(x) + 2) * 2, 3, 1);
            for (let x = Math.floor(w * 0.7); x < w; x += 4)
                ctx.fillRect(x, (Math.sin(x) + 3) * 2, 3, 1);
            ctx.fillStyle = '#6b4a30';
            ctx.fillRect(Math.floor(w * 0.3), h / 2 - 4, Math.ceil(w * 0.4), 8);
            ctx.fillStyle = '#8b6a4a';
            ctx.fillRect(Math.floor(w * 0.3), h / 2 - 3, Math.ceil(w * 0.4), 2);
        }
    }

    generateDecorations() {
        const decos = [
            { key: 'lamp_post', w: 8, h: 24, draw: (ctx) => {
                ctx.fillStyle = '#4a4a5a';
                ctx.fillRect(3, 0, 2, 20);
                ctx.fillRect(0, 12, 8, 2);
                ctx.fillStyle = '#ffcc66';
                ctx.fillRect(1, 0, 6, 4);
                ctx.fillRect(0, 2, 8, 1);
                ctx.fillStyle = '#5a5a6a';
                ctx.fillRect(0, 20, 8, 4);
            }},
            { key: 'bench', w: 16, h: 8, draw: (ctx) => {
                ctx.fillStyle = '#6b5b4b';
                ctx.fillRect(0, 0, 16, 2);
                ctx.fillRect(0, 5, 16, 2);
                ctx.fillStyle = '#5a4a3a';
                ctx.fillRect(2, 2, 2, 6);
                ctx.fillRect(12, 2, 2, 6);
            }},
            { key: 'tree_small', w: 16, h: 20, draw: (ctx) => {
                ctx.fillStyle = '#6b4226';
                ctx.fillRect(6, 16, 4, 4);
                ctx.fillStyle = '#3a7a33';
                ctx.fillRect(2, 8, 12, 10);
                ctx.fillRect(4, 4, 8, 6);
                ctx.fillStyle = '#4a8a3f';
                ctx.fillRect(5, 6, 6, 4);
            }},
            { key: 'sign', w: 8, h: 12, draw: (ctx) => {
                ctx.fillStyle = '#5a4a3a';
                ctx.fillRect(3, 0, 2, 12);
                ctx.fillStyle = '#7a6a5a';
                ctx.fillRect(0, 2, 8, 4);
                ctx.fillStyle = '#e8a87c';
                ctx.fillRect(1, 3, 6, 2);
            }},
            { key: 'table_small', w: 16, h: 10, draw: (ctx) => {
                ctx.fillStyle = '#6b4a30';
                ctx.fillRect(2, 0, 12, 2);
                ctx.fillStyle = '#8b6a4a';
                ctx.fillRect(2, 2, 12, 2);
                ctx.fillStyle = '#5a3a20';
                ctx.fillRect(3, 4, 2, 6);
                ctx.fillRect(11, 4, 2, 6);
            }},
            { key: 'bike', w: 16, h: 12, draw: (ctx) => {
                ctx.fillStyle = '#5a5a6a';
                ctx.fillRect(4, 0, 8, 2);
                ctx.fillRect(2, 2, 12, 1);
                ctx.fillStyle = '#4a4a5a';
                ctx.fillRect(6, 0, 2, 2);
                ctx.fillStyle = '#3a3a4a';
                ctx.fillRect(2, 4, 3, 3);
                ctx.fillRect(11, 4, 3, 3);
                ctx.fillRect(4, 3, 2, 1);
            }},
            { key: 'flower_pot', w: 8, h: 8, draw: (ctx) => {
                ctx.fillStyle = '#6b4226';
                ctx.fillRect(1, 4, 6, 4);
                ctx.fillStyle = '#8b6a4a';
                ctx.fillRect(1, 4, 6, 1);
                ctx.fillStyle = '#4a8a3f';
                ctx.fillRect(2, 0, 4, 4);
                ctx.fillStyle = '#e8a87c';
                ctx.fillRect(3, 2, 1, 1);
                ctx.fillRect(5, 1, 1, 1);
            }},
        ];

        decos.forEach(({ key, w, h, draw }) => {
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            draw(ctx);
            this.scene.textures.addCanvas(key, canvas);
        });
    }

    generateUI() {
        const ibCanvas = document.createElement('canvas');
        ibCanvas.width = 200;
        ibCanvas.height = 40;
        const ictx = ibCanvas.getContext('2d');
        ictx.fillStyle = '#0a0a14';
        ictx.globalAlpha = 0.9;
        ictx.fillRect(0, 0, 200, 40);
        ictx.globalAlpha = 1;
        ictx.strokeStyle = '#3a3a5a';
        ictx.lineWidth = 2;
        ictx.strokeRect(1, 1, 198, 38);
        ictx.strokeStyle = '#5a5a7a';
        ictx.lineWidth = 1;
        ictx.strokeRect(3, 3, 194, 34);
        this.scene.textures.addCanvas('ui_box_bg', ibCanvas);
    }

    generatePeople() {
        const colors = {
            skin1: '#fce4c8', skin2: '#d4a574', skin3: '#c4956a',
            hair1: '#1a1a1a', hair2: '#4a3a2a', hair3: '#8b4513',
            shirt1: '#4a6a8a', shirt2: '#8a4a4a', shirt3: '#4a8a4a', shirt4: '#8a8a4a',
            pants1: '#3a3a5a', pants2: '#4a3a3a',
        };

        const specs = [
            { key: 'person1', shirt: colors.shirt1, pants: colors.pants1, hair: colors.hair1, skin: colors.skin1 },
            { key: 'person2', shirt: colors.shirt2, pants: colors.pants2, hair: colors.hair2, skin: colors.skin2 },
            { key: 'person3', shirt: colors.shirt3, pants: colors.pants1, hair: colors.hair3, skin: colors.skin3 },
            { key: 'person4', shirt: colors.shirt4, pants: colors.pants2, hair: colors.hair1, skin: colors.skin1 },
        ];

        specs.forEach(({ key, shirt, pants, hair, skin }) => {
            const canvas = document.createElement('canvas');
            canvas.width = 12;
            canvas.height = 16;
            const ctx = canvas.getContext('2d');

            ctx.fillStyle = '#1a1a2e';
            ctx.fillRect(0, 0, 12, 16);

            ctx.fillStyle = skin;
            ctx.fillRect(3, 3, 6, 5);
            ctx.fillRect(4, 0, 4, 4);

            ctx.fillStyle = hair;
            ctx.fillRect(3, 0, 6, 3);
            ctx.fillRect(2, 1, 1, 2);
            ctx.fillRect(9, 1, 1, 2);

            ctx.fillStyle = shirt;
            ctx.fillRect(3, 7, 6, 4);

            ctx.fillStyle = pants;
            ctx.fillRect(3, 11, 3, 3);
            ctx.fillRect(6, 11, 3, 3);

            ctx.fillStyle = '#2a2a3a';
            ctx.fillRect(3, 14, 3, 1);
            ctx.fillRect(6, 14, 3, 1);

            this.scene.textures.addCanvas(key, canvas);
        });
    }

    /**
     * Generate 4 unique NPC sprite textures (12x16) keyed npc_0 … npc_3.
     * Each has a distinct shirt color, hat, and hair variation.
     * NPC palette indices match the shirt colors used in npcs.js config.
     */
    drawClassicMarianaSprite(ctx) {
        const { playerSkin, playerHair, playerShirt, playerPants, playerShoes, playerGlasses } = PALETTE;
        const h = this.toHex;
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(2, 14, 8, 2);
        // Shoes
        ctx.fillStyle = h(playerShoes);
        ctx.fillRect(3, 13, 3, 2);
        ctx.fillRect(6, 13, 3, 2);
        // Pants
        ctx.fillStyle = h(playerPants);
        ctx.fillRect(3, 10, 3, 3);
        ctx.fillRect(6, 10, 3, 3);
        // Shirt
        ctx.fillStyle = h(playerShirt);
        ctx.fillRect(3, 6, 6, 4);
        // Skin
        ctx.fillStyle = h(playerSkin);
        ctx.fillRect(3, 3, 6, 6);
        ctx.fillRect(4, 0, 4, 4);
        // Hair
        ctx.fillStyle = h(playerHair);
        ctx.fillRect(3, 0, 6, 3);
        ctx.fillRect(2, 1, 1, 3);
        ctx.fillRect(9, 1, 1, 3);
        // Glasses
        ctx.fillStyle = h(playerGlasses);
        ctx.fillRect(5, 3, 2, 2);
        ctx.fillRect(3, 4, 1, 1);
        ctx.fillRect(8, 4, 1, 1);
    }

    generateNPCs() {
        const h = this.toHex.bind(this);

        // shirt colors must match npcs.js palette → 0:#c0392b 1:#2980b9 2:#27ae60 3:#8e44ad
        const configs = [
            {
                key: 'npc_0',
                shirtColor: 0xc0392b,   // red
                pantsColor: 0x2c3e50,
                skinColor: 0xfce4c8,
                hairColor: 0x1a1a1a,
                hat: true,
                hatColor: 0x2c3e50,
                longHair: false,
            },
            {
                key: 'npc_1',
                // npc_1 now displays the *original* Mariana sprite
                shirtColor: 0x2980b9,
                pantsColor: 0x34495e,
                skinColor: 0xd4a574,
                hairColor: 0x4a3a2a,
                hat: false,
                hatColor: 0,
                longHair: true,
            },
            {
                key: 'npc_2',
                shirtColor: 0x27ae60,   // green
                pantsColor: 0x2c3e50,
                skinColor: 0xc4956a,
                hairColor: 0x8b4513,
                hat: true,
                hatColor: 0x8b4513,
                longHair: false,
            },
            {
                key: 'npc_3',
                shirtColor: 0x8e44ad,   // purple
                pantsColor: 0x34495e,
                skinColor: 0xfce4c8,
                hairColor: 0x1a1a1a,
                hat: false,
                hatColor: 0,
                longHair: true,
            },
        ];

        configs.forEach(({ key, shirtColor, pantsColor, skinColor, hairColor, hat, hatColor, longHair }) => {
            const canvas = document.createElement('canvas');
            canvas.width = 12;
            canvas.height = 16;
            const ctx = canvas.getContext('2d');

            // npc_1 uses the classic Mariana sprite instead of the NPC template
            if (key === 'npc_1') {
                this.drawClassicMarianaSprite(ctx);
                this.scene.textures.addCanvas(key, canvas);
                return;
            }

            // Shadow
            ctx.fillStyle = 'rgba(0,0,0,0.2)';
            ctx.fillRect(2, 13, 8, 2);

            // Shoes
            ctx.fillStyle = '#2a2a3a';
            ctx.fillRect(3, 13, 3, 2);
            ctx.fillRect(6, 13, 3, 2);

            // Pants / legs
            ctx.fillStyle = h(pantsColor);
            ctx.fillRect(3, 10, 3, 3);
            ctx.fillRect(6, 10, 3, 3);

            // Shirt / body
            ctx.fillStyle = h(shirtColor);
            ctx.fillRect(3, 6, 6, 4);

            // Arms (sleeve color same as shirt)
            ctx.fillStyle = h(shirtColor);
            ctx.fillRect(1, 6, 2, 3);
            ctx.fillRect(9, 6, 2, 3);

            // Hands
            ctx.fillStyle = h(skinColor);
            ctx.fillRect(1, 9, 2, 1);
            ctx.fillRect(9, 9, 2, 1);

            // Head
            ctx.fillStyle = h(skinColor);
            ctx.fillRect(3, 2, 6, 5);

            // Hair (behind head top)
            ctx.fillStyle = h(hairColor);
            if (longHair) {
                // Long hair: covers top + sides
                ctx.fillRect(3, 1, 6, 2);
                ctx.fillRect(2, 2, 1, 5);
                ctx.fillRect(9, 2, 1, 5);
            } else {
                // Short hair
                ctx.fillRect(3, 1, 6, 2);
                ctx.fillRect(2, 2, 1, 2);
                ctx.fillRect(9, 2, 1, 2);
            }

            // Eyes
            ctx.fillStyle = '#1a1a1a';
            ctx.fillRect(4, 4, 1, 1);
            ctx.fillRect(7, 4, 1, 1);

            // Mouth
            ctx.fillStyle = '#c4956a';
            ctx.fillRect(5, 6, 2, 0);
            ctx.fillStyle = '#a07060';
            ctx.fillRect(5, 6, 1, 1);

            // Hat (optional)
            if (hat) {
                ctx.fillStyle = h(hatColor);
                // brim
                ctx.fillRect(2, 1, 8, 1);
                // crown
                ctx.fillRect(3, -1, 6, 2);
            }

            this.scene.textures.addCanvas(key, canvas);
        });
    }

    generateDogs() {
        // ---- Frida — Spitz Alemão ----
        {
            const canvas = document.createElement('canvas');
            canvas.width = 24;
            canvas.height = 16;
            const ctx = canvas.getContext('2d');

            for (let fr = 0; fr < 2; fr++) {
                const fx = fr * 12;
                const tailBob = fr === 1 ? -1 : 0;

                // Shadow
                ctx.fillStyle = 'rgba(0,0,0,0.15)';
                ctx.fillRect(fx + 2, 14, 8, 2);

                // Paws
                ctx.fillStyle = '#1a1a1a';
                ctx.fillRect(fx + 3, 14, 2, 1);
                ctx.fillRect(fx + 7, 14, 2, 1);

                // Legs
                ctx.fillStyle = '#f0ebe0';
                ctx.fillRect(fx + 3, 11, 2, 3);
                ctx.fillRect(fx + 7, 11, 2, 3);

                // Body (compact / fluffy)
                ctx.fillStyle = '#f5efe6';
                ctx.fillRect(fx + 3, 7, 6, 4);
                // Chest fluff highlight
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(fx + 4, 8, 4, 1);

                // Tail (curled up over back)
                ctx.fillStyle = '#f5efe6';
                ctx.fillRect(fx + 8, 5 + tailBob, 3, 2);
                ctx.fillRect(fx + 9, 3 + tailBob, 2, 3);
                // Tail tip black
                ctx.fillStyle = '#1a1a1a';
                ctx.fillRect(fx + 9, 3 + tailBob, 1, 1);

                // Head
                ctx.fillStyle = '#f5efe6';
                ctx.fillRect(fx + 3, 2, 6, 5);

                // Ears (pointy black)
                ctx.fillStyle = '#1a1a1a';
                ctx.fillRect(fx + 3, 0, 2, 3);
                ctx.fillRect(fx + 7, 0, 2, 3);

                // Inner ear
                ctx.fillStyle = '#e8e0d4';
                ctx.fillRect(fx + 3, 1, 1, 1);
                ctx.fillRect(fx + 8, 1, 1, 1);

                // Eyes
                ctx.fillStyle = '#1a1a1a';
                ctx.fillRect(fx + 4, 3, 1, 1);
                ctx.fillRect(fx + 7, 3, 1, 1);

                // Muzzle / nose
                ctx.fillStyle = '#1a1a1a';
                ctx.fillRect(fx + 5, 5, 2, 1);
            }

            this.scene.textures.addCanvas('dog_frida', canvas);
            const texture = this.scene.textures.get('dog_frida');
            texture.add('dog_frida_0', 0, 0, 0, 12, 16);
            texture.add('dog_frida_1', 0, 12, 0, 12, 16);
        }

        // ---- Dala — Golden Retriever ----
        {
            const canvas = document.createElement('canvas');
            canvas.width = 24;
            canvas.height = 16;
            const ctx = canvas.getContext('2d');

            for (let fr = 0; fr < 2; fr++) {
                const fx = fr * 12;
                const tailBob = fr === 1 ? 1 : 0;

                // Shadow
                ctx.fillStyle = 'rgba(0,0,0,0.15)';
                ctx.fillRect(fx + 2, 14, 8, 2);

                // Paws
                ctx.fillStyle = '#8b6508';
                ctx.fillRect(fx + 3, 14, 2, 1);
                ctx.fillRect(fx + 7, 14, 2, 1);

                // Legs
                ctx.fillStyle = '#daa520';
                ctx.fillRect(fx + 3, 11, 2, 3);
                ctx.fillRect(fx + 7, 11, 2, 3);

                // Body (slightly longer / wider)
                ctx.fillStyle = '#daa520';
                ctx.fillRect(fx + 2, 7, 8, 4);
                // Chest highlight
                ctx.fillStyle = '#f0c040';
                ctx.fillRect(fx + 4, 8, 4, 1);

                // Tail (long, wags)
                ctx.fillStyle = '#daa520';
                ctx.fillRect(fx + 9, 6, 3, 2);
                ctx.fillRect(fx + 10, 5 + tailBob, 2, 3);
                // Tail tip
                ctx.fillStyle = '#f0c040';
                ctx.fillRect(fx + 10, 5 + tailBob, 1, 1);

                // Head
                ctx.fillStyle = '#daa520';
                ctx.fillRect(fx + 3, 2, 6, 5);

                // Floppy ears (darker golden)
                ctx.fillStyle = '#b8860b';
                ctx.fillRect(fx + 2, 1, 2, 4);
                ctx.fillRect(fx + 8, 1, 2, 4);

                // Eyes
                ctx.fillStyle = '#1a1a1a';
                ctx.fillRect(fx + 4, 3, 1, 1);
                ctx.fillRect(fx + 7, 3, 1, 1);

                // Muzzle / nose
                ctx.fillStyle = '#1a1a1a';
                ctx.fillRect(fx + 5, 5, 2, 1);
            }

            this.scene.textures.addCanvas('dog_dala', canvas);
            const texture = this.scene.textures.get('dog_dala');
            texture.add('dog_dala_0', 0, 0, 0, 12, 16);
            texture.add('dog_dala_1', 0, 12, 0, 12, 16);
        }

        // ---- Red ball ----
        {
            const canvas = document.createElement('canvas');
            canvas.width = 8;
            canvas.height = 8;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#2ecc40';
            ctx.fillRect(1, 1, 6, 6);
            ctx.fillStyle = '#4ade5c';
            ctx.fillRect(2, 2, 4, 3);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(3, 3, 2, 1);
            this.scene.textures.addCanvas('ball_red', canvas);
        }
    }

    generateThemedItems() {
        const h = this.toHex;

        const flag = document.createElement('canvas');
        flag.width = 6; flag.height = 16;
        const fctx = flag.getContext('2d');
        fctx.fillStyle = '#6b4226';
        fctx.fillRect(2, 0, 2, 16);
        fctx.fillStyle = '#e8a87c';
        fctx.fillRect(0, 0, 3, 2);
        fctx.fillRect(0, 3, 3, 2);
        fctx.fillRect(0, 6, 3, 2);
        fctx.fillRect(0, 9, 3, 2);
        this.scene.textures.addCanvas('flag_banner', flag);

        const statue = document.createElement('canvas');
        statue.width = 8; statue.height = 12;
        const sctx = statue.getContext('2d');
        sctx.fillStyle = '#8a8a8a';
        sctx.fillRect(2, 0, 4, 8);
        sctx.fillStyle = '#aaaaaa';
        sctx.fillRect(1, 2, 6, 4);
        sctx.fillStyle = '#6a6a6a';
        sctx.fillRect(3, 8, 2, 4);
        this.scene.textures.addCanvas('statue', statue);

        const lantern = document.createElement('canvas');
        lantern.width = 8; lantern.height = 10;
        const lctx = lantern.getContext('2d');
        lctx.fillStyle = '#cc4444';
        lctx.fillRect(1, 0, 6, 8);
        lctx.fillStyle = '#ff6666';
        lctx.fillRect(2, 1, 4, 6);
        lctx.fillStyle = '#ffd700';
        lctx.fillRect(3, 3, 2, 2);
        lctx.fillStyle = '#8a6a3a';
        lctx.fillRect(3, 8, 2, 2);
        this.scene.textures.addCanvas('lantern_asian', lantern);

        const checkered = document.createElement('canvas');
        checkered.width = 16; checkered.height = 16;
        const cctx = checkered.getContext('2d');
        for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
            cctx.fillStyle = (r + c) % 2 === 0 ? '#d44a4a' : '#f5f5dc';
            cctx.fillRect(c * 8, r * 8, 8, 8);
        }
        this.scene.textures.addCanvas('checkered_italian', checkered);

        const wine = document.createElement('canvas');
        wine.width = 6; wine.height = 10;
        const wctx = wine.getContext('2d');
        wctx.fillStyle = '#2a5a2a';
        wctx.fillRect(1, 0, 4, 8);
        wctx.fillStyle = '#3a3a3a';
        wctx.fillRect(2, 1, 2, 1);
        wctx.fillStyle = '#4a4a4a';
        wctx.fillRect(2, 8, 2, 2);
        this.scene.textures.addCanvas('wine_bottle', wine);

        const candle = document.createElement('canvas');
        candle.width = 4; candle.height = 8;
        const lctx2 = candle.getContext('2d');
        lctx2.fillStyle = '#f5f5dc';
        lctx2.fillRect(1, 0, 2, 5);
        lctx2.fillStyle = '#ffaa00';
        lctx2.fillRect(1, 0, 2, 1);
        lctx2.fillStyle = '#ff6600';
        lctx2.fillRect(2, -1, 1, 1);
        lctx2.fillStyle = '#8a6a3a';
        lctx2.fillRect(1, 5, 2, 3);
        this.scene.textures.addCanvas('candle', candle);

        const waitress = document.createElement('canvas');
        waitress.width = 12; waitress.height = 18;
        const wctx2 = waitress.getContext('2d');
        wctx2.fillStyle = '#fce4c8';
        wctx2.fillRect(3, 3, 6, 5);
        wctx2.fillRect(4, 0, 4, 4);
        wctx2.fillStyle = '#1a1a1a';
        wctx2.fillRect(3, 0, 6, 3);
        wctx2.fillStyle = '#1a1a2e';
        wctx2.fillRect(3, 7, 6, 5);
        wctx2.fillStyle = '#ffffff';
        wctx2.fillRect(1, 6, 3, 6);
        wctx2.fillStyle = '#3a3a5a';
        wctx2.fillRect(3, 12, 3, 4);
        wctx2.fillRect(6, 12, 3, 4);
        wctx2.fillStyle = '#2a2a3a';
        wctx2.fillRect(3, 15, 3, 1);
        wctx2.fillRect(6, 15, 3, 1);
        this.scene.textures.addCanvas('waitress', waitress);

        const pot = document.createElement('canvas');
        pot.width = 10; pot.height = 10;
        const pctx = pot.getContext('2d');
        pctx.fillStyle = '#5a5a5a';
        pctx.fillRect(1, 0, 8, 7);
        pctx.fillStyle = '#7a7a7a';
        pctx.fillRect(2, 1, 2, 3);
        pctx.fillRect(6, 1, 2, 3);
        pctx.fillStyle = '#4a4a4a';
        pctx.fillRect(0, 7, 10, 3);
        pctx.fillRect(1, 0, 2, 1);
        pctx.fillRect(7, 0, 2, 1);
        this.scene.textures.addCanvas('pot', pot);

        const fireFrame = document.createElement('canvas');
        fireFrame.width = 6; fireFrame.height = 8;
        const ffctx = fireFrame.getContext('2d');
        ffctx.fillStyle = '#ff4400';
        ffctx.fillRect(1, 0, 4, 6);
        ffctx.fillStyle = '#ffaa00';
        ffctx.fillRect(2, 0, 2, 4);
        ffctx.fillStyle = '#ffdd00';
        ffctx.fillRect(2, 0, 2, 2);
        this.scene.textures.addCanvas('fire', fireFrame);

        const rod = document.createElement('canvas');
        rod.width = 24; rod.height = 4;
        const rctx = rod.getContext('2d');
        rctx.strokeStyle = '#8a6a4a';
        rctx.lineWidth = 1;
        rctx.beginPath();
        rctx.moveTo(0, 2);
        rctx.lineTo(18, 2);
        rctx.stroke();
        rctx.strokeStyle = '#555';
        rctx.lineWidth = 0.5;
        rctx.beginPath();
        rctx.moveTo(18, 2);
        rctx.lineTo(22, 0);
        rctx.stroke();
        this.scene.textures.addCanvas('fishing_rod', rod);
    }

    generateHeart() {
        // Cute heart shape, 12×12 canvas
        const canvas = document.createElement('canvas');
        canvas.width = 12;
        canvas.height = 12;
        const ctx = canvas.getContext('2d');
        // heart color: pink/red #ff6b6b
        ctx.fillStyle = '#ff6b6b';
        ctx.beginPath();
        const cx = 6, cy = 6;
        // bezier heart curve
        ctx.moveTo(cx, cy + 2);
        ctx.bezierCurveTo(cx - 5, cy - 2, cx - 5, cy - 5, cx - 2, cy - 5);
        ctx.bezierCurveTo(cx, cy - 5, cx, cy - 3, cx, cy - 3);
        ctx.bezierCurveTo(cx, cy - 3, cx, cy - 5, cx + 2, cy - 5);
        ctx.bezierCurveTo(cx + 5, cy - 5, cx + 5, cy - 2, cx, cy + 2);
        ctx.fill();
        // highlight
        ctx.fillStyle = '#ff8fa3';
        ctx.fillRect(2, 2, 2, 2);
        this.scene.textures.addCanvas('heart', canvas);
    }

    generateParticleStar() {
        // 4-point star / diamond, 6×6, white semi-transparent
        const canvas = document.createElement('canvas');
        canvas.width = 6;
        canvas.height = 6;
        const ctx = canvas.getContext('2d');
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(3, 0); // top
        ctx.lineTo(4, 2);
        ctx.lineTo(6, 3); // right
        ctx.lineTo(4, 4);
        ctx.lineTo(3, 6); // bottom
        ctx.lineTo(2, 4);
        ctx.lineTo(0, 3); // left
        ctx.lineTo(2, 2);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        this.scene.textures.addCanvas('particle_star', canvas);
    }

    generateParticleConfetti() {
        // 5 color variants: pink, peach, gold, lavender, cream
        const colors = ['#ff8fa3', '#ffd6a5', '#fdffb6', '#c8b8db', '#f5f0e8'];
        colors.forEach((color, i) => {
            const canvas = document.createElement('canvas');
            canvas.width = 3;
            canvas.height = 3;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 3, 3);
            this.scene.textures.addCanvas(`particle_confetti_${i}`, canvas);
        });
    }

    generateVignetteTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = GAME_WIDTH || 480;
        canvas.height = GAME_HEIGHT || 320;
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
        gradient.addColorStop(0, 'rgba(0,0,0,0)');
        gradient.addColorStop(0.4, 'rgba(0,0,0,0)');
        gradient.addColorStop(0.7, 'rgba(0,0,0,0.5)');
        gradient.addColorStop(1, 'rgba(0,0,0,0.9)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);
        this.scene.textures.addCanvas('vignette_overlay', canvas);
    }

    generateGlowTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        const cx = 32, cy = 32;
        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 32);
        gradient.addColorStop(0, 'rgba(255,220,100,0.6)');
        gradient.addColorStop(0.3, 'rgba(255,200,80,0.3)');
        gradient.addColorStop(0.7, 'rgba(255,180,50,0.1)');
        gradient.addColorStop(1, 'rgba(255,160,30,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 64, 64);
        this.scene.textures.addCanvas('glow_soft', canvas);
    }

    generateWaterShimmer() {
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 8;
        const ctx = canvas.getContext('2d');
        const gradient = ctx.createLinearGradient(0, 0, 32, 0);
        gradient.addColorStop(0, 'rgba(180,220,255,0)');
        gradient.addColorStop(0.3, 'rgba(200,230,255,0.5)');
        gradient.addColorStop(0.5, 'rgba(220,240,255,0.7)');
        gradient.addColorStop(0.7, 'rgba(200,230,255,0.5)');
        gradient.addColorStop(1, 'rgba(180,220,255,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 32, 8);
        // Small sparkle dots
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.fillRect(8, 3, 1, 1);
        ctx.fillRect(20, 5, 1, 1);
        this.scene.textures.addCanvas('water_shimmer', canvas);
    }

    generateParticleDust() {
        const canvas = document.createElement('canvas');
        canvas.width = 2;
        canvas.height = 2;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fillRect(0, 0, 2, 2);
        this.scene.textures.addCanvas('particle_dust', canvas);
    }

    generateFinaleBackground() {
        // Romantic gradient: dark blue → deep purple → soft crimson/burgundy (top to bottom)
        const canvas = document.createElement('canvas');
        canvas.width = GAME_WIDTH || 480;
        canvas.height = GAME_HEIGHT || 320;
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;

        const gradient = ctx.createLinearGradient(0, 0, 0, h);
        gradient.addColorStop(0, '#0a0a1e');    // dark blue at top
        gradient.addColorStop(0.45, '#1a0a2e'); // deep purple in middle
        gradient.addColorStop(1, '#2e0a1a');    // soft crimson/burgundy at bottom
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);

        this.scene.textures.addCanvas('finale_bg', canvas);
    }
}
