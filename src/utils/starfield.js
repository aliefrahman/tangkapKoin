import Phaser from 'phaser';

export default class Starfield {
    constructor(scene, count = 90) {
        this.scene = scene;
        this.stars = [];
        this.width = scene.scale.width;
        this.height = scene.scale.height;

        const layers = [
            { radius: 1.0, speed: 28, alpha: 0.35, colors: [0x94a3b8] },
            { radius: 1.6, speed: 68, alpha: 0.65, colors: [0xe2e8f0, 0xbae6fd] },
            { radius: 2.3, speed: 130, alpha: 0.9, colors: [0xf8fafc, 0x38bdf8] }
        ];

        for (let i = 0; i < count; i++) {
            const ratio = i / count;
            const layerIndex = ratio < 0.5 ? 0 : ratio < 0.82 ? 1 : 2;
            const cfg = layers[layerIndex];

            const x = Phaser.Math.Between(0, this.width);
            const y = Phaser.Math.Between(0, this.height);
            const color = Phaser.Utils.Array.GetRandom(cfg.colors);

            const dot = scene.add.circle(x, y, cfg.radius, color, cfg.alpha)
                .setDepth(-5);

            this.stars.push({
                dot,
                speed: cfg.speed * Phaser.Math.FloatBetween(0.85, 1.15),
                baseAlpha: cfg.alpha,
                twinkle: layerIndex > 0,
                phase: Phaser.Math.FloatBetween(0, Math.PI * 2)
            });
        }
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
        for (let i = 0; i < this.stars.length; i++) {
            this.stars[i].dot.setPosition(
                Phaser.Math.Between(0, width),
                Phaser.Math.Between(0, height)
            );
        }
    }

    update(time, delta, speedMultiplier = 1) {
        const dt = delta / 1000;

        for (let i = 0; i < this.stars.length; i++) {
            const star = this.stars[i];
            star.dot.y += star.speed * speedMultiplier * dt;

            if (star.dot.y > this.height + 8) {
                star.dot.y = -8;
                star.dot.x = Phaser.Math.Between(0, this.width);
            }

            if (star.twinkle) {
                const pulse = Math.sin(time * 0.0035 + star.phase) * 0.2;
                star.dot.setAlpha(Phaser.Math.Clamp(star.baseAlpha + pulse, 0.15, 1));
            }
        }
    }
}