import Phaser from 'phaser';
import { sfx } from '../utils/sfx.js';
import Starfield from '../utils/starfield.js';

export default class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        // Latar belakang bintang bergerak
        this.starfield = new Starfield(this, 85);

        const highScore = parseInt(localStorage.getItem('tangkap_koin_highscore'), 10) || 0;

        // Kartu panel utama (slate-800/72 dengan border sky-400/35)
        const card = this.add.graphics();
        card.fillStyle(0x1e293b, 0.72);
        card.lineStyle(1.5, 0x38bdf8, 0.35);
        card.fillRoundedRect(170, 105, 460, 390, 24);
        card.strokeRoundedRect(170, 105, 460, 390, 24);

        this.add.text(400, 155, 'MISI LUAR ANGKASA', {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '13px',
            fontStyle: 'bold',
            color: '#38bdf8'
        }).setOrigin(0.5);

        this.add.text(400, 200, 'TANGKAP KOIN', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '42px',
            fontStyle: '800',
            color: '#f8fafc'
        }).setOrigin(0.5);

        this.add.text(400, 262, `Skor Tertinggi: ${highScore}`, {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '18px',
            fontStyle: '600',
            color: '#fbbf24'
        }).setOrigin(0.5);

        const btnBg = this.add.graphics();
        const drawButton = (color) => {
            btnBg.clear();
            btnBg.fillStyle(color, 1);
            btnBg.fillRoundedRect(275, 325, 250, 54, 14);
        };
        drawButton(0x0284c7);

        const startZone = this.add.zone(400, 352, 250, 54)
            .setInteractive({ useHandCursor: true });

        this.add.text(400, 352, 'MULAI BERMAIN', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '18px',
            fontStyle: '700',
            color: '#ffffff'
        }).setOrigin(0.5);

        startZone.on('pointerover', () => drawButton(0x0ea5e9));
        startZone.on('pointerout', () => drawButton(0x0284c7));
        startZone.on('pointerdown', () => {
            sfx.click();
            this.scene.start('PlayScene');
        });

        this.add.text(400, 435, 'Koin Emas (+10)  •  Perisai (Kebal 1x)  •  Magnet (6 Detik)', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '13px',
            color: '#94a3b8'
        }).setOrigin(0.5);
    }

    update(time, delta) {
        this.starfield.update(time, delta, 0.75);
    }
}