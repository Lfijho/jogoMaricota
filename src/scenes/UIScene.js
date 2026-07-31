export class UIScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UIScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');
        this.saveManager = this.game.registry.get('saveManager');

        // Heart counter — top-left
        this.heartCounter = this.add.text(
            4, 4,
            '', {
                fontFamily: 'monospace',
                fontSize: '10px',
                color: '#ff8fa3',
            }
        );
        this.heartCounter.setOrigin(0, 0);
        this.heartCounter.setScrollFactor(0);
        this.heartCounter.setDepth(300);

        // Location visit counter — top-right
        this.counter = this.add.text(
            470, 6,
            '', {
                fontFamily: 'monospace',
                fontSize: '8px',
                color: '#5c5c7a',
            }
        );
        this.counter.setOrigin(1, 0);
        this.counter.setScrollFactor(0);
        this.counter.setDepth(300);

        this.updateCounter();
        this.updateHeartCounter();

        // Listen for heart collection events
        this.game.events.on('heartsUpdated', () => this.updateHeartCounter(), this);
    }

    update(time, delta) {
        this.updateCounter();
    }

    updateCounter() {
        if (this.saveManager && this.counter) {
            const count = this.saveManager.getCount();
            const total = this.saveManager.getTotal();
            this.counter.setText(`${count}/${total}`);
        }
    }

    updateHeartCounter() {
        if (!this.saveManager || !this.heartCounter) return;
        const count = this.saveManager.getHeartsCount();
        const total = this.saveManager.getTotalHearts();
        this.heartCounter.setText(`\u2665 ${count}/${total}`);
    }
}
