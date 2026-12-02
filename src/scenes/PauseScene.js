import Phaser from 'phaser';
import { sfx } from '../utils/sfx.js';

export default class PauseScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PauseScene' });
    }

    create() {
        // Latar gelap semi-transparan menutupi PlayScene (slate-950/80)
        this.add.rectangle(400, 300, 800, 600, 0x020617, 0.8);

        // Panel kartu menu jeda (slate-800/95 dengan border sky-400/40)
        const card = this.add.graphics();
        card.fillStyle(0x1e293b, 0.95);
        card.lineStyle(1.5, 0x38bdf8, 0.4);
        card.fillRoundedRect(200, 85, 400, 430, 24);
        card.strokeRoundedRect(200, 85, 400, 430, 24);

        this.add.text(400, 128, 'SISTEM DIJEDA', {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '13px',
            fontStyle: 'bold',
            color: '#38bdf8'
        }).setOrigin(0.5);

        this.add.text(400, 166, 'PERMAINAN DIJEDA', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '26px',
            fontStyle: '800',
            color: '#f8fafc'
        }).setOrigin(0.5);

        // Tombol 1: Lanjutkan
        this.createRoundedButton(400, 232, 260, 48, 'LANJUTKAN', 0x059669, 0x10b981, () => {
            this.resumeGame();
        });

        // Tombol 2: Toggle Mute / Unmute Suara
        const getMuteStyle = (muted) => ({
            label: muted ? 'SUARA: MATI' : 'SUARA: AKTIF',
            base: muted ? 0xe11d48 : 0x0284c7,  // rose-600 : sky-600
            hover: muted ? 0xf43f5e : 0x0ea5e9  // rose-500 : sky-500
        });

        const initMute = getMuteStyle(sfx.isMuted);
        const muteCtrl = this.createRoundedButton(
            400, 294, 260, 48,
            initMute.label, initMute.base, initMute.hover,
            () => sfx.toggleMute()
        );

        // Sinkronisasi dua arah dengan tombol Mute di header HTML
        const onMuteChanged = (e) => {
            const style = getMuteStyle(e.detail);
            muteCtrl.update(style.label, style.base, style.hover);
        };
        window.addEventListener('sfx-mute-changed', onMuteChanged);

        // Bersihkan listener window saat PauseScene ditutup agar tidak bocor memori
        this.events.once('shutdown', () => {
            window.removeEventListener('sfx-mute-changed', onMuteChanged);
        });

        // Tombol 3: Ulangi Permainan
        this.createRoundedButton(400, 356, 260, 48, 'ULANGI', 0x334155, 0x475569, () => {
            sfx.click();
            this.scene.stop('PlayScene');
            this.scene.start('PlayScene');
        });

        // Tombol 4: Keluar ke Menu Utama
        this.createRoundedButton(400, 418, 260, 48, 'MENU UTAMA', 0x334155, 0x475569, () => {
            sfx.click();
            this.scene.stop('PlayScene');
            this.scene.start('MenuScene');
        });

        // Pintasan keyboard
        this.input.keyboard.once('keydown-ESC', () => this.resumeGame());
        this.input.keyboard.once('keydown-P', () => this.resumeGame());
        this.input.keyboard.on('keydown-M', () => sfx.toggleMute());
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
        const draw = (color) => {
            bg.clear();
            bg.fillStyle(color, 1);
            bg.fillRoundedRect(x - width / 2, y - height / 2, width, height, 14);
        };
        draw(currentBase);

        const zone = this.add.zone(x, y, width, height)
            .setInteractive({ useHandCursor: true });

        const textObj = this.add.text(x, y, label, {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '16px',
            fontStyle: '700',
            color: '#ffffff'
        }).setOrigin(0.5);

        zone.on('pointerover', () => {
            isHovered = true;
            draw(currentHover);
        });
        zone.on('pointerout', () => {
            isHovered = false;
            draw(currentBase);
        });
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