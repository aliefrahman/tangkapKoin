import Phaser from 'phaser';
import { sfx } from '../utils/sfx.js';
import Starfield from '../utils/starfield.js';

export default class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        this.starfield = new Starfield(this, 85);
        this.uiGroup = this.add.group();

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
        const isTablet = device.mode === 'tablet';

        const cardW = Math.min(width - 32, device.cardMaxWidth);
        const cardH = isMobile ? 370 : isTablet ? 420 : 390;
        const cardX = cx - cardW / 2;
        const cardY = cy - cardH / 2;

        const highScore = parseInt(localStorage.getItem('tangkap_koin_highscore'), 10) || 0;

        // Kartu panel utama
        const card = this.add.graphics();
        card.fillStyle(0x1e293b, 0.78);
        card.lineStyle(1.5, 0x38bdf8, 0.38);
        card.fillRoundedRect(cardX, cardY, cardW, cardH, 24);
        card.strokeRoundedRect(cardX, cardY, cardW, cardH, 24);
        this.uiGroup.add(card);

        // Label kecil atas
        const badge = this.add.text(cx, cardY + 46, 'MISI LUAR ANGKASA', {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: isMobile ? '11px' : '13px',
            fontStyle: 'bold',
            color: '#38bdf8'
        }).setOrigin(0.5);
        this.uiGroup.add(badge);

        // Judul utama
        const title = this.add.text(cx, cardY + (isMobile ? 88 : 96), 'TANGKAP KOIN', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: isMobile ? '30px' : isTablet ? '44px' : '42px',
            fontStyle: '800',
            color: '#f8fafc'
        }).setOrigin(0.5);
        this.uiGroup.add(title);

        // Kapsul skor tertinggi
        const pillW = Math.min(cardW - 48, 250);
        const pillGfx = this.add.graphics();
        pillGfx.fillStyle(0x0f172a, 0.72);
        pillGfx.lineStyle(1, 0x334155, 0.85);
        pillGfx.fillRoundedRect(cx - pillW / 2, cardY + (isMobile ? 128 : 142), pillW, 40, 12);
        pillGfx.strokeRoundedRect(cx - pillW / 2, cardY + (isMobile ? 128 : 142), pillW, 40, 12);
        this.uiGroup.add(pillGfx);

        const hsText = this.add.text(cx, cardY + (isMobile ? 148 : 162), `Skor Tertinggi: ${highScore}`, {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: isMobile ? '14px' : '16px',
            fontStyle: 'bold',
            color: '#fbbf24'
        }).setOrigin(0.5);
        this.uiGroup.add(hsText);

        // Tombol Mulai Bermain
        const btnW = Math.min(cardW - 56, 260);
        const btnH = isTablet ? 58 : 52;
        const btnY = cardY + (isMobile ? 222 : 244);

        const btnBg = this.add.graphics();
        const drawButton = (color) => {
            btnBg.clear();
            btnBg.fillStyle(color, 1);
            btnBg.fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 14);
        };
        drawButton(0x0284c7);
        this.uiGroup.add(btnBg);

        const startZone = this.add.zone(cx, btnY, btnW, btnH)
            .setInteractive({ useHandCursor: true });
        this.uiGroup.add(startZone);

        const btnLabel = this.add.text(cx, btnY, 'MULAI BERMAIN', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: isMobile ? '16px' : '18px',
            fontStyle: '700',
            color: '#ffffff'
        }).setOrigin(0.5);
        this.uiGroup.add(btnLabel);

        startZone.on('pointerover', () => drawButton(0x0ea5e9));
        startZone.on('pointerout', () => drawButton(0x0284c7));
        startZone.on('pointerdown', () => {
            sfx.click();
            this.scene.start('PlayScene');
        });

        // Keterangan Item & Kontrol Spesifik Perangkat
        const itemInfo = this.add.text(cx, cardY + cardH - (isMobile ? 64 : 68), 'Koin (+10)  •  Perisai (1x)  •  Magnet (6d)', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: isMobile ? '12px' : '13px',
            color: '#cbd5e1'
        }).setOrigin(0.5);
        this.uiGroup.add(itemInfo);

        const controlHintText = isMobile
            ? 'Geser layar atau gunakan tombol kiri/kanan bawah'
            : isTablet
                ? 'Sentuh tombol jempol sudut bawah atau geser layar'
                : 'Gunakan tombol panah ← → atau geser mouse';

        const controlHint = this.add.text(cx, cardY + cardH - 34, controlHintText, {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: isMobile ? '11px' : '12px',
            color: '#64748b'
        }).setOrigin(0.5);
        this.uiGroup.add(controlHint);
    }

    update(time, delta) {
        this.starfield.update(time, delta, 0.75);
    }
}