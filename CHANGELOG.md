# Changelog

Seluruh perubahan penting pada proyek **Tangkap Koin** dicatat di dokumen ini.

## [Unreleased]

---

## [v2] — 2026-12-03

### Ditambahkan
- Dukungan **Progressive Web App (PWA)** menggunakan `vite-plugin-pwa` lengkap dengan ikon (`apple-touch-icon.png`, `pwa-192x192.png`, `pwa-512x512.png`), tombol instalasi PWA, dan caching Workbox di [vite.config.js](vite.config.js).
- Utilitas deteksi perangkat & orientasi di [src/utils/device.js](src/utils/device.js) untuk mode **PC / Desktop**, **iPad / Tablet**, dan **Mobile** beserta varian Tailwind CSS v4 (`is-desktop`, `is-tablet`, `is-mobile`, `is-portrait`, `is-landscape`) di [src/style.css](src/style.css).
- Kontrol sentuh tombol virtual kiri/kanan pada perangkat tablet & mobile serta tombol **Layar Penuh** di header [index.html](index.html) dan [src/main.js](src/main.js).
- Responsivitas dinamis (`Phaser.Scale.RESIZE`) pada seluruh scene ([MenuScene.js](src/scenes/MenuScene.js), [PlayScene.js](src/scenes/PlayScene.js), [PauseScene.js](src/scenes/PauseScene.js), [GameOverScene.js](src/scenes/GameOverScene.js)) dan latar belakang bintang di [src/utils/starfield.js](src/utils/starfield.js).
- Pemisahan chunk `phaser` pada konfigurasi build Vite di [vite.config.js](vite.config.js).

### Diubah
- Memperbesar ukuran layout **Desktop** pada [index.html](index.html) dari lebar maksimal `820px` (rasio `4/3`) menjadi lebar maksimal `1280px` dan tinggi penuh mengisi area di antara header dan footer (`is-desktop:flex-1 is-desktop:min-h-0`).

### Diperbaiki
- **Memory leak listener pada `PauseScene`**: Mencegah duplikasi `window.addEventListener('sfx-mute-changed', ...)` saat terjadi `resize` dan memastikan listener dibersihkan pada event `shutdown` di [src/scenes/PauseScene.js](src/scenes/PauseScene.js).
- **Sinkronisasi & kontrol audio Mute/Unmute**: Menambahkan dispatch event `sfx-mute-changed` dan `masterGain` node pada [src/utils/sfx.js](src/utils/sfx.js) agar status audio tetap sinkron antara header HTML, menu jeda, dan pintasan `M`.
- **Kesalahan sintaks & logika gerak pesawat**: Memperbaiki duplikasi objek `player`, penempatan `updateThrusters()`/`stop()`, serta penutupan blok `forEach` pada `update()` di [src/scenes/PlayScene.js](src/scenes/PlayScene.js).
- **Struktur root Vite**: Memindahkan `index.html` ke root proyek agar `npm run dev` dan `npm run build` berjalan dengan benar.

---

## [v1] — Migrasi ke Vite & Tailwind CSS v4

### Ditambahkan
- Konfigurasi proyek Vite (`package.json`, `vite.config.js`), `.gitignore`, serta entry CSS [src/style.css](src/style.css).
- Aset ikon awal di folder `public/` (`favicon.svg`, `icons.svg`).

### Diubah
- Memindahkan seluruh kode sumber ke dalam struktur `src/` (`src/main.js`, `src/scenes/*`, `src/utils/*`).
