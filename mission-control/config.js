// 🎨 Mission Control Configuration
// ==========================================

const CONFIG = {
    // 💰 B*tch Better Have My Money - Rihanna GIF
    // Replace with any GIF URL you like
    backgroundGif: 'https://media.giphy.com/media/MFsqcBSoOKPbjtmvWz/giphy.gif',
    
    // Opacity: 0.1 to 1.0 (lower = more transparent)
    backgroundOpacity: 0.4,
    
    // Blur amount for glassmorphism effect (0-20px)
    glassBlur: 15,
    
    // Dark overlay gradient intensity (0-1)
    overlayIntensity: 0.75
};

// ==========================================
// TO CHANGE THE BACKGROUND:
// 1. Find a GIF you like (giphy.com, tenor.com)
// 2. Copy the direct GIF URL (ends in .gif)
// 3. Update backgroundGif above
// 4. Refresh the page
// ==========================================

// Apply configuration
document.addEventListener('DOMContentLoaded', () => {
    applyBackgroundConfig();
});

function applyBackgroundConfig() {
    const bgGif = document.getElementById('bgGif');
    const bgOverlay = document.querySelector('.bg-overlay');
    
    if (bgGif && CONFIG.backgroundGif) {
        bgGif.src = CONFIG.backgroundGif;
        bgGif.style.opacity = CONFIG.backgroundOpacity;
    }
    
    if (bgOverlay) {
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
        if (CONFIG.glassBlur > 0) {
            el.style.backdropFilter = `blur(${CONFIG.glassBlur}px)`;
            el.style.webkitBackdropFilter = `blur(${CONFIG.glassBlur}px)`;
        }
    });
}
