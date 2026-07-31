export class InputManager {
    constructor(scene) {
        this.scene = scene;
        this.keys = {};
        this.isMobile = !scene.sys.game.device.os.desktop;
        this.joystickActive = false;
        this.joystickVector = { x: 0, y: 0 };
        this.interactPressed = false;
        this.interactJustPressed = false;
        this.setupKeyboard();
        if (this.isMobile) {
            this.setupTouch();
        }
    }

    setupKeyboard() {
        const keyNames = ['W', 'A', 'S', 'D', 'UP', 'DOWN', 'LEFT', 'RIGHT', 'ENTER', 'SPACE'];
        keyNames.forEach((name) => {
            this.keys[name] = this.scene.input.keyboard.addKey(
                Phaser.Input.Keyboard.KeyCodes[name]
            );
        });
    }

    setupTouch() {
        this.joystickBase = this.scene.add.circle(60, 260, 30, 0x3a3a5a, 0.4);
        this.joystickBase.setScrollFactor(0);
        this.joystickBase.setDepth(100);
        this.joystickThumb = this.scene.add.circle(60, 260, 15, 0x5a5a7a, 0.6);
        this.joystickThumb.setScrollFactor(0);
        this.joystickThumb.setDepth(101);

        this.interactBtn = this.scene.add.circle(420, 260, 22, 0x3a3a5a, 0.4);
        this.interactBtn.setScrollFactor(0);
        this.interactBtn.setDepth(100);
        this.interactLabel = this.scene.add.text(420, 262, '●', {
            fontSize: '10px',
            color: '#e8a87c',
        });
        this.interactLabel.setOrigin(0.5);
        this.interactLabel.setScrollFactor(0);
        this.interactLabel.setDepth(101);

        this.scene.input.on('pointerdown', (pointer) => {
            const dx = pointer.x - 60;
            const dy = pointer.y - 260;
            if (Math.sqrt(dx * dx + dy * dy) < 50) {
                this.joystickActive = true;
                this.updateJoystick(pointer);
            }

            const bdx = pointer.x - 420;
            const bdy = pointer.y - 260;
            if (Math.sqrt(bdx * bdx + bdy * bdy) < 30) {
                this.interactJustPressed = true;
                this.interactPressed = true;
            }
        });

        this.scene.input.on('pointermove', (pointer) => {
            if (this.joystickActive) {
                this.updateJoystick(pointer);
            }
        });

        this.scene.input.on('pointerup', () => {
            this.joystickActive = false;
            this.joystickVector = { x: 0, y: 0 };
            this.joystickThumb.setPosition(60, 260);
            this.interactPressed = false;
        });
    }

    updateJoystick(pointer) {
        const dx = pointer.x - 60;
        const dy = pointer.y - 260;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 25;
        const clampedDist = Math.min(dist, maxDist);
        const angle = Math.atan2(dy, dx);
        const jx = 60 + Math.cos(angle) * clampedDist;
        const jy = 260 + Math.sin(angle) * clampedDist;
        this.joystickThumb.setPosition(jx, jy);
        this.joystickVector = {
            x: (clampedDist / maxDist) * Math.cos(angle),
            y: (clampedDist / maxDist) * Math.sin(angle),
        };
    }

    getDirection() {
        let dx = 0;
        let dy = 0;

        if (this.isKeyDown('W') || this.isKeyDown('UP')) dy -= 1;
        if (this.isKeyDown('S') || this.isKeyDown('DOWN')) dy += 1;
        if (this.isKeyDown('A') || this.isKeyDown('LEFT')) dx -= 1;
        if (this.isKeyDown('D') || this.isKeyDown('RIGHT')) dx += 1;

        if (this.joystickActive) {
            dx = this.joystickVector.x;
            dy = this.joystickVector.y;
        }

        const len = Math.sqrt(dx * dx + dy * dy);
        if (len > 0) {
            dx /= len;
            dy /= len;
        }

        return { x: dx, y: dy };
    }

    isInteracting() {
        const kb = this.isKeyJustDown('ENTER') || this.isKeyJustDown('SPACE');
        const touch = this.interactJustPressed;
        if (this.interactJustPressed) {
            this.interactJustPressed = false;
        }
        const result = kb || touch;
        return result;
    }

    isKeyDown(key) {
        return this.keys[key] && this.keys[key].isDown;
    }

    isKeyJustDown(key) {
        return this.keys[key] && Phaser.Input.Keyboard.JustDown(this.keys[key]);
    }

    destroy() {
        if (this.joystickBase) this.joystickBase.destroy();
        if (this.joystickThumb) this.joystickThumb.destroy();
        if (this.interactBtn) this.interactBtn.destroy();
        if (this.interactLabel) this.interactLabel.destroy();
    }
}
