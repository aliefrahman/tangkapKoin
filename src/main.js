import './style.css';
import Phaser from 'phaser';
import { registerSW } from 'virtual:pwa-register';
import { detectDevice } from './utils/device.js';
import MenuScene from './scenes/MenuScene.js';
import PlayScene from './scenes/PlayScene.js';
import PauseScene from './scenes/PauseScene.js';
import GameOverScene from './scenes/GameOverScene.js';
import { sfx } from './utils/sfx.js';

let deviceInfo = detectDevice();
const deviceBadge = document.getElementById('device-badge');
deviceBadge.textContent = deviceInfo.label;

const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0f172a',
    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: '100%',
        height: '100%'
    },
    physics: {
        default: 'arcade',
        arcade: { debug: false }
    },
    scene: [MenuScene, PlayScene, PauseScene, GameOverScene]
};

const game = new Phaser.Game(config);
game.registry.set('device', deviceInfo);

// Perbarui deteksi perangkat jika ukuran layar atau orientasi berubah
window.addEventListener('resize', () => {
    deviceInfo = detectDevice();
    deviceBadge.textContent = deviceInfo.label;
    game.registry.set('device', deviceInfo);
});

// Sinkronisasi Tombol Audio
const muteBtn = document.getElementById('btn-mute');
const muteDot = document.getElementById('mute-dot');
const muteLabel = document.getElementById('mute-label');

function renderMuteButton(isMuted) {
    muteLabel.textContent = isMuted ? 'Mati' : 'Aktif';
    muteDot.className = isMuted
        ? 'size-2 rounded-full bg-rose-500'
        : 'size-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]';
}

renderMuteButton(sfx.isMuted);
muteBtn.addEventListener('click', () => sfx.toggleMute());
window.addEventListener('sfx-mute-changed', (e) => renderMuteButton(e.detail));

// Tombol Layar Penuh untuk Mobile & iPad/Tablet
const fsBtn = document.getElementById('btn-fullscreen');
const fsLabel = document.getElementById('fullscreen-label');

if (fsBtn) {
    fsBtn.addEventListener('click', async () => {
        try {
            if (!document.fullscreenElement) {
                await document.documentElement.requestFullscreen();
                fsLabel.textContent = 'Keluar';
            } else {
                await document.exitFullscreen();
                fsLabel.textContent = 'Layar Penuh';
            }
        } catch {
            // Abaikan jika browser membatasi fullscreen API (misalnya iOS Safari non-PWA)
        }
    });

    document.addEventListener('fullscreenchange', () => {
        fsLabel.textContent = document.fullscreenElement ? 'Keluar' : 'Layar Penuh';
    });
}

// Registrasi Service Worker PWA
registerSW({ immediate: true });

// Tombol Instalasi PWA
let deferredPrompt = null;
const installBtn = document.getElementById('btn-install');

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.classList.remove('hidden');
    installBtn.classList.add('inline-flex');
});

installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
        installBtn.classList.add('hidden');
        installBtn.classList.remove('inline-flex');
    }
    deferredPrompt = null;
});

window.addEventListener('appinstalled', () => {
    installBtn.classList.add('hidden');
    installBtn.classList.remove('inline-flex');
});