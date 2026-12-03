import Phaser from 'phaser';
import { sfx } from '../utils/sfx.js';
import Starfield from '../utils/starfield.js';

export default class PlayScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PlayScene' });
    }

    create() {
        this.score = 0;
        this.level = 1;
        this.combo = 0;
        this.maxCombo = 0;
        this.isGameOver = false;
        this.hasShield = false;
        this.magnetTimeLeft = 0;
        this.virtualLeft = false;
        this.virtualRight = false;
        this.highScore = parseInt(localStorage.getItem('tangkap_koin_highscore'), 10) || 0;

        this.device = this.registry.get('device') || {
            mode: 'desktop',
            showVirtualButtons: false,
            playerBottomOffset: 52
        };

        const width = this.scale.width;
        const height = this.scale.height;
        this.physics.world.setBounds(0, 0, width, height);

        this.starfield = new Starfield(this, 100);
        this.createProceduralTextures();

        this.hudGroup = this.add.group();
        this.virtualGroup = this.add.group();

        this.createHud();
        this.createVirtualControls();

        // Visual radius magnet
        const startY = height - this.device.playerBottomOffset;
        this.magnetRing = this.add.circle(width / 2, startY, 180, 0xa855f7, 0.07)
            .setStrokeStyle(2, 0xa855f7, 0.45)
            .setVisible(false);

        // Karakter Pemain
        this.player = this.physics.add.image(width / 2, startY, 'player').setDepth(10);
        this.player.setCollideWorldBounds(true);
        this.player.body.setSize(86, 22);

        this.createThrusters();

        // Kubah energi perisai
        this.shieldVisual = this.add.ellipse(width / 2, startY, 118, 50, 0x06b6d4, 0.16)
            .setStrokeStyle(2.5, 0x22d3ee)
            .setDepth(15)
            .setVisible(false);

        this.cursors = this.input.keyboard.createCursorKeys();
        this.setupTouchControls();

        this.input.keyboard.on('keydown-ESC', () => this.pauseGame());
        this.input.keyboard.on('keydown-P', () => this.pauseGame());
        this.input.keyboard.on('keydown-M', () => sfx.toggleMute());

        this.scale.on('resize', this.handleResize, this);
        this.events.once('shutdown', () => {
            this.scale.off('resize', this.handleResize, this);
        });

        this.items = this.add.group();
        this.scheduleNextSpawn();
    }

    handleResize(gameSize) {
        if (!this.scene.isActive()) return;

        const width = gameSize.width;
        const height = gameSize.height;
        this.device = this.registry.get('device') || this.device;

        this.physics.world.setBounds(0, 0, width, height);
        this.starfield.resize(width, height);

        // Reposisi pemain pada jalur vertikal baru tanpa mereset X
        const targetY = height - this.device.playerBottomOffset;
        this.player.setPosition(Phaser.Math.Clamp(this.player.x, 48, width - 48), targetY);

        this.createHud();
        this.createVirtualControls();
    }

    createHud() {
        this.hudGroup.clear(true, true);

        const width = this.scale.width;
        const isMobile = this.device.mode === 'mobile';
        const isTablet = this.device.mode === 'tablet';

        const hudBg = this.add.graphics().setDepth(30);
        this.hudGroup.add(hudBg);

        if (isMobile) {
            // Layout HUD Mobile: 1 baris penuh proporsional untuk layar sempit
            const pad = 10;
            const top = 10;
            const barH = 38;
            const pauseSize = 38;
            const availW = width - pad * 2 - pauseSize - 8;

            const scoreW = Math.floor(availW * 0.36);
            const lvlW = Math.floor(availW * 0.26);
            const bestW = availW - scoreW - lvlW - 12;

            // Kapsul Skor
            hudBg.fillStyle(0x1e293b, 0.88);
            hudBg.lineStyle(1, 0x334155, 0.9);
            hudBg.fillRoundedRect(pad, top, scoreW, barH, 10);
            hudBg.strokeRoundedRect(pad, top, scoreW, barH, 10);

            this.hudGroup.add(this.add.text(pad + 9, top + barH / 2, 'SKOR', {
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontSize: '9px',
                fontStyle: '700',
                color: '#94a3b8'
            }).setOrigin(0, 0.5).setDepth(31));

            this.scoreText = this.add.text(pad + scoreW - 9, top + barH / 2, `${this.score}`, {
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '15px',
                fontStyle: 'bold',
                color: '#f8fafc'
            }).setOrigin(1, 0.5).setDepth(31);
            this.hudGroup.add(this.scoreText);

            // Kapsul Level
            const lvlX = pad + scoreW + 6;
            hudBg.fillStyle(0x1e293b, 0.88);
            hudBg.lineStyle(1.2, 0x38bdf8, 0.45);
            hudBg.fillRoundedRect(lvlX, top, lvlW, barH, 10);
            hudBg.strokeRoundedRect(lvlX, top, lvlW, barH, 10);

            this.levelText = this.add.text(lvlX + lvlW / 2, top + barH / 2, `LV.${this.level}`, {
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '13px',
                fontStyle: 'bold',
                color: '#38bdf8'
            }).setOrigin(0.5).setDepth(31);
            this.hudGroup.add(this.levelText);

            // Kapsul Terbaik
            const bestX = lvlX + lvlW + 6;
            hudBg.fillStyle(0x1e293b, 0.88);
            hudBg.lineStyle(1, 0x334155, 0.9);
            hudBg.fillRoundedRect(bestX, top, bestW, barH, 10);
            hudBg.strokeRoundedRect(bestX, top, bestW, barH, 10);

            this.hudGroup.add(this.add.text(bestX + 8, top + barH / 2, 'MAX', {
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontSize: '9px',
                fontStyle: '700',
                color: '#94a3b8'
            }).setOrigin(0, 0.5).setDepth(31));

            this.highScoreText = this.add.text(bestX + bestW - 8, top + barH / 2, `${this.highScore}`, {
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '14px',
                fontStyle: 'bold',
                color: '#fbbf24'
            }).setOrigin(1, 0.5).setDepth(31);
            this.hudGroup.add(this.highScoreText);

            // Tombol Pause Mobile
            const pauseX = width - pad - pauseSize;
            this.buildPauseButton(pauseX, top, pauseSize, 10);

            this.comboText = this.add.text(12, 56, '', {
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '12px',
                fontStyle: 'bold',
                color: '#fde047'
            }).setDepth(31);

            this.statusText = this.add.text(width - 12, 56, '', {
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '11px',
                fontStyle: 'bold',
                color: '#22d3ee'
            }).setOrigin(1, 0).setDepth(31);
        } else {
            // Layout HUD Tablet & Desktop: 3 kapsul lebar dengan jarak lapang
            const pad = isTablet ? 20 : 16;
            const top = isTablet ? 18 : 14;
            const barH = isTablet ? 46 : 42;
            const pauseSize = isTablet ? 46 : 42;

            const scoreW = isTablet ? 196 : 178;
            hudBg.fillStyle(0x1e293b, 0.86);
            hudBg.lineStyle(1, 0x334155, 0.9);
            hudBg.fillRoundedRect(pad, top, scoreW, barH, 12);
            hudBg.strokeRoundedRect(pad, top, scoreW, barH, 12);

            this.hudGroup.add(this.add.text(pad + 14, top + barH / 2, 'SKOR', {
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontSize: '11px',
                fontStyle: '700',
                color: '#94a3b8'
            }).setOrigin(0, 0.5).setDepth(31));

            this.scoreText = this.add.text(pad + scoreW - 14, top + barH / 2, `${this.score}`, {
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: isTablet ? '21px' : '19px',
                fontStyle: 'bold',
                color: '#f8fafc'
            }).setOrigin(1, 0.5).setDepth(31);
            this.hudGroup.add(this.scoreText);

            // Kapsul Level Tengah
            const lvlW = isTablet ? 148 : 132;
            const lvlX = width / 2 - lvlW / 2;
            hudBg.fillStyle(0x1e293b, 0.86);
            hudBg.lineStyle(1.5, 0x38bdf8, 0.45);
            hudBg.fillRoundedRect(lvlX, top, lvlW, barH, 12);
            hudBg.strokeRoundedRect(lvlX, top, lvlW, barH, 12);

            this.levelText = this.add.text(width / 2, top + barH / 2, `LEVEL ${this.level}`, {
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: isTablet ? '15px' : '14px',
                fontStyle: 'bold',
                color: '#38bdf8'
            }).setOrigin(0.5).setDepth(31);
            this.hudGroup.add(this.levelText);

            // Kapsul Terbaik Kanan
            const bestW = isTablet ? 204 : 188;
            const bestX = width - pad - pauseSize - 12 - bestW;
            hudBg.fillStyle(0x1e293b, 0.86);
            hudBg.lineStyle(1, 0x334155, 0.9);
            hudBg.fillRoundedRect(bestX, top, bestW, barH, 12);
            hudBg.strokeRoundedRect(bestX, top, bestW, barH, 12);

            this.hudGroup.add(this.add.text(bestX + 14, top + barH / 2, 'TERBAIK', {
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontSize: '11px',
                fontStyle: '700',
                color: '#94a3b8'
            }).setOrigin(0, 0.5).setDepth(31));

            this.highScoreText = this.add.text(bestX + bestW - 14, top + barH / 2, `${this.highScore}`, {
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: isTablet ? '20px' : '18px',
                fontStyle: 'bold',
                color: '#fbbf24'
            }).setOrigin(1, 0.5).setDepth(31);
            this.hudGroup.add(this.highScoreText);

            // Tombol Pause
            const pauseX = width - pad - pauseSize;
            this.buildPauseButton(pauseX, top, pauseSize, 12);

            this.comboText = this.add.text(pad + 4, top + barH + 12, '', {
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '14px',
                fontStyle: 'bold',
                color: '#fde047'
            }).setDepth(31);

            this.statusText = this.add.text(pad + 4, top + barH + 34, '', {
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '13px',
                fontStyle: 'bold',
                color: '#22d3ee'
            }).setDepth(31);
        }

        this.hudGroup.add(this.comboText);
        this.hudGroup.add(this.statusText);
        this.updateComboUI();
        this.updatePowerupUI();
    }

    buildPauseButton(x, y, size, radius) {
        const pauseGfx = this.add.graphics().setDepth(30);
        this.hudGroup.add(pauseGfx);

        const drawPauseButton = (isHovered) => {
            pauseGfx.clear();
            pauseGfx.fillStyle(isHovered ? 0x334155 : 0x1e293b, 0.92);
            pauseGfx.lineStyle(
                isHovered ? 1.5 : 1,
                isHovered ? 0x38bdf8 : 0x475569,
                isHovered ? 0.8 : 0.9
            );
            pauseGfx.fillRoundedRect(x, y, size, size, radius);
            pauseGfx.strokeRoundedRect(x, y, size, size, radius);

            const cx = x + size / 2;
            const cy = y + size / 2;
            pauseGfx.fillStyle(isHovered ? 0x38bdf8 : 0xf8fafc, 1);
            pauseGfx.fillRoundedRect(cx - 6, cy - 8, 4, 16, 1.5);
            pauseGfx.fillRoundedRect(cx + 2, cy - 8, 4, 16, 1.5);
        };
        drawPauseButton(false);

        const pauseZone = this.add.zone(x + size / 2, y + size / 2, size, size)
            .setDepth(32)
            .setInteractive({ useHandCursor: true });
        this.hudGroup.add(pauseZone);

        pauseZone.on('pointerover', () => drawPauseButton(true));
        pauseZone.on('pointerout', () => drawPauseButton(false));
        pauseZone.on('pointerdown', () => this.pauseGame());
    }

    createVirtualControls() {
        this.virtualGroup.clear(true, true);
        this.virtualLeft = false;
        this.virtualRight = false;

        if (!this.device.showVirtualButtons) return;

        // Aktifkan multi-touch agar jari kiri & kanan dapat berpindah cepat
        this.input.addPointer(2);

        const width = this.scale.width;
        const height = this.scale.height;
        const isMobile = this.device.mode === 'mobile';

        if (isMobile) {
            // Dok Kontrol Bawah 2-Zona untuk Mobile (Nyaman dijangkau ibu jari)
            const dockH = 68;
            const dockY = height - dockH - 12;
            const pad = 12;
            const gap = 10;
            const btnW = (width - pad * 2 - gap) / 2;

            const buildDockBtn = (x, label, onState) => {
                const gfx = this.add.graphics().setDepth(35);
                this.virtualGroup.add(gfx);

                const draw = (pressed) => {
                    gfx.clear();
                    gfx.fillStyle(pressed ? 0x0284c7 : 0x1e293b, pressed ? 0.65 : 0.55);
                    gfx.lineStyle(1.5, pressed ? 0x38bdf8 : 0x475569, pressed ? 0.9 : 0.6);
                    gfx.fillRoundedRect(x, dockY, btnW, dockH, 16);
                    gfx.strokeRoundedRect(x, dockY, btnW, dockH, 16);
                };
                draw(false);

                const txt = this.add.text(x + btnW / 2, dockY + dockH / 2, label, {
                    fontFamily: '"Plus Jakarta Sans", sans-serif',
                    fontSize: '22px',
                    fontStyle: 'bold',
                    color: '#e2e8f0'
                }).setOrigin(0.5).setAlpha(0.85).setDepth(36);
                this.virtualGroup.add(txt);

                const zone = this.add.zone(x + btnW / 2, dockY + dockH / 2, btnW, dockH)
                    .setDepth(37)
                    .setInteractive();
                this.virtualGroup.add(zone);

                zone.on('pointerdown', () => { draw(true); onState(true); });
                zone.on('pointerup', () => { draw(false); onState(false); });
                zone.on('pointerout', () => { draw(false); onState(false); });
            };

            buildDockBtn(pad, '◀  KIRI', (v) => { this.virtualLeft = v; });
            buildDockBtn(pad + btnW + gap, 'KANAN  ▶', (v) => { this.virtualRight = v; });
        } else {
            // Tombol Melayang Bulat Ergonomis di Sudut Bawah untuk iPad / Tablet
            const radius = 44;
            const yPos = height - 68;
            const leftX = 76;
            const rightX = width - 76;

            const buildPad = (x, symbol, onState) => {
                const gfx = this.add.graphics().setDepth(35);
                this.virtualGroup.add(gfx);

                const draw = (pressed) => {
                    gfx.clear();
                    gfx.fillStyle(pressed ? 0x0284c7 : 0x1e293b, pressed ? 0.72 : 0.5);
                    gfx.lineStyle(2, pressed ? 0x38bdf8 : 0x64748b, 0.75);
                    gfx.fillCircle(x, yPos, radius);
                    gfx.strokeCircle(x, yPos, radius);
                };
                draw(false);

                const txt = this.add.text(x, yPos, symbol, {
                    fontFamily: '"Plus Jakarta Sans", sans-serif',
                    fontSize: '26px',
                    fontStyle: 'bold',
                    color: '#f8fafc'
                }).setOrigin(0.5).setAlpha(0.88).setDepth(36);
                this.virtualGroup.add(txt);

                const zone = this.add.zone(x, yPos, radius * 2.2, radius * 2.2)
                    .setDepth(37)
                    .setInteractive();
                this.virtualGroup.add(zone);

                zone.on('pointerdown', () => { draw(true); onState(true); });
                zone.on('pointerup', () => { draw(false); onState(false); });
                zone.on('pointerout', () => { draw(false); onState(false); });
            };

            buildPad(leftX, '◀', (v) => { this.virtualLeft = v; });
            buildPad(rightX, '▶', (v) => { this.virtualRight = v; });
        }
    }

    setupTouchControls() {
        this.pointerMode = null;
        this.dragStartX = 0;

        this.input.on('pointerdown', (pointer, currentlyOver) => {
            if (currentlyOver.length > 0) return;

            this.dragStartX = pointer.x;
            this.pointerMode = 'tap';
        });

        this.input.on('pointermove', (pointer) => {
            if (this.pointerMode && pointer.isDown && Math.abs(pointer.x - this.dragStartX) > 10) {
                this.pointerMode = 'drag';
            }
        });

        this.input.on('pointerup', () => {
            this.pointerMode = null;
        });
    }

    pauseGame() {
        if (this.isGameOver || this.scene.isPaused()) return;

        this.pointerMode = null;
        this.virtualLeft = false;
        this.virtualRight = false;
        this.player.setVelocityX(0);

        sfx.click();
        this.scene.pause();
        this.scene.launch('PauseScene');
    }

    createThrusters() {
        const baseConfig = {
            speedX: { min: -16, max: 16 },
            speedY: { min: 95, max: 165 },
            scale: { start: 0.85, end: 0 },
            alpha: { start: 0.9, end: 0 },
            tint: [0xffffff, 0x38bdf8, 0x0284c7],
            blendMode: 'ADD',
            lifespan: 220,
            frequency: 42
        };

        this.leftThruster = this.add.particles(0, 0, 'spark', {
            ...baseConfig,
            follow: this.player,
            followOffset: { x: -25, y: 15 }
        }).setDepth(5);

        this.rightThruster = this.add.particles(0, 0, 'spark', {
            ...baseConfig,
            follow: this.player,
            followOffset: { x: 25, y: 15 }
        }).setDepth(5);

        this.thrusterState = 'idle';
    }

    updateThrusters(vx) {
        const targetAngle = Phaser.Math.Clamp(vx * 0.015, -6, 6);
        this.player.setAngle(Phaser.Math.Linear(this.player.angle, targetAngle, 0.2));

        let nextState = 'idle';
        if (vx < -40) nextState = 'left';
        else if (vx > 40) nextState = 'right';

        if (nextState === this.thrusterState) return;
        this.thrusterState = nextState;

        if (nextState === 'right') {
            this.leftThruster.setFrequency(16).setParticleLifespan(340);
            this.rightThruster.setFrequency(65).setParticleLifespan(160);
        } else if (nextState === 'left') {
            this.leftThruster.setFrequency(65).setParticleLifespan(160);
            this.rightThruster.setFrequency(16).setParticleLifespan(340);
        } else {
            this.leftThruster.setFrequency(42).setParticleLifespan(220);
            this.rightThruster.setFrequency(42).setParticleLifespan(220);
        }
    }

    createProceduralTextures() {
        const gfx = this.make.graphics({ x: 0, y: 0, add: false });

        if (!this.textures.exists('spark')) {
            gfx.fillStyle(0xffffff, 1);
            gfx.fillCircle(4, 4, 4);
            gfx.generateTexture('spark', 8, 8);
            gfx.clear();
        }

        if (!this.textures.exists('player')) {
            gfx.fillStyle(0x0284c7, 1);
            gfx.lineStyle(2, 0x38bdf8, 1);
            gfx.fillRoundedRect(4, 10, 88, 20, 10);
            gfx.strokeRoundedRect(4, 10, 88, 20, 10);
            gfx.fillStyle(0xe0f2fe, 1);
            gfx.fillRoundedRect(30, 4, 36, 13, 6);
            gfx.fillStyle(0x22d3ee, 1);
            gfx.fillRect(14, 27, 18, 4);
            gfx.fillRect(64, 27, 18, 4);
            gfx.generateTexture('player', 96, 34);
            gfx.clear();
        }

        if (!this.textures.exists('coin')) {
            gfx.fillStyle(0xd97706, 1);
            gfx.fillCircle(16, 16, 14);
            gfx.fillStyle(0xfacc15, 1);
            gfx.fillCircle(16, 16, 11);
            gfx.lineStyle(1.5, 0xfef08a, 1);
            gfx.strokeCircle(16, 16, 9);
            gfx.fillStyle(0xb45309, 1);
            gfx.fillRoundedRect(14, 9, 4, 14, 2);
            gfx.generateTexture('coin', 32, 32);
            gfx.clear();
        }

        if (!this.textures.exists('bomb')) {
            gfx.fillStyle(0x1e293b, 1);
            gfx.lineStyle(2, 0x475569, 1);
            gfx.fillCircle(17, 23, 13);
            gfx.strokeCircle(17, 23, 13);
            gfx.fillStyle(0x94a3b8, 0.65);
            gfx.fillCircle(12, 18, 3);
            gfx.fillStyle(0x64748b, 1);
            gfx.fillRect(13, 8, 8, 4);
            gfx.lineStyle(2.5, 0xd97706, 1);
            gfx.beginPath();
            gfx.moveTo(17, 8);
            gfx.lineTo(20, 4);
            gfx.lineTo(26, 4);
            gfx.strokePath();
            gfx.fillStyle(0xef4444, 1);
            gfx.fillCircle(27, 4, 3.8);
            gfx.fillStyle(0xfef08a, 1);
            gfx.fillCircle(27, 4, 1.8);
            gfx.generateTexture('bomb', 36, 38);
            gfx.clear();
        }

        if (!this.textures.exists('shield')) {
            gfx.fillStyle(0x06b6d4, 1);
            gfx.lineStyle(2.5, 0xffffff, 1);
            gfx.beginPath();
            gfx.moveTo(5, 4);
            gfx.lineTo(29, 4);
            gfx.lineTo(29, 18);
            gfx.lineTo(17, 32);
            gfx.lineTo(5, 18);
            gfx.closePath();
            gfx.fillPath();
            gfx.strokePath();
            gfx.fillStyle(0xcffafe, 0.85);
            gfx.fillCircle(17, 15, 5);
            gfx.generateTexture('shield', 34, 36);
            gfx.clear();
        }

        if (!this.textures.exists('magnet')) {
            gfx.lineStyle(7, 0xef4444, 1);
            gfx.beginPath();
            gfx.moveTo(9, 8);
            gfx.lineTo(9, 19);
            gfx.arc(17, 19, 8, Math.PI, 0, true);
            gfx.lineTo(25, 8);
            gfx.strokePath();
            gfx.fillStyle(0xf8fafc, 1);
            gfx.fillRect(5.5, 4, 7, 5);
            gfx.fillRect(21.5, 4, 7, 5);
            gfx.generateTexture('magnet', 34, 34);
            gfx.clear();
        }

        if (!this.textures.exists('meteor')) {
            gfx.fillStyle(0xf97316, 0.32);
            gfx.fillCircle(21, 21, 20);
            gfx.fillStyle(0x57534e, 1);
            gfx.lineStyle(2, 0xfb923c, 0.95);
            gfx.beginPath();
            gfx.moveTo(21, 4);
            gfx.lineTo(33, 8);
            gfx.lineTo(38, 20);
            gfx.lineTo(32, 34);
            gfx.lineTo(20, 38);
            gfx.lineTo(8, 33);
            gfx.lineTo(4, 20);
            gfx.lineTo(10, 8);
            gfx.closePath();
            gfx.fillPath();
            gfx.strokePath();
            gfx.fillStyle(0x292524, 1);
            gfx.fillCircle(16, 16, 4);
            gfx.fillCircle(26, 23, 3.5);
            gfx.fillCircle(19, 28, 2.5);
            gfx.generateTexture('meteor', 42, 42);
            gfx.clear();
        }

        gfx.destroy();
    }

    getDifficultyConfig() {
        const currentLevel = Math.floor(this.score / 50) + 1;
        const meteorChance = currentLevel >= 3
            ? Math.min(14 + (currentLevel - 3) * 3, 28)
            : 0;

        return {
            level: currentLevel,
            fallSpeed: Math.min(280 + (currentLevel - 1) * 50, 650),
            spawnDelay: Math.max(700 - (currentLevel - 1) * 65, 260),
            bombChance: Math.min(30 + (currentLevel - 1) * 2.5, 48),
            meteorChance
        };
    }

    getComboMultiplier() {
        return Math.min(Math.floor(this.combo / 3) + 1, 5);
    }

    scheduleNextSpawn() {
        if (this.isGameOver) return;

        const { spawnDelay } = this.getDifficultyConfig();
        this.time.delayedCall(spawnDelay, () => {
            if (!this.isGameOver) {
                this.spawnItem();
                this.scheduleNextSpawn();
            }
        });
    }

    spawnItem() {
        const { fallSpeed, bombChance, meteorChance } = this.getDifficultyConfig();
        const width = this.scale.width;
        const x = Phaser.Math.Between(32, width - 32);
        const roll = Phaser.Math.Between(1, 100);

        let itemType = 'coin';
        if (roll <= 10) {
            itemType = Phaser.Math.Between(0, 1) === 0 ? 'shield' : 'magnet';
        } else if (roll <= 10 + meteorChance) {
            itemType = 'meteor';
        } else if (roll <= 10 + meteorChance + bombChance) {
            itemType = 'bomb';
        }

        const item = this.physics.add.image(x, -18, itemType);
        item.itemType = itemType;
        item.collected = false;

        if (itemType === 'meteor') {
            const fromLeft = Phaser.Math.Between(0, 1) === 0;
            item.x = fromLeft
                ? Phaser.Math.Between(36, Math.max(80, width * 0.35))
                : Phaser.Math.Between(Math.min(width - 80, width * 0.65), width - 36);

            const vx = Phaser.Math.Between(140, 240) * (fromLeft ? 1 : -1);
            item.setVelocity(vx, fallSpeed * 1.12);
            item.body.setCircle(15, 6, 6);
            item.setAngularVelocity(fromLeft ? 170 : -170);
        } else if (itemType === 'coin') {
            item.setVelocityY(fallSpeed);
            item.body.setCircle(13, 3, 3);
            item.setAngularVelocity(Phaser.Math.Between(-90, 90));
        } else if (itemType === 'bomb') {
            item.setVelocityY(fallSpeed);
            item.body.setCircle(12, 5, 11);
        } else {
            item.setVelocityY(fallSpeed);
            item.setAngularVelocity(Phaser.Math.Between(-45, 45));
        }

        this.items.add(item);

        this.physics.add.overlap(this.player, item, () => {
            if (this.isGameOver || item.collected) return;
            item.collected = true;

            if (item.itemType === 'bomb' || item.itemType === 'meteor') {
                this.handleHazardHit(item);
            } else if (item.itemType === 'coin') {
                this.collectCoin(item);
            } else if (item.itemType === 'shield') {
                this.activateShield(item);
            } else if (item.itemType === 'magnet') {
                this.activateMagnet(item);
            }
        });
    }

    startShieldPulse() {
        this.tweens.killTweensOf(this.shieldVisual);
        this.shieldVisual.setVisible(true);
        this.shieldVisual.setScale(0.95);
        this.shieldVisual.setAlpha(0.6);

        this.tweens.add({
            targets: this.shieldVisual,
            scaleX: 1.08,
            scaleY: 1.14,
            alpha: 1,
            duration: 620,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    stopShieldPulse() {
        this.tweens.killTweensOf(this.shieldVisual);
        this.shieldVisual.setScale(1);
        this.shieldVisual.setAlpha(1);
        this.shieldVisual.setVisible(false);
    }

    activateShield(item) {
        sfx.powerup();
        this.hasShield = true;
        this.startShieldPulse();
        this.emitParticles(item.x, item.y, [0x06b6d4, 0x22d3ee, 0xffffff], 14, 160);
        this.showFloatingBanner(item.x, item.y, 'PERISAI!', '#22d3ee');
        item.destroy();
        this.updatePowerupUI();
    }

    activateMagnet(item) {
        sfx.powerup();
        this.magnetTimeLeft = 6000;
        this.magnetRing.setVisible(true);
        this.emitParticles(item.x, item.y, [0xa855f7, 0xfacc15], 14, 160);
        this.showFloatingBanner(item.x, item.y, 'MAGNET!', '#c084fc');
        item.destroy();
        this.updatePowerupUI();
    }

    handleHazardHit(hazard) {
        this.resetCombo();

        if (this.hasShield) {
            this.hasShield = false;
            this.stopShieldPulse();
            sfx.shieldBreak();

            this.cameras.main.flash(220, 34, 211, 238);
            this.cameras.main.shake(180, 0.01);

            this.emitParticles(hazard.x, hazard.y, [0x06b6d4, 0x22d3ee, 0xffffff], 24, 260);
            this.showFloatingBanner(this.player.x, this.player.y - 34, 'PERISAI PECAH!', '#22d3ee');
            hazard.destroy();
            this.updatePowerupUI();
            return;
        }

        this.isGameOver = true;
        sfx.explosion();
        this.cameras.main.shake(350, 0.02);

        const explosionColors = hazard.itemType === 'meteor'
            ? [0xf97316, 0xfb923c, 0xfef08a, 0x78716c]
            : [0xef4444, 0xf97316, 0xfacc15];
        this.emitParticles(this.player.x, this.player.y, explosionColors, 36, 350);

        hazard.destroy();
        this.player.setVisible(false);
        this.leftThruster.stop();
        this.rightThruster.stop();
        this.stopShieldPulse();
        this.magnetRing.setVisible(false);
        this.player.body.enable = false;
        this.physics.pause();

        this.time.delayedCall(650, () => {
            this.scene.start('GameOverScene', {
                finalScore: this.score,
                maxCombo: this.maxCombo
            });
        });
    }

    collectCoin(item) {
        this.combo += 1;
        if (this.combo > this.maxCombo) {
            this.maxCombo = this.combo;
        }

        const multiplier = this.getComboMultiplier();
        const points = 10 * multiplier;

        sfx.coin(multiplier);
        this.emitParticles(item.x, item.y, [0xfacc15, 0xfef08a, 0xffffff], 10, 130);
        this.showFloatingScore(item.x, item.y, points, multiplier);
        item.destroy();

        this.score += points;
        this.scoreText.setText(`${this.score}`);
        this.updateComboUI();

        const { level } = this.getDifficultyConfig();
        if (level > this.level) {
            this.level = level;
            const isMobile = this.device.mode === 'mobile';
            this.levelText.setText(isMobile ? `LV.${this.level}` : `LEVEL ${this.level}`);

            if (this.level === 3) {
                this.showFloatingBanner(this.scale.width / 2, 130, 'HUJAN METEOR!', '#fb923c');
            }

            this.tweens.killTweensOf(this.levelText);
            this.levelText.setScale(1.25);
            this.tweens.add({
                targets: this.levelText,
                scale: 1,
                duration: 220,
                ease: 'Back.easeOut'
            });
        }

        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.highScoreText.setText(`${this.highScore}`);
        }
    }

    resetCombo(missedX = null) {
        if (this.combo >= 3 && missedX !== null) {
            const safeX = Phaser.Math.Clamp(missedX, 70, this.scale.width - 70);
            this.showFloatingBanner(safeX, this.player.y - 10, 'COMBO PUTUS!', '#fb7185');
        }
        this.combo = 0;
        this.comboText.setText('');
    }

    updateComboUI() {
        if (!this.comboText) return;
        if (this.combo < 2) {
            this.comboText.setText('');
            return;
        }

        const multiplier = this.getComboMultiplier();
        const colors = ['#fde047', '#4ade80', '#38bdf8', '#c084fc', '#fb7185'];
        this.comboText.setColor(colors[multiplier - 1]);
        this.comboText.setText(
            this.device.mode === 'mobile'
                ? `${this.combo}x (${multiplier}x)`
                : `COMBO ${this.combo}x • ${multiplier}x POIN`
        );

        this.tweens.killTweensOf(this.comboText);
        this.comboText.setScale(1.18);
        this.tweens.add({
            targets: this.comboText,
            scale: 1,
            duration: 180,
            ease: 'Back.easeOut'
        });
    }

    showFloatingScore(x, y, points, multiplier) {
        const colors = ['#fde047', '#4ade80', '#38bdf8', '#c084fc', '#fb7185'];
        const label = multiplier > 1 ? `+${points} (x${multiplier})` : `+${points}`;

        const popup = this.add.text(x, y - 10, label, {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: multiplier > 1 ? '20px' : '17px',
            fontStyle: 'bold',
            color: colors[multiplier - 1],
            stroke: '#0f172a',
            strokeThickness: 4
        }).setOrigin(0.5).setDepth(20);

        this.tweens.add({
            targets: popup,
            y: y - 62,
            scale: { from: 0.75, to: 1.15 },
            alpha: 0,
            duration: 720,
            ease: 'Cubic.easeOut',
            onComplete: () => popup.destroy()
        });
    }

    showFloatingBanner(x, y, text, color) {
        const safeX = Phaser.Math.Clamp(x, 85, this.scale.width - 85);
        const banner = this.add.text(safeX, y, text, {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '15px',
            fontStyle: '800',
            color: color,
            stroke: '#0f172a',
            strokeThickness: 4
        }).setOrigin(0.5).setDepth(20);

        this.tweens.add({
            targets: banner,
            y: y - 45,
            alpha: 0,
            duration: 750,
            ease: 'Quad.easeOut',
            onComplete: () => banner.destroy()
        });
    }

    updatePowerupUI() {
        if (!this.statusText) return;
        const statuses = [];
        if (this.hasShield) {
            statuses.push('[PERISAI]');
        }
        if (this.magnetTimeLeft > 0) {
            const seconds = (this.magnetTimeLeft / 1000).toFixed(1);
            statuses.push(`[MAGNET ${seconds}d]`);
        }
        this.statusText.setText(statuses.join(' '));
    }

    emitParticles(x, y, colors, count, maxSpeed) {
        const emitter = this.add.particles(x, y, 'spark', {
            speed: { min: 60, max: maxSpeed },
            angle: { min: 0, max: 360 },
            scale: { start: 1.2, end: 0 },
            alpha: { start: 1, end: 0 },
            tint: colors,
            lifespan: 500,
            gravityY: 220,
            emitting: false
        });

        emitter.explode(count);
    }

    update(time, delta) {
        const starSpeedBoost = this.isGameOver ? 0.3 : 1 + (this.level - 1) * 0.18;
        this.starfield.update(time, delta, starSpeedBoost);

        if (this.isGameOver) return;

        const width = this.scale.width;
        const height = this.scale.height;
        const pointer = this.input.activePointer;

        if (this.cursors.left.isDown || this.virtualLeft) {
            this.player.setVelocityX(-430);
        } else if (this.cursors.right.isDown || this.virtualRight) {
            this.player.setVelocityX(430);
        } else if (pointer.isDown) {
            if (this.pointerMode === 'drag') {
                const targetX = Phaser.Math.Clamp(pointer.x, 48, width - 48);
                const diff = targetX - this.player.x;
                const velocity = Phaser.Math.Clamp(diff * 18, -900, 900);
                this.player.setVelocityX(Math.abs(diff) > 2 ? velocity : 0);
            } else if (this.pointerMode === 'tap' && !this.device.showVirtualButtons) {
                this.player.setVelocityX(pointer.x < width / 2 ? -430 : 430);
            } else {
                this.player.setVelocityX(0);
            }
        } else {
            this.player.setVelocityX(0);
        }

        this.updateThrusters(this.player.body.velocity.x);

        this.shieldVisual.setPosition(this.player.x, this.player.y);
        this.magnetRing.setPosition(this.player.x, this.player.y);

        if (this.magnetTimeLeft > 0) {
            this.magnetTimeLeft = Math.max(0, this.magnetTimeLeft - delta);
            if (this.magnetTimeLeft === 0) {
                this.magnetRing.setVisible(false);
            }
            this.updatePowerupUI();
        }

        this.items.getChildren().forEach((item) => {
            if (item.itemType === 'meteor') {
                if (item.x <= 24) {
                    item.x = 24;
                    item.body.setVelocityX(Math.abs(item.body.velocity.x));
                } else if (item.x >= width - 24) {
                    item.x = width - 24;
                    item.body.setVelocityX(-Math.abs(item.body.velocity.x));
                }
            }

            if (this.magnetTimeLeft > 0 && item.itemType === 'coin') {
                const distance = Phaser.Math.Distance.Between(
                    item.x, item.y,
                    this.player.x, this.player.y
                );
                if (distance <= 260) {
                    this.physics.moveToObject(item, this.player, 520);
                }
            }

            if (item.y > height + 30) {
                if (item.itemType === 'coin' && !item.collected) {
                    this.resetCombo(item.x);
                }
                item.destroy();
            }
        });
    }
}