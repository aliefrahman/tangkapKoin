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
        this.highScore = parseInt(localStorage.getItem('tangkap_koin_highscore'), 10) || 0;

        // Latar belakang bintang parallax
        this.starfield = new Starfield(this, 100);

        this.createProceduralTextures();
        this.createHud();

        // Visual radius magnet
        this.magnetRing = this.add.circle(400, 548, 180, 0xa855f7, 0.07)
            .setStrokeStyle(2, 0xa855f7, 0.45)
            .setVisible(false);

        // Karakter Pemain
        this.player = this.physics.add.image(400, 548, 'player').setDepth(10);
        this.player.setCollideWorldBounds(true);
        this.player.body.setSize(86, 22);
        this.createThrusters();

        // Kubah energi perisai berbentuk elips di sekeliling pesawat
        this.shieldVisual = this.add.ellipse(400, 548, 118, 50, 0x06b6d4, 0.16)
            .setStrokeStyle(2.5, 0x22d3ee)
            .setDepth(15)
            .setVisible(false);

        this.cursors = this.input.keyboard.createCursorKeys();
        this.setupTouchControls();

        // Pintasan keyboard untuk Jeda dan Mute
        this.input.keyboard.on('keydown-ESC', () => this.pauseGame());
        this.input.keyboard.on('keydown-P', () => this.pauseGame());
        this.input.keyboard.on('keydown-M', () => sfx.toggleMute());

        this.items = this.add.group();
        this.scheduleNextSpawn();
    }

    createHud() {
        const hudBg = this.add.graphics().setDepth(30);

        // 1. Kapsul Skor (Kiri Atas)
        hudBg.fillStyle(0x1e293b, 0.85);
        hudBg.lineStyle(1, 0x334155, 0.9);
        hudBg.fillRoundedRect(16, 14, 178, 42, 12);
        hudBg.strokeRoundedRect(16, 14, 178, 42, 12);

        this.add.text(30, 35, 'SKOR', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '11px',
            fontStyle: '700',
            color: '#94a3b8'
        }).setOrigin(0, 0.5).setDepth(31);

        this.scoreText = this.add.text(180, 35, '0', {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '19px',
            fontStyle: 'bold',
            color: '#f8fafc'
        }).setOrigin(1, 0.5).setDepth(31);

        // 2. Kapsul Level (Tengah Atas)
        hudBg.fillStyle(0x1e293b, 0.85);
        hudBg.lineStyle(1.5, 0x38bdf8, 0.45);
        hudBg.fillRoundedRect(334, 14, 132, 42, 12);
        hudBg.strokeRoundedRect(334, 14, 132, 42, 12);

        this.levelText = this.add.text(400, 35, 'LEVEL 1', {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#38bdf8'
        }).setOrigin(0.5).setDepth(31);

        // 3. Kapsul Skor Tertinggi (Kanan Atas)
        hudBg.fillStyle(0x1e293b, 0.85);
        hudBg.lineStyle(1, 0x334155, 0.9);
        hudBg.fillRoundedRect(542, 14, 188, 42, 12);
        hudBg.strokeRoundedRect(542, 14, 188, 42, 12);

        this.add.text(556, 35, 'TERBAIK', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '11px',
            fontStyle: '700',
            color: '#94a3b8'
        }).setOrigin(0, 0.5).setDepth(31);

        this.highScoreText = this.add.text(716, 35, `${this.highScore}`, {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#fbbf24'
        }).setOrigin(1, 0.5).setDepth(31);

        // 4. Tombol Pause Rounded (Pojok Kanan Atas)
        const pauseGfx = this.add.graphics().setDepth(30);
        const drawPauseButton = (isHovered) => {
            pauseGfx.clear();
            pauseGfx.fillStyle(isHovered ? 0x334155 : 0x1e293b, 0.92);
            pauseGfx.lineStyle(
                isHovered ? 1.5 : 1,
                isHovered ? 0x38bdf8 : 0x475569,
                isHovered ? 0.8 : 0.9
            );
            pauseGfx.fillRoundedRect(742, 14, 42, 42, 12);
            pauseGfx.strokeRoundedRect(742, 14, 42, 42, 12);

            pauseGfx.fillStyle(isHovered ? 0x38bdf8 : 0xf8fafc, 1);
            pauseGfx.fillRoundedRect(757, 27, 4, 16, 1.5);
            pauseGfx.fillRoundedRect(765, 27, 4, 16, 1.5);
        };
        drawPauseButton(false);

        const pauseZone = this.add.zone(763, 35, 42, 42)
            .setDepth(32)
            .setInteractive({ useHandCursor: true });

        pauseZone.on('pointerover', () => drawPauseButton(true));
        pauseZone.on('pointerout', () => drawPauseButton(false));
        pauseZone.on('pointerdown', () => this.pauseGame());

        // 5. Indikator Combo & Status Power-up di Bawah Kapsul Skor
        this.comboText = this.add.text(20, 68, '', {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#fde047'
        }).setDepth(31);

        this.statusText = this.add.text(20, 90, '', {
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '13px',
            fontStyle: 'bold',
            color: '#22d3ee'
        }).setDepth(31);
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
            if (this.pointerMode && pointer.isDown && Math.abs(pointer.x - this.dragStartX) > 12) {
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
        this.player.setVelocityX(0);

        sfx.click();
        this.scene.pause();
        this.scene.launch('PauseScene');
    }

    createProceduralTextures() {
        const gfx = this.make.graphics({ x: 0, y: 0, add: false });
        // 1. Tekstur Ledakan 8x8
        if (!this.textures.exists('spark')) {
            gfx.fillStyle(0xffffff, 1);
            gfx.fillCircle(4, 4, 4);
            gfx.generateTexture('spark', 8, 8);
            gfx.clear();
        }
        // 2. Tekstur Pesawat 96x34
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
        // 3. Tekstur Koin 32x32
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
        // 4. Tekstur Bomb 36x38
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
        // 5. Tekstur Shield 34x36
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
        // 6. Tekstur Magnet 34x34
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
        
        // 7. Tekstur Meteor Berapi (42x42)
        if (!this.textures.exists('meteor')) {
            // Pendaran atmosfer panas di sekeliling batu
            gfx.fillStyle(0xf97316, 0.32);
            gfx.fillCircle(21, 21, 20);

            // Badan batu meteor tidak beraturan (8 sudut)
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

            // Kawah gelap di permukaan batu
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
        const x = Phaser.Math.Between(30, 770);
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
            // Muncul di sisi kiri untuk meluncur diagonal ke kanan, atau sebaliknya
            const fromLeft = Phaser.Math.Between(0, 1) === 0;
            item.x = fromLeft ? Phaser.Math.Between(45, 260) : Phaser.Math.Between(540, 755);

            const vx = Phaser.Math.Between(150, 250) * (fromLeft ? 1 : -1);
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

        // Animasi pendaran energi perisai berdenyut terus-menerus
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
            this.levelText.setText(`LEVEL ${this.level}`);
            if (this.level === 3) {
            this.showFloatingBanner(400, 130, 'PERINGATAN: HUJAN METEOR!', '#fb923c');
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
            const safeX = Phaser.Math.Clamp(missedX, 80, 720);
            this.showFloatingBanner(safeX, 570, 'COMBO PUTUS!', '#fb7185');
        }
        this.combo = 0;
        this.comboText.setText('');
    }

    updateComboUI() {
        if (this.combo < 2) {
            this.comboText.setText('');
            return;
        }

        const multiplier = this.getComboMultiplier();
        const colors = ['#fde047', '#4ade80', '#38bdf8', '#c084fc', '#fb7185'];
        this.comboText.setColor(colors[multiplier - 1]);
        this.comboText.setText(`COMBO ${this.combo}x • ${multiplier}x POIN`);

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
        const banner = this.add.text(x, y, text, {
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
        const statuses = [];
        if (this.hasShield) {
            statuses.push('[PERISAI AKTIF]');
        }
        if (this.magnetTimeLeft > 0) {
            const seconds = (this.magnetTimeLeft / 1000).toFixed(1);
            statuses.push(`[MAGNET ${seconds}d]`);
        }
        this.statusText.setText(statuses.join('  '));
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
        // Perbarui kecepatan bintang latar mengikuti akselerasi level
        const starSpeedBoost = this.isGameOver ? 0.3 : 1 + (this.level - 1) * 0.18;
        this.starfield.update(time, delta, starSpeedBoost);

        if (this.isGameOver) return;

        const pointer = this.input.activePointer;

        if (this.cursors.left.isDown) {
            this.player.setVelocityX(-420);
        } else if (this.cursors.right.isDown) {
            this.player.setVelocityX(420);
        } else if (pointer.isDown) {
            if (this.pointerMode === 'drag') {
                const targetX = Phaser.Math.Clamp(pointer.x, 48, 752);
                const diff = targetX - this.player.x;
                const velocity = Phaser.Math.Clamp(diff * 18, -900, 900);
                this.player.setVelocityX(Math.abs(diff) > 2 ? velocity : 0);
            } else {
                this.player.setVelocityX(pointer.x < 400 ? -420 : 420);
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
            if (this.magnetTimeLeft > 0 && item.itemType === 'coin') {
                const distance = Phaser.Math.Distance.Between(
                    item.x, item.y,
                    this.player.x, this.player.y
                );
                if (distance <= 260) {
                    this.physics.moveToObject(item, this.player, 520);
                }
            }

            if (item.y > 630) {
                if (item.itemType === 'coin' && !item.collected) {
                    this.resetCombo(item.x);
                }
                item.destroy();
            }

            if (item.itemType === 'meteor') {
                if (item.x <= 24) {
                    item.x = 24;
                    item.body.setVelocityX(Math.abs(item.body.velocity.x));
                } else if (item.x >= 776) {
                    item.x = 776;
                    item.body.setVelocityX(-Math.abs(item.body.velocity.x));
                }
            }
        });
    }
    createThrusters() {
        const baseConfig = {
            speedX: { min: -16, max: 16 },
            speedY: { min: 95, max: 165 },
            scale: { start: 0.85, end: 0 },
            alpha: { start: 0.9, end: 0 },
            tint: [0xffffff, 0x38bdf8, 0x0284c7], // Inti putih ke sky-400 dan sky-600
            blendMode: 'ADD',
            lifespan: 220,
            frequency: 42
        };

        // Pendorong kiri (offset x: -25, y: +15 dari titik tengah pesawat)
        this.leftThruster = this.add.particles(0, 0, 'spark', {
            ...baseConfig,
            follow: this.player,
            followOffset: { x: -25, y: 15 }
        }).setDepth(5);

        // Pendorong kanan (offset x: +25, y: +15 dari titik tengah pesawat)
        this.rightThruster = this.add.particles(0, 0, 'spark', {
            ...baseConfig,
            follow: this.player,
            followOffset: { x: 25, y: 15 }
        }).setDepth(5);

        this.thrusterState = 'idle';
    }

    updateThrusters(vx) {
        // Kemiringan (banking tilt) halus maksimal ±6 derajat sesuai arah gerak
        const targetAngle = Phaser.Math.Clamp(vx * 0.015, -6, 6);
        this.player.setAngle(Phaser.Math.Linear(this.player.angle, targetAngle, 0.2));

        // Tentukan status dorongan berdasarkan kecepatan horizontal
        let nextState = 'idle';
        if (vx < -40) {
            nextState = 'left';  // Bergerak ke kiri -> pendorong kanan bekerja ekstra
        } else if (vx > 40) {
            nextState = 'right'; // Bergerak ke kanan -> pendorong kiri bekerja ekstra
        }

        // Perbarui parameter emitter hanya saat status berubah agar hemat CPU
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
}