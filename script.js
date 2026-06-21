// Constants and State
const starField = document.getElementById('star-field');
const lanternsContainer = document.getElementById('lanterns-container');
const birthdayCard = document.getElementById('birthday-card');
const masterLanternContainer = document.getElementById('master-lantern-container');
const particleCanvas = document.getElementById('particle-canvas');
const ctx = particleCanvas.getContext('2d');

let particles = [];
let animationFrame;

// Initialization
window.addEventListener('load', () => {
    initStars();
    initLanterns();
    resizeCanvas();
});

window.addEventListener('resize', resizeCanvas);

// 1. Star Field Implementation
function initStars() {
    const starCount = 90;
    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        const size = 1.5 + Math.random() * 3;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.setProperty('--duration', `${2 + Math.random() * 3}s`);
        star.style.animationDelay = `${Math.random() * 5}s`;
        starField.appendChild(star);
    }
}

// 2. Lantern Implementation
function initLanterns() {
    setInterval(() => {
        createLantern();
    }, 2000);
}

function createLantern() {
    const lantern = document.createElement('div');
    lantern.className = 'floating-lantern';
    lantern.style.left = `${Math.random() * 100}%`;
    lantern.style.setProperty('--duration', `${15 + Math.random() * 10}s`);
    
    // Randomize petal size (size via width/height so the fall animation's transform stays intact)
    const size = 12 + Math.random() * 14;
    lantern.style.width = `${size}px`;
    lantern.style.height = `${size}px`;
    lantern.style.opacity = `${0.55 + Math.random() * 0.4}`;

    lanternsContainer.appendChild(lantern);
    
    // Remove after animation
    setTimeout(() => {
        lantern.remove();
    }, 25000);
}

// 3. Reveal Logic & Particles
let cardRevealed = false;

function revealCard() {
    if (cardRevealed) return;
    cardRevealed = true;

    // Transition UI FIRST so the reveal always happens,
    // even if an effect below fails on some browser.
    masterLanternContainer.style.transition = 'all 0.5s ease';
    masterLanternContainer.style.transform = 'scale(0) rotate(180deg)';
    masterLanternContainer.style.opacity = '0';

    setTimeout(() => {
        masterLanternContainer.classList.add('hidden');
        birthdayCard.classList.remove('hidden');
        setTimeout(() => {
            birthdayCard.classList.add('visible');
        }, 50);
    }, 500);

    // Effects are nice-to-have — never let them block the reveal.
    try { playChime(); } catch (e) { console.warn('chime failed:', e); }
    try { createExplosion(window.innerWidth / 2, window.innerHeight / 2); } catch (e) { console.warn('particles failed:', e); }
}

// Attach the handler in JS too (more reliable than inline onclick on all browsers)
window.addEventListener('load', () => {
    const lantern = document.querySelector('.master-lantern');
    if (lantern) {
        lantern.style.cursor = 'pointer';
        lantern.addEventListener('click', revealCard);
    }
});

// 4. Web Audio API Chime (Procedural Sound)
function playChime() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    
    const audioCtx = new AudioContext();
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    
    notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime + i * 0.1);
        
        gain.gain.setValueAtTime(0, audioCtx.currentTime + i * 0.1);
        gain.gain.linearRampToValueAtTime(0.2, audioCtx.currentTime + i * 0.1 + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + i * 0.1 + 1);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start(audioCtx.currentTime + i * 0.1);
        osc.stop(audioCtx.currentTime + i * 0.1 + 1);
    });
}

// 5. Particle System
function resizeCanvas() {
    particleCanvas.width = window.innerWidth;
    particleCanvas.height = window.innerHeight;
}

class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 5 + 2;
        this.speedX = Math.random() * 10 - 5;
        this.speedY = Math.random() * 10 - 5;
        // Rose-gold & soft gold hues
        const hue = Math.random() < 0.5 ? 345 + Math.random() * 15 : 35 + Math.random() * 15;
        this.color = `hsla(${hue}, 70%, ${65 + Math.random() * 15}%, ${0.5 + Math.random() * 0.5})`;
        this.life = 1;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= 0.01;
        if (this.size > 0.1) this.size -= 0.05;
    }
    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function createExplosion(x, y) {
    for (let i = 0; i < 100; i++) {
        particles.push(new Particle(x, y));
    }
    animateParticles();
}

function animateParticles() {
    ctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].life <= 0) {
            particles.splice(i, 1);
            i--;
        }
    }
    if (particles.length > 0) {
        animationFrame = requestAnimationFrame(animateParticles);
    }
}

// 6. Interactive Blessings
function revealGem(element, title, meaning) {
    const display = document.getElementById('gem-display');
    
    // Add active effect to gem
    document.querySelectorAll('.gem').forEach(g => g.style.boxShadow = 'none');
    element.style.boxShadow = `0 0 20px var(--primary-gold)`;
    
    display.style.opacity = '0';
    setTimeout(() => {
        display.innerHTML = `<span style="font-size: 1.2rem;">${title}</span><br><span style="font-size: 0.9rem; opacity: 0.8; font-weight: 300;">${meaning}</span>`;
        display.style.opacity = '1';
    }, 200);
    
    // Create tiny burst at gem
    const rect = element.getBoundingClientRect();
    createMiniBurst(rect.left + rect.width/2, rect.top + rect.height/2);
}

function createMiniBurst(x, y) {
    for (let i = 0; i < 10; i++) {
        const p = new Particle(x, y);
        p.speedX *= 0.5;
        p.speedY *= 0.5;
        particles.push(p);
    }
    if (!animationFrame) animateParticles();
}

// 7. The Surprise — confetti, balloons & a heartfelt overlay
const surpriseOverlay = document.getElementById('surprise-overlay');
let surpriseUsed = false;

function triggerSurprise() {
    // Celebratory sound
    playChime();

    // Confetti rain + balloons
    launchConfetti(140);
    launchBalloons(12);

    // Center burst
    createExplosion(window.innerWidth / 2, window.innerHeight / 2);

    // Reveal overlay
    surpriseOverlay.classList.remove('hidden');
    requestAnimationFrame(() => {
        setTimeout(() => surpriseOverlay.classList.add('visible'), 20);
    });

    surpriseUsed = true;
}

function closeSurprise() {
    surpriseOverlay.classList.remove('visible');
    setTimeout(() => surpriseOverlay.classList.add('hidden'), 500);
}

const PARTY_COLORS = ['#b76e79', '#d8a7ae', '#e8b4b8', '#c9a66b', '#e6cfa0', '#f6cdd0', '#ffffff'];

function launchConfetti(count) {
    for (let i = 0; i < count; i++) {
        const c = document.createElement('div');
        c.className = 'confetti';
        c.style.left = `${Math.random() * 100}vw`;
        c.style.background = PARTY_COLORS[Math.floor(Math.random() * PARTY_COLORS.length)];
        c.style.animationDuration = `${2.5 + Math.random() * 2.5}s`;
        c.style.animationDelay = `${Math.random() * 0.8}s`;
        if (Math.random() > 0.5) c.style.borderRadius = '50%';
        c.style.opacity = `${0.7 + Math.random() * 0.3}`;
        document.body.appendChild(c);
        setTimeout(() => c.remove(), 6000);
    }
}

function launchBalloons(count) {
    for (let i = 0; i < count; i++) {
        const b = document.createElement('div');
        b.className = 'balloon';
        const color = PARTY_COLORS[Math.floor(Math.random() * PARTY_COLORS.length)];
        b.style.background = `radial-gradient(circle at 35% 30%, #ffffff88, ${color})`;
        b.style.left = `${5 + Math.random() * 90}vw`;
        b.style.animationDuration = `${5 + Math.random() * 3}s`;
        b.style.animationDelay = `${Math.random() * 1.2}s`;
        const scale = 0.7 + Math.random() * 0.8;
        b.style.transform = `scale(${scale})`;
        document.body.appendChild(b);
        setTimeout(() => b.remove(), 9000);
    }
}

// 8. Mouse Parallax
window.addEventListener('mousemove', (e) => {
    const moveX = (e.clientX - window.innerWidth / 2) * 0.01;
    const moveY = (e.clientY - window.innerHeight / 2) * 0.01;
    starField.style.transform = `translate(${moveX}px, ${moveY}px)`;
});
