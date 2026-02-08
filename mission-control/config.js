// 🎨 Mission Control Configuration
// ==========================================

const CONFIG = {
    // 💰 Show Me The Money GIF
    // Rihanna - B*tch Better Have My Money
    backgroundGif: 'bg-money.gif',
    
    // Opacity: 0.1 to 1.0 (lower = more transparent)
    backgroundOpacity: 0.5,
    
    // Blur amount for glassmorphism effect (0-20px)
    glassBlur: 20,
    
    // Dark overlay gradient intensity (0-1)
    overlayIntensity: 0.7
};

// ==========================================
// TO CHANGE THE BACKGROUND:
// 1. Find an anime GIF you like (giphy.com, tenor.com)
// 2. Copy the direct GIF URL (ends in .gif)
// 3. Paste it above in backgroundGif
// 4. Refresh the page
// ==========================================

// Apply configuration
document.addEventListener('DOMContentLoaded', () => {
    applyBackgroundConfig();
});

function applyBackgroundConfig() {
    const bgContainer = document.querySelector('.bg-container');
    const bgGif = document.querySelector('.bg-gif');
    const bgOverlay = document.querySelector('.bg-overlay');
    
    if (bgGif) {
        bgGif.src = CONFIG.backgroundGif;
        bgGif.style.opacity = CONFIG.backgroundOpacity;
    }
    
    if (bgOverlay) {
        // Dynamic overlay based on config
        const overlayColor = `rgba(13, 17, 23, ${CONFIG.overlayIntensity})`;
        bgOverlay.style.background = `linear-gradient(
            135deg,
            ${overlayColor} 0%,
            rgba(22, 27, 34, ${CONFIG.overlayIntensity - 0.1}) 50%,
            ${overlayColor} 100%
        )`;
    }
    
    // Apply glassmorphism to panels
    document.querySelectorAll('.glass, .column, .header').forEach(el => {
        el.style.backdropFilter = `blur(${CONFIG.glassBlur}px)`;
        el.style.webkitBackdropFilter = `blur(${CONFIG.glassBlur}px)`;
    });
}
