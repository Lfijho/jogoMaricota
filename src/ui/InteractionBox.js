import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';

const PANEL_W = GAME_WIDTH - 24;   // 456
const PANEL_H = 80;
const PANEL_X = GAME_WIDTH / 2;
const PANEL_Y = GAME_HEIGHT - 52;

const AVATAR_X = -200;   // relative to container center
const AVATAR_Y = -8;
const TEXT_X = -165;     // relative to container center
const TEXT_Y = -16;
const TEXT_MAX_W = 420;
const PROMPT_X = 210;    // relative to container center
const PROMPT_Y = 20;

const CHAR_DELAY = 18;
const PUNCT_DELAY = 40;   // extra after .,!?,
const NEWLINE_DELAY = 200;

export class InteractionBox {
    constructor(scene) {
        this.scene = scene;
        this.container = null;
        this._showing = false;
        this._typing = false;
        this._pages = [];
        this._pageIndex = 0;
        this._charIndex = 0;
        this._typeTimer = null;
        this._promptTween = null;
        this._listeners = [];
        this._audioManager = scene.game.registry.get('audioManager') || null;

        this._onEnterKey = () => this._handleInput();
        this._onSpaceKey = () => this._handleInput();
        this._onPointer = () => this._handleInput();

        scene.input.keyboard.on('keydown-ENTER', this._onEnterKey);
        scene.input.keyboard.on('keydown-SPACE', this._onSpaceKey);
        scene.input.on('pointerdown', this._onPointer);

        this._listeners.push(
            { emitter: scene.input.keyboard, event: 'keydown-ENTER', fn: this._onEnterKey },
            { emitter: scene.input.keyboard, event: 'keydown-SPACE', fn: this._onSpaceKey },
            { emitter: scene.input, event: 'pointerdown', fn: this._onPointer },
        );
    }

    /**
     * @param {string|string[]} pages
     * @param {{ speaker?: string, speakerColor?: string }} [options]
     */
    show(pages, options = {}) {
        if (this.container) this.hideImmediate();

        this._pages = Array.isArray(pages) ? pages : [pages];
        this._pageIndex = 0;
        this._showing = true;
        this._typing = false;

        const { speaker, speakerColor } = options;

        this.container = this.scene.add.container(0, 0);
        this.container.setScrollFactor(0);
        this.container.setDepth(200);
        this.container.setAlpha(0);

        // Measure how tall the text will be and grow panel accordingly
        const measureText = this.scene.add.text(0, 0, this._pages[0], {
            fontFamily: 'monospace',
            fontSize: '11px',
            color: '#e8d5c0',
            lineSpacing: 4,
            wordWrap: { width: TEXT_MAX_W },
        });
        const textHeight = measureText.height;
        measureText.destroy();

        // Dynamic height: enough for text + 28px vertical padding, clamped 80..130
        const panelH = Phaser.Math.Clamp(textHeight + 28, 80, 130);

        // Panel background
        const bg = this.scene.add.graphics();
        bg.fillStyle(0x000000, 0.75);
        bg.fillRoundedRect(
            PANEL_X - PANEL_W / 2,
            PANEL_Y - panelH / 2,
            PANEL_W,
            panelH,
            4
        );

        // Top hairline border
        bg.lineStyle(2, 0xe8a87c, 1.0);
        bg.beginPath();
        bg.moveTo(PANEL_X - PANEL_W / 2 + 4, PANEL_Y - panelH / 2 + 1);
        bg.lineTo(PANEL_X + PANEL_W / 2 - 4, PANEL_Y - panelH / 2 + 1);
        bg.strokePath();

        this.container.add(bg);

        // Avatar circle
        if (speakerColor) {
            const avatarX = PANEL_X + AVATAR_X;
            const avatarY = PANEL_Y + AVATAR_Y;
            const avatar = this.scene.add.graphics();
            avatar.fillStyle(Phaser.Display.Color.HexStringToColor(speakerColor).color, 1.0);
            avatar.fillCircle(avatarX, avatarY, 16);
            avatar.lineStyle(1.5, 0xffffff, 0.3);
            avatar.strokeCircle(avatarX, avatarY, 16);
            this.container.add(avatar);

            if (speaker) {
                const label = this.scene.add.text(avatarX, avatarY + 20, speaker, {
                    fontFamily: 'monospace',
                    fontSize: '8px',
                    color: '#aaaaaa',
                });
                label.setOrigin(0.5, 0);
                this.container.add(label);
            }
        }

        // Text object (will be updated during typewriter)
        const textObj = this.scene.add.text(PANEL_X + TEXT_X, PANEL_Y - panelH / 2 + 16, '', {
            fontFamily: 'monospace',
            fontSize: '11px',
            color: '#e8d5c0',
            lineSpacing: 4,
            wordWrap: { width: TEXT_MAX_W },
        });
        textObj.setOrigin(0, 0);
        this.container.add(textObj);
        this._textObj = textObj;

        // Blink prompt (hidden initially)
        this._prompt = this.scene.add.text(PANEL_X + PROMPT_X, PANEL_Y + panelH / 2 - 12, '▼', {
            fontFamily: 'monospace',
            fontSize: '10px',
            color: '#e8a87c',
        });
        this._prompt.setOrigin(0.5, 0.5);
        this._prompt.setAlpha(0);
        this.container.add(this._prompt);

        // Fade in
        this.scene.tweens.add({
            targets: this.container,
            alpha: 1,
            duration: 200,
            ease: 'Sine.easeOut',
        });

        this._startTyping();
    }

    _startTyping() {
        this._typing = true;
        this._charIndex = 0;
        this._typeNext();
    }

    _typeNext() {
        const page = this._pages[this._pageIndex];
        if (this._charIndex >= page.length) {
            this._typing = false;
            this._showPrompt();
            return;
        }

        const ch = page[this._charIndex];
        const revealed = page.substring(0, this._charIndex + 1);
        this._textObj.setText(revealed);
        this._charIndex++;

        // Play typing sound for non-space, non-newline
        if (ch !== ' ' && ch !== '\n' && this._audioManager) {
            this._audioManager.playTyping();
        }

        let delay = CHAR_DELAY;
        if ('.,!?;'.includes(ch)) delay += PUNCT_DELAY;
        else if (ch === '\n') delay += NEWLINE_DELAY;

        this._typeTimer = this.scene.time.delayedCall(delay, () => this._typeNext());
    }

    _skipTyping() {
        if (this._typeTimer) {
            this._typeTimer.remove(false);
            this._typeTimer = null;
        }
        const page = this._pages[this._pageIndex];
        this._textObj.setText(page);
        this._typing = false;
        this._showPrompt();
    }

    _showPrompt() {
        if (this._promptTween) this._promptTween.stop();
        this._prompt.setAlpha(1);
        this._promptTween = this.scene.tweens.add({
            targets: this._prompt,
            alpha: 0.2,
            duration: 500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });
    }

    _hidePrompt() {
        if (this._promptTween) {
            this._promptTween.stop();
            this._promptTween = null;
        }
        if (this._prompt) this._prompt.setAlpha(0);
    }

    _advancePage() {
        this._hidePrompt();
        this._pageIndex++;

        if (this._pageIndex >= this._pages.length) {
            this._finalizeHide();
            return;
        }

        // Brief flash/fade between pages
        this._textObj.setAlpha(0);
        this.scene.tweens.add({
            targets: this._textObj,
            alpha: 1,
            duration: 50,
            onComplete: () => this._startTyping(),
        });
    }

    _finalizeHide() {
        this._showing = false;
        this._pages = [];
        this._pageIndex = 0;

        if (!this.container || !this.container.scene) return;
        const c = this.container;
        this.container = null;
        this.scene.tweens.add({
            targets: c,
            alpha: 0,
            duration: 200,
            ease: 'Sine.easeIn',
            onComplete: () => { if (c && c.scene) c.destroy(); },
        });
    }

    _handleInput() {
        if (!this._showing) return;

        if (this._typing) {
            this._skipTyping();
        } else {
            this._advancePage();
        }
    }

    hide() {
        if (this.container) this._finalizeHide();
    }

    hideImmediate() {
        this._showing = false;
        this._typing = false;
        if (this._typeTimer) {
            this._typeTimer.remove(false);
            this._typeTimer = null;
        }
        this._hidePrompt();
        if (this.container) {
            this.container.destroy();
            this.container = null;
        }
    }

    isShowing() {
        return this._showing;
    }

    isTyping() {
        return this._typing;
    }

    destroy() {
        this.hideImmediate();
        // Clean up input listeners
        this._listeners.forEach(({ emitter, event, fn }) => {
            emitter.off(event, fn);
        });
        this._listeners = [];
    }
}