const app = document.getElementById('app');
const startOverlay = document.getElementById('start-overlay');
// Relative path to video in sibling folder "影片" (URL encoded)
const VIDEO_SOURCE = '../%E5%BD%B1%E7%89%87/there%20is%20only%20one%20channel.mp4';

// Config for different modes
const MODES = [
    { name: 'SOLO', cols: 1, rows: 1 },
    { name: 'DUO', cols: 2, rows: 1 },
    { name: 'QUAD', cols: 2, rows: 2 },
    { name: 'NINE', cols: 3, rows: 3 },
    { name: 'SIXTEEN', cols: 4, rows: 4 },
    { name: 'WALL', cols: 6, rows: 6 } // High CPU usage maybe
];

const FILTERS = [
    'filter-normal',
    'filter-invert',
    'filter-contrast',
    'filter-hue-rotate-90',
    'filter-hue-rotate-180',
    'filter-hue-rotate-270',
    'filter-posterize',
    'filter-glitch'
];

let currentVideoElements = [];
let audioEnabled = false;

function createVideoElement() {
    const wrapper = document.createElement('div');
    wrapper.className = 'video-cell';

    // Random initial filter
    const filter = FILTERS[Math.floor(Math.random() * FILTERS.length)];
    wrapper.classList.add(filter);

    const video = document.createElement('video');
    video.src = VIDEO_SOURCE;
    video.autoplay = true;
    video.loop = true;
    video.muted = true; // Always start muted
    video.playsInline = true;
    video.className = 'video-content';

    wrapper.appendChild(video);
    return { wrapper, video };
}

function updateGrid(cols, rows) {
    app.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    app.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

    const totalNeeded = cols * rows;
    const currentCount = currentVideoElements.length;

    if (currentCount < totalNeeded) {
        // Add more
        for (let i = 0; i < totalNeeded - currentCount; i++) {
            const { wrapper, video } = createVideoElement();
            app.appendChild(wrapper);
            currentVideoElements.push({ wrapper, video });

            // Try to sync time with the first video if it exists
            if (currentVideoElements.length > 1) {
                const primeVideo = currentVideoElements[0].video;
                if (primeVideo.readyState >= 1) { // metadata loaded
                    video.currentTime = primeVideo.currentTime;
                }
            }
        }
    } else if (currentCount > totalNeeded) {
        // Remove excess
        for (let i = 0; i < currentCount - totalNeeded; i++) {
            const el = currentVideoElements.pop();
            el.wrapper.remove();
        }
    }

    // Audio Logic: ensure only the first video has audio if enabled
    if (currentVideoElements.length > 0) {
        currentVideoElements.forEach((el, index) => {
            if (index === 0 && audioEnabled) {
                el.video.muted = false;
            } else {
                el.video.muted = true; // Setup others to be muted
            }
        });
    }
}

function glitchEffect() {
    // Randomly change filters on random cells
    const countToChange = Math.floor(Math.random() * currentVideoElements.length);
    for (let i = 0; i < countToChange; i++) {
        const index = Math.floor(Math.random() * currentVideoElements.length);
        const el = currentVideoElements[index];

        // Remove old filter classes
        FILTERS.forEach(f => el.wrapper.classList.remove(f));

        // Add new random filter
        const newFilter = FILTERS[Math.floor(Math.random() * FILTERS.length)];
        el.wrapper.classList.add(newFilter);
    }
}

function cycleMode() {
    const randomMode = MODES[Math.floor(Math.random() * MODES.length)];
    console.log('Switching to mode:', randomMode.name);
    updateGrid(randomMode.cols, randomMode.rows);
}

// User Interaction to enable Audio
startOverlay.addEventListener('click', () => {
    audioEnabled = true;
    startOverlay.classList.add('hidden');

    // Unmute the first video immediately
    if (currentVideoElements.length > 0) {
        currentVideoElements[0].video.muted = false;
        currentVideoElements[0].video.play().catch(e => console.error("Play failed", e));
    }
});

// Initialization
updateGrid(1, 1);

// Loop logic
setInterval(cycleMode, 5000 + Math.random() * 5000); // Change layout every 5-10s
setInterval(glitchEffect, 500); // Glitch colors often

// Global sync check (optional, to keep them somewhat aligned)
setInterval(() => {
    if (currentVideoElements.length > 1) {
        const prime = currentVideoElements[0].video;
        const targetTime = prime.currentTime;
        currentVideoElements.forEach((el, idx) => {
            if (idx === 0) return;
            // distinct visual effect if they drift too far? 
            // For now, hard sync if drift > 0.5s
            if (Math.abs(el.video.currentTime - targetTime) > 0.5) {
                el.video.currentTime = targetTime;
            }
        });
    }
}, 2000);
