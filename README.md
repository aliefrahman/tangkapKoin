# Tangkap Koin — Arcade Edition

Game arkade luar angkasa berbasis web yang dibangun dengan **Phaser**, **Vite**, **Tailwind CSS v4**, dan dukungan **Progressive Web App (PWA)**. Pemain mengendalikan pesawat luar angkasa untuk menangkap koin, membangun kombo, mengambil power-up, dan menghindari bom serta meteor.

## Fitur Utama

- **Tata Letak Adaptif Multi-Perangkat**: Deteksi otomatis untuk **PC / Desktop** (kanvas lebar hingga `1280px` dan tinggi penuh), **iPad / Tablet**, dan **Mobile** lengkap dengan tombol virtual sentuh serta mode layar penuh (*fullscreen*).
- **Gameplay Arkade Progresif**:
  - **Koin & Sistem Kombo**: Menangkap koin beruntun meningkatkan pengganda skor (`combo`) dan naik level secara bertahap.
  - **Power-up**: **Perisai** (menahan 1 kali benturan bom/meteor) dan **Magnet** (menarik koin di sekitar pesawat selama 6 detik).
  - **Rintangan Dinamis**: Bom jatuh dan hujan meteor yang memantul di tepi layar seiring peningkatan level.
- **Audio Prosedural (Web Audio API)**: Efek suara koin, power-up, perisai pecah, ledakan, dan rekor baru tanpa file audio eksternal, dilengkapi sinkronisasi **Mute / Unmute** dua arah (tombol header, menu jeda, dan pintasan `M`) serta `masterGain`.
- **Dukungan PWA**: Dapat diinstal ke perangkat desktop maupun mobile dengan *service worker* (`vite-plugin-pwa`) dan caching aset otomatis.
- **Penyimpanan Lokal**: Skor tertinggi (`tangkap_koin_highscore`) dan status audio (`tangkap_koin_muted`) tersimpan di `localStorage`.

## Teknologi yang Digunakan

- **Phaser** (`^4.2.1`) — Game engine 2D & Arcade Physics (`Phaser.Scale.RESIZE`)
- **Vite** (`^8.4.0`) — Bundler & dev server
- **Tailwind CSS v4** (`@tailwindcss/vite` `^4.3.5`) — Styling UI luar kanvas & varian adaptif perangkat
- **vite-plugin-pwa** (`^1.1.0`) — Manifest PWA & Workbox service worker

## Struktur Proyek

```text
tangkapKoin/
├── index.html                  # Halaman utama & layout adaptif perangkat
├── package.json                # Daftar dependensi dan skrip npm
├── vite.config.js              # Konfigurasi Vite, Tailwind v4, PWA, dan chunking
├── public/                     # Ikon PWA & favicon
└── src/
    ├── main.js                 # Inisialisasi Phaser, PWA, fullscreen, dan tombol mute
    ├── style.css               # Konfigurasi Tailwind CSS v4 & custom variant perangkat
    ├── scenes/
    │   ├── MenuScene.js        # Layar menu utama & skor tertinggi
    │   ├── PlayScene.js        # Logika gameplay, HUD, thruster, power-up, dan kontrol
    │   ├── PauseScene.js       # Overlay menu jeda & kontrol suara
    │   └── GameOverScene.js    # Ringkasan skor, max combo, dan rekor baru
    └── utils/
        ├── device.js           # Deteksi perangkat (desktop / tablet / mobile) & orientasi
        ├── sfx.js              # Synthesizer efek suara Web Audio API + mute sync
        └── starfield.js        # Latar belakang bintang parallax responsif
```

## Kontrol Permainan

- **PC / Desktop**:
  - `←` / `→` atau geser/klik mouse untuk menggerakkan pesawat
  - `P` atau `ESC` untuk jeda (*pause*)
  - `M` untuk membisukan / mengaktifkan suara (*mute / unmute*)
- **iPad / Tablet & Mobile**:
  - Tombol virtual kiri/kanan di sudut bawah atau geser layar (*drag*)
  - Tombol **Layar Penuh** dan **Suara** di bilah header

## Cara Menjalankan di Lokal

1. **Instal dependensi:**
   ```bash
   npm install --legacy-peer-deps
   ```
   *(Flag `--legacy-peer-deps` digunakan karena `vite-plugin-pwa@1.1.0` mendeklarasikan peer dependency hingga Vite 7, sementara proyek ini menggunakan Vite 8.)*

2. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```

3. **Build untuk produksi:**
   ```bash
   npm run build
   ```
   Hasil build siap tayang berada di folder `dist/`.

4. **Pratinjau hasil build:**
   ```bash
   npm run preview
   ```
