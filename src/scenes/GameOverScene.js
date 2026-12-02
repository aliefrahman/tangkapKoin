import Phaser from 'phaser';
import { sfx } from '../utils/sfx.js';
import Starfield from '../utils/starfield.js';

export default class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }

    init(data) {
        this.finalScore = data.finalScore || 0;
        this.maxCombo = data.maxCombo || 0;
    }

    create() {
        // Latar bintang bergerak pelan agar transisi dari PlayScene menyatu
        this.starfield = new Starfield(this, 75);

        const prevHighScore = parseInt(localStorage.getItem('tangkap_koin_highscore'), 10) || 0;
        const isNewRecord = this.finalScore > prevHighScore;
        const bestScore = isNewRecord ? this.finalScore : prevHighScore;

        if (isNewRecord) {
            localStorage.setItem('tangkap_koin_highscore', bestScore.toString());
            sfx.newRecord();
        }

        // Kartu panel utama (slate-800/75)
        const card = this.add.graphics();
        const borderColor = isNewRecord ? 0x34d399 : 0xf43f5e;
        card.fillStyle(0x1e293b, 0.78);
        card.lineStyle(1.5, borderColor, 0.45);
        card.fillRoundedRect(170, 74, 460, 452, 24);
        card.strokeRoundedRect(170, 74, 460, 452, 24);

        // Label status misi
        this.add.text(400, 118, isNewRecord ? 'PENCAPAIAN TERTINGGI' : 'MISI BERAKHIR', {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '13px',
            fontStyle: 'bold',
            color: isNewRecord ? '#34d399' : '#fb7185'
        }).setOrigin(0.5);

        // Judul Game Over
        this.add.text(400, 158, 'GAME OVER', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '40px',
            fontStyle: '800',
            color: '#f8fafc'
        }).setOrigin(0.5);

        // Kotak ringkasan skor & statistik (slate-900/75)
        const scoreBox = this.add.graphics();
        scoreBox.fillStyle(0x0f172a, 0.75);
        scoreBox.lineStyle(1, 0x334155, 0.85);
        scoreBox.fillRoundedRect(215, 198, 370, 146, 16);
        scoreBox.strokeRoundedRect(215, 198, 370, 146, 16);

        // Garis pemisah horizontal dan vertikal di dalam kotak statistik
        scoreBox.lineStyle(1, 0x334155, 0.65);
        scoreBox.lineBetween(235, 286, 565, 286);
        scoreBox.lineBetween(400, 294, 400, 336);

        if (isNewRecord) {
            this.add.text(400, 218, '★ REKOR BARU ★', {
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '12px',
                fontStyle: 'bold',
                color: '#34d399'
            }).setOrigin(0.5);
        }

        // Angka Skor Akhir
        this.add.text(400, isNewRecord ? 252 : 244, `${this.finalScore}`, {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '38px',
            fontStyle: 'bold',
            color: '#f8fafc'
        }).setOrigin(0.5);

        // Kolom Kiri: Skor Tertinggi
        this.add.text(312, 302, 'TERBAIK', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '10px',
            fontStyle: '700',
            color: '#94a3b8'
        }).setOrigin(0.5);

        this.add.text(312, 322, `${bestScore}`, {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '17px',
            fontStyle: 'bold',
            color: '#fbbf24'
        }).setOrigin(0.5);

        // Kolom Kanan: Max Combo Sesi Ini
        this.add.text(488, 302, 'MAX COMBO', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '10px',
            fontStyle: '700',
            color: '#94a3b8'
        }).setOrigin(0.5);

        this.add.text(488, 322, `${this.maxCombo}x`, {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '17px',
            fontStyle: 'bold',
            color: '#38bdf8'
        }).setOrigin(0.5);

        // Tombol 1: Main Lagi
        this.createRoundedButton(400, 392, 260, 50, 'MAIN LAGI', 0x059669, 0x10b981, () => {
            sfx.click();
            this.scene.start('PlayScene');
        });

        // Tombol 2: Kembali ke Menu
        this.createRoundedButton(400, 456, 260, 46, 'KEMBALI KE MENU', 0x334155, 0x475569, () => {
            sfx.click();
            this.scene.start('MenuScene');
        });
    }

    update(time, delta) {
        this.starfield.update(time, delta, 0.4);
    }

    createRoundedButton(x, y, width, height, label, defaultColor, hoverColor, onClick) {
        const bg = this.add.graphics();
        const draw = (color) => {
            bg.clear();
            bg.fillStyle(color, 1);
            bg.fillRoundedRect(x - width / 2, y - height / 2, width, height, 14);
        };
        draw(defaultColor);

        const zone = this.add.zone(x, y, width, height)
            .setInteractive({ useHandCursor: true });

        this.add.text(x, y, label, {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '16px',
            fontStyle: '700',
            color: '#ffffff'
        }).setOrigin(0.5);

        zone.on('pointerover', () => draw(hoverColor));
        zone.on('pointerout', () => draw(defaultColor));
        zone.on('pointerdown', onClick);
    }
}