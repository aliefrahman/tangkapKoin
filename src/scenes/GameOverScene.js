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
        this.starfield = new Starfield(this, 75);
        this.uiGroup = this.add.group();

        const prevHighScore = parseInt(localStorage.getItem('tangkap_koin_highscore'), 10) || 0;
        this.isNewRecord = this.finalScore > prevHighScore;
        this.bestScore = this.isNewRecord ? this.finalScore : prevHighScore;

        if (this.isNewRecord) {
            localStorage.setItem('tangkap_koin_highscore', this.bestScore.toString());
            sfx.newRecord();
        }

        this.renderUI();

        this.scale.on('resize', this.handleResize, this);
        this.events.once('shutdown', () => {
            this.scale.off('resize', this.handleResize, this);
        });
    }

    handleResize(gameSize) {
        if (!this.scene.isActive()) return;
        this.starfield.resize(gameSize.width, gameSize.height);
        this.renderUI();
    }

    renderUI() {
        this.uiGroup.clear(true, true);

        const width = this.scale.width;
        const height = this.scale.height;
        const cx = width / 2;
        const cy = height / 2;

        const device = this.registry.get('device') || { mode: 'desktop', cardMaxWidth: 460 };
        const isMobile = device.mode === 'mobile';
        const cardW = Math.min(width - 32, device.cardMaxWidth);
        const cardH = isMobile ? 426 : 452;
        const cardX = cx - cardW / 2;
        const cardY = cy - cardH / 2;

        const card = this.add.graphics();
        const borderColor = this.isNewRecord ? 0x34d399 : 0xf43f5e;
        card.fillStyle(0x1e293b, 0.82);
        card.lineStyle(1.5, borderColor, 0.48);
        card.fillRoundedRect(cardX, cardY, cardW, cardH, 24);
        card.strokeRoundedRect(cardX, cardY, cardW, cardH, 24);
        this.uiGroup.add(card);

        this.uiGroup.add(this.add.text(cx, cardY + 40, this.isNewRecord ? 'PENCAPAIAN TERTINGGI' : 'MISI BERAKHIR', {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: isMobile ? '11px' : '13px',
            fontStyle: 'bold',
            color: this.isNewRecord ? '#34d399' : '#fb7185'
        }).setOrigin(0.5));

        this.uiGroup.add(this.add.text(cx, cardY + 78, 'GAME OVER', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: isMobile ? '32px' : '40px',
            fontStyle: '800',
            color: '#f8fafc'
        }).setOrigin(0.5));

        // Kotak ringkasan skor & statistik
        const boxW = cardW - (isMobile ? 44 : 80);
        const boxH = 144;
        const boxX = cx - boxW / 2;
        const boxY = cardY + 114;

        const scoreBox = this.add.graphics();
        scoreBox.fillStyle(0x0f172a, 0.78);
        scoreBox.lineStyle(1, 0x334155, 0.85);
        scoreBox.fillRoundedRect(boxX, boxY, boxW, boxH, 16);
        scoreBox.strokeRoundedRect(boxX, boxY, boxW, boxH, 16);

        scoreBox.lineStyle(1, 0x334155, 0.65);
        scoreBox.lineBetween(boxX + 16, boxY + 86, boxX + boxW - 16, boxY + 86);
        scoreBox.lineBetween(cx, boxY + 94, cx, boxY + boxH - 10);
        this.uiGroup.add(scoreBox);

        if (this.isNewRecord) {
            this.uiGroup.add(this.add.text(cx, boxY + 18, '★ REKOR BARU ★', {
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '11px',
                fontStyle: 'bold',
                color: '#34d399'
            }).setOrigin(0.5));
        }

        this.uiGroup.add(this.add.text(cx, boxY + (this.isNewRecord ? 52 : 44), `${this.finalScore}`, {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: isMobile ? '34px' : '38px',
            fontStyle: 'bold',
            color: '#f8fafc'
        }).setOrigin(0.5));

        const colOffset = boxW * 0.25;

        this.uiGroup.add(this.add.text(cx - colOffset, boxY + 102, 'TERBAIK', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '10px',
            fontStyle: '700',
            color: '#94a3b8'
        }).setOrigin(0.5));

        this.uiGroup.add(this.add.text(cx - colOffset, boxY + 122, `${this.bestScore}`, {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '16px',
            fontStyle: 'bold',
            color: '#fbbf24'
        }).setOrigin(0.5));

        this.uiGroup.add(this.add.text(cx + colOffset, boxY + 102, 'MAX COMBO', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '10px',
            fontStyle: '700',
            color: '#94a3b8'
        }).setOrigin(0.5));

        this.uiGroup.add(this.add.text(cx + colOffset, boxY + 122, `${this.maxCombo}x`, {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '16px',
            fontStyle: 'bold',
            color: '#38bdf8'
        }).setOrigin(0.5));

        const btnW = Math.min(cardW - 56, 260);
        const btn1Y = boxY + boxH + 46;
        const btn2Y = btn1Y + 58;

        this.createRoundedButton(cx, btn1Y, btnW, 48, 'MAIN LAGI', 0x059669, 0x10b981, () => {
            sfx.click();
            this.scene.start('PlayScene');
        });

        this.createRoundedButton(cx, btn2Y, btnW, 44, 'KEMBALI KE MENU', 0x334155, 0x475569, () => {
            sfx.click();
            this.scene.start('MenuScene');
        });
    }

    update(time, delta) {
        this.starfield.update(time, delta, 0.4);
    }

    createRoundedButton(x, y, width, height, label, defaultColor, hoverColor, onClick) {
        const bg = this.add.graphics();
        this.uiGroup.add(bg);

        const draw = (color) => {
            bg.clear();
            bg.fillStyle(color, 1);
            bg.fillRoundedRect(x - width / 2, y - height / 2, width, height, 14);
        };
        draw(defaultColor);

        const zone = this.add.zone(x, y, width, height)
            .setInteractive({ useHandCursor: true });
        this.uiGroup.add(zone);

        this.uiGroup.add(this.add.text(x, y, label, {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '15px',
            fontStyle: '700',
            color: '#ffffff'
        }).setOrigin(0.5));

        zone.on('pointerover', () => draw(hoverColor));
        zone.on('pointerout', () => draw(defaultColor));
        zone.on('pointerdown', onClick);
    }
}