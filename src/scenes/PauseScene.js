import Phaser from 'phaser';
import { sfx } from '../utils/sfx.js';

export default class PauseScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PauseScene' });
    }

    create() {
        this.uiGroup = this.add.group();
        this.renderUI();

        this.scale.on('resize', this.handleResize, this);
        this.events.once('shutdown', () => {
            this.scale.off('resize', this.handleResize, this);
            if (this.onMuteChanged) {
                window.removeEventListener('sfx-mute-changed', this.onMuteChanged);
                this.onMuteChanged = null;
            }
        });

        this.input.keyboard.once('keydown-ESC', () => this.resumeGame());
        this.input.keyboard.once('keydown-P', () => this.resumeGame());
        this.input.keyboard.on('keydown-M', () => sfx.toggleMute());
    }

    handleResize() {
        if (!this.scene.isActive()) return;
        this.renderUI();
    }

    renderUI() {
        this.uiGroup.clear(true, true);

        const width = this.scale.width;
        const height = this.scale.height;
        const cx = width / 2;
        const cy = height / 2;

        const device = this.registry.get('device') || { mode: 'desktop' };
        const isMobile = device.mode === 'mobile';
        const cardW = Math.min(width - 32, isMobile ? 340 : 410);
        const cardH = isMobile ? 390 : 420;
        const cardX = cx - cardW / 2;
        const cardY = cy - cardH / 2;

        // Latar overlay gelap
        const overlay = this.add.rectangle(cx, cy, width, height, 0x020617, 0.82);
        this.uiGroup.add(overlay);

        // Kartu modal
        const card = this.add.graphics();
        card.fillStyle(0x1e293b, 0.96);
        card.lineStyle(1.5, 0x38bdf8, 0.45);
        card.fillRoundedRect(cardX, cardY, cardW, cardH, 24);
        card.strokeRoundedRect(cardX, cardY, cardW, cardH, 24);
        this.uiGroup.add(card);

        this.uiGroup.add(this.add.text(cx, cardY + 38, 'SISTEM DIJEDA', {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#38bdf8'
        }).setOrigin(0.5));

        this.uiGroup.add(this.add.text(cx, cardY + 72, 'PERMAINAN DIJEDA', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: isMobile ? '22px' : '26px',
            fontStyle: '800',
            color: '#f8fafc'
        }).setOrigin(0.5));

        const btnW = Math.min(cardW - 48, 260);
        const btnH = isMobile ? 44 : 48;
        const stepY = isMobile ? 56 : 62;
        const firstY = cardY + (isMobile ? 132 : 144);

        this.createRoundedButton(cx, firstY, btnW, btnH, 'LANJUTKAN', 0x059669, 0x10b981, () => {
            this.resumeGame();
        });

        const getMuteStyle = (muted) => ({
            label: muted ? 'SUARA: MATI' : 'SUARA: AKTIF',
            base: muted ? 0xe11d48 : 0x0284c7,
            hover: muted ? 0xf43f5e : 0x0ea5e9
        });

        const initMute = getMuteStyle(sfx.isMuted);
        const muteCtrl = this.createRoundedButton(
            cx, firstY + stepY, btnW, btnH,
            initMute.label, initMute.base, initMute.hover,
            () => sfx.toggleMute()
        );

        if (this.onMuteChanged) {
            window.removeEventListener('sfx-mute-changed', this.onMuteChanged);
        }
        this.onMuteChanged = (e) => {
            const style = getMuteStyle(e.detail);
            muteCtrl.update(style.label, style.base, style.hover);
        };
        window.addEventListener('sfx-mute-changed', this.onMuteChanged);

        this.createRoundedButton(cx, firstY + stepY * 2, btnW, btnH, 'ULANGI', 0x334155, 0x475569, () => {
            sfx.click();
            this.scene.stop('PlayScene');
            this.scene.start('PlayScene');
        });

        this.createRoundedButton(cx, firstY + stepY * 3, btnW, btnH, 'MENU UTAMA', 0x334155, 0x475569, () => {
            sfx.click();
            this.scene.stop('PlayScene');
            this.scene.start('MenuScene');
        });
    }

    resumeGame() {
        sfx.click();
        this.scene.resume('PlayScene');
        this.scene.stop();
    }

    createRoundedButton(x, y, width, height, label, defaultColor, hoverColor, onClick) {
        let currentBase = defaultColor;
        let currentHover = hoverColor;
        let isHovered = false;

        const bg = this.add.graphics();
        this.uiGroup.add(bg);

        const draw = (color) => {
            bg.clear();
            bg.fillStyle(color, 1);
            bg.fillRoundedRect(x - width / 2, y - height / 2, width, height, 14);
        };
        draw(currentBase);

        const zone = this.add.zone(x, y, width, height)
            .setInteractive({ useHandCursor: true });
        this.uiGroup.add(zone);

        const textObj = this.add.text(x, y, label, {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '15px',
            fontStyle: '700',
            color: '#ffffff'
        }).setOrigin(0.5);
        this.uiGroup.add(textObj);

        zone.on('pointerover', () => { isHovered = true; draw(currentHover); });
        zone.on('pointerout', () => { isHovered = false; draw(currentBase); });
        zone.on('pointerdown', onClick);

        return {
            update(newLabel, newBase, newHover) {
                currentBase = newBase;
                currentHover = newHover;
                textObj.setText(newLabel);
                draw(isHovered ? currentHover : currentBase);
            }
        };
    }
}