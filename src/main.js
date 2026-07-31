import { GAME_WIDTH, GAME_HEIGHT } from './config/constants.js';
import { AudioManager } from './systems/AudioManager.js';
import { SaveManager } from './systems/SaveManager.js';
import { BootScene } from './scenes/BootScene.js';
import { PreloadScene } from './scenes/PreloadScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { CityScene } from './scenes/CityScene.js';
import { InteriorScene } from './scenes/InteriorScene.js';
import { UIScene } from './scenes/UIScene.js';
import { FinalScene } from './scenes/FinalScene.js';

const audioManager = new AudioManager();
const saveManager = new SaveManager();
saveManager.load();

const config = {
    type: Phaser.AUTO,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    parent: 'game-container',
    pixelArt: true,
    roundPixels: true,
    backgroundColor: '#0a0a14',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false,
        },
    },
    scene: [
        BootScene,
        PreloadScene,
        MenuScene,
        CityScene,
        InteriorScene,
        UIScene,
        FinalScene,
    ],
    input: {
        activePointers: 3,
    },
    render: {
        antialias: false,
        pixelArt: true,
        roundPixels: true,
    },
    audio: {
        noAudio: true,
    },
};

const game = new Phaser.Game(config);

game.registry.set('audioManager', audioManager);
game.registry.set('saveManager', saveManager);

document.addEventListener('click', () => {
    if (audioManager.ctx && audioManager.ctx.state === 'suspended') {
        audioManager.ctx.resume();
    }
}, { once: true });
