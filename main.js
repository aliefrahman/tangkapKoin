import MenuScene from './scenes/MenuScene.js';
import PlayScene from './scenes/PlayScene.js';
import PauseScene from './scenes/PauseScene.js';
import GameOverScene from './scenes/GameOverScene.js';
import { sfx } from './utils/sfx.js';

const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 800,
    height: 600,
    backgroundColor: '#0f172a', // Selaras dengan bg-slate-900 Tailwind
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: { debug: false }
    },
    scene: [MenuScene, PlayScene, PauseScene, GameOverScene]
};

new Phaser.Game(config);

// Sinkronisasi Tombol Audio di Header Tailwind
const muteBtn = document.getElementById('btn-mute');
const muteDot = document.getElementById('mute-dot');
const muteLabel = document.getElementById('mute-label');

function renderMuteButton(isMuted) {
    muteLabel.textContent = isMuted ? 'Suara: Mati' : 'Suara: Aktif';
    muteDot.className = isMuted
        ? 'size-2 rounded-full bg-rose-500'
        : 'size-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]';
}

renderMuteButton(sfx.isMuted);
muteBtn.addEventListener('click', () => sfx.toggleMute());
window.addEventListener('sfx-mute-changed', (e) => renderMuteButton(e.detail));