import Phaser from 'phaser';

export default class Starfield {
    constructor(scene, count = 90) {
        this.scene = scene;
        this.stars = [];

        // 3 lapisan kedalaman: jauh (lambat/redup), menengah, dan dekat (cepat/terang)
        const layers = [
            { radius: 1.0, speed: 28, alpha: 0.35, colors: [0x94a3b8] },
            { radius: 1.6, speed: 68, alpha: 0.65, colors: [0xe2e8f0, 0xbae6fd] },
            { radius: 2.3, speed: 130, alpha: 0.9, colors: [0xf8fafc, 0x38bdf8] }
        ];

        for (let i = 0; i < count; i++) {
            const ratio = i / count;
            const layerIndex = ratio < 0.5 ? 0 : ratio < 0.82 ? 1 : 2;
            const cfg = layers[layerIndex];

            const x = Phaser.Math.Between(0, 800);
            const y = Phaser.Math.Between(0, 600);
            const color = Phaser.Utils.Array.GetRandom(cfg.colors);

            // setDepth(-5) memastikan seluruh bintang berada di lapisan paling belakang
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

    update(time, delta, speedMultiplier = 1) {
        const dt = delta / 1000;

        for (let i = 0; i < this.stars.length; i++) {
            const star = this.stars[i];
            star.dot.y += star.speed * speedMultiplier * dt;

            // Kembalikan bintang ke atas layar setelah melewati batas bawah
            if (star.dot.y > 608) {
                star.dot.y = -8;
                star.dot.x = Phaser.Math.Between(0, 800);
            }

            // Efek kelap-kelip halus untuk lapisan menengah dan dekat
            if (star.twinkle) {
                const pulse = Math.sin(time * 0.0035 + star.phase) * 0.2;
                star.dot.setAlpha(Phaser.Math.Clamp(star.baseAlpha + pulse, 0.15, 1));
            }
        }
    }
}