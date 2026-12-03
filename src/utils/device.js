export function detectDevice() {
    const ua = navigator.userAgent || '';
    const hasTouch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const minDimension = Math.min(width, height);

    // Deteksi iPad (termasuk iPadOS 13+ yang melaporkan Macintosh) & Tablet Android
    const isIpadOS = /macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
    const isExplicitTablet = /ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua);
    const isLargeTouchScreen = hasTouch && minDimension >= 600 && minDimension <= 1150;

    // Deteksi Ponsel (Mobile)
    const isExplicitMobile = /iphone|ipod|android.*mobile|windows phone|blackberry|bb10|opera mini|iemobile/i.test(ua);
    const isSmallTouchScreen = hasTouch && minDimension < 600;

    let mode = 'desktop';
    let label = 'PC / DESKTOP';

    if (isIpadOS || isExplicitTablet || isLargeTouchScreen) {
        mode = 'tablet';
        label = 'IPAD / TABLET';
    } else if (isExplicitMobile || isSmallTouchScreen) {
        mode = 'mobile';
        label = 'MOBILE';
    }

    const orientation = width >= height ? 'landscape' : 'portrait';

    document.documentElement.dataset.device = mode;
    document.documentElement.dataset.orientation = orientation;

    return {
        mode,
        label,
        orientation,
        isTouch: mode !== 'desktop',
        showVirtualButtons: mode === 'tablet' || mode === 'mobile',
        // Jarak pesawat dari dasar layar agar tidak tertutup jari/tombol virtual
        playerBottomOffset: mode === 'mobile' ? 124 : mode === 'tablet' ? 92 : 52,
        // Lebar maksimal kartu modal (Menu, Pause, Game Over)
        cardMaxWidth: mode === 'mobile' ? 360 : mode === 'tablet' ? 500 : 460
    };
}