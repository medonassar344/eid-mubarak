// ===========================
// Eid Al-Adha Celebration Site
// Complete Animation Engine
// ===========================

(function () {
    'use strict';

    // ---- Config ----
    const CONFIG = {
        PRELOADER_DURATION: 3500,
        PARTICLE_COUNT: 80,
        STAR_COUNT: 120,
        SHOOTING_STAR_INTERVAL: 6000,
        FIREWORK_COLORS: ['#d4af37', '#f0d878', '#f472b6', '#2dd4bf', '#a78bfa', '#fbbf24', '#ffffff'],
        CONFETTI_COLORS: ['#d4af37', '#f0d878', '#f472b6', '#2dd4bf', '#a78bfa', '#fbbf24', '#ef4444', '#22c55e', '#3b82f6'],
        CONFETTI_COUNT: 150,
    };

    // ---- Utilities ----
    function rand(min, max) {
        return Math.random() * (max - min) + min;
    }

    function randInt(min, max) {
        return Math.floor(rand(min, max));
    }

    function pick(arr) {
        return arr[randInt(0, arr.length)];
    }

    // ---- Stars ----
    function createStars() {
        const container = document.getElementById('stars-container');
        for (let i = 0; i < CONFIG.STAR_COUNT; i++) {
            const star = document.createElement('div');
            star.classList.add('star');
            star.style.setProperty('--size', rand(1, 4) + 'px');
            star.style.setProperty('--duration', rand(2, 6) + 's');
            star.style.setProperty('--delay', rand(0, 5) + 's');
            star.style.top = rand(0, 80) + '%';
            star.style.left = rand(0, 100) + '%';
            container.appendChild(star);
        }
    }

    // ---- Shooting Stars ----
    function createShootingStar() {
        const container = document.getElementById('stars-container');
        const star = document.createElement('div');
        star.classList.add('star', 'shooting');
        star.style.top = rand(5, 40) + '%';
        star.style.left = rand(30, 95) + '%';
        star.style.setProperty('--delay', '0s');
        container.appendChild(star);
        setTimeout(() => star.remove(), 3000);
    }

    // ---- Particle System (Golden Dust) ----
    class ParticleSystem {
        constructor(canvas) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');
            this.particles = [];
            this.resize();
            window.addEventListener('resize', () => this.resize());
        }

        resize() {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }

        init() {
            for (let i = 0; i < CONFIG.PARTICLE_COUNT; i++) {
                this.particles.push(this.createParticle());
            }
            this.animate();
        }

        createParticle() {
            return {
                x: rand(0, this.canvas.width),
                y: rand(0, this.canvas.height),
                size: rand(1, 3),
                speedX: rand(-0.3, 0.3),
                speedY: rand(-0.5, -0.1),
                opacity: rand(0.1, 0.6),
                opacityDir: rand(0.002, 0.008),
                hue: rand(35, 55),
            };
        }

        animate() {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            this.particles.forEach(p => {
                p.x += p.speedX;
                p.y += p.speedY;
                p.opacity += p.opacityDir;

                if (p.opacity >= 0.7 || p.opacity <= 0.05) {
                    p.opacityDir *= -1;
                }

                if (p.y < -10) {
                    p.y = this.canvas.height + 10;
                    p.x = rand(0, this.canvas.width);
                }
                if (p.x < -10) p.x = this.canvas.width + 10;
                if (p.x > this.canvas.width + 10) p.x = -10;

                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                this.ctx.fillStyle = `hsla(${p.hue}, 80%, 60%, ${p.opacity})`;
                this.ctx.fill();

                // Glow
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
                this.ctx.fillStyle = `hsla(${p.hue}, 80%, 60%, ${p.opacity * 0.15})`;
                this.ctx.fill();
            });

            requestAnimationFrame(() => this.animate());
        }
    }

    // ---- Fireworks System ----
    class FireworksSystem {
        constructor(canvas) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');
            this.fireworks = [];
            this.particles = [];
            this.active = false;
            this.resize();
            window.addEventListener('resize', () => this.resize());
        }

        resize() {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }

        launch(count = 5) {
            this.active = true;
            for (let i = 0; i < count; i++) {
                setTimeout(() => {
                    this.fireworks.push({
                        x: rand(this.canvas.width * 0.2, this.canvas.width * 0.8),
                        y: this.canvas.height,
                        targetY: rand(this.canvas.height * 0.1, this.canvas.height * 0.4),
                        speed: rand(4, 7),
                        color: pick(CONFIG.FIREWORK_COLORS),
                        trail: [],
                    });
                }, i * 400);
            }
            if (!this._animating) {
                this._animating = true;
                this.animate();
            }
        }

        explode(x, y, color) {
            const particleCount = randInt(50, 100);
            for (let i = 0; i < particleCount; i++) {
                const angle = (Math.PI * 2 / particleCount) * i;
                const speed = rand(1, 6);
                this.particles.push({
                    x, y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 1,
                    decay: rand(0.01, 0.025),
                    color,
                    size: rand(1.5, 3),
                    gravity: 0.03,
                });
            }

            // Sparkle ring
            for (let i = 0; i < 20; i++) {
                const angle = (Math.PI * 2 / 20) * i;
                const speed = rand(6, 9);
                this.particles.push({
                    x, y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 1,
                    decay: rand(0.03, 0.05),
                    color: '#ffffff',
                    size: rand(1, 2),
                    gravity: 0.02,
                });
            }
        }

        animate() {
            this.ctx.globalCompositeOperation = 'destination-out';
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.globalCompositeOperation = 'lighter';

            // Update fireworks
            for (let i = this.fireworks.length - 1; i >= 0; i--) {
                const fw = this.fireworks[i];
                fw.y -= fw.speed;
                fw.trail.push({ x: fw.x, y: fw.y });
                if (fw.trail.length > 15) fw.trail.shift();

                // Draw trail
                fw.trail.forEach((t, idx) => {
                    const alpha = idx / fw.trail.length;
                    this.ctx.beginPath();
                    this.ctx.arc(t.x, t.y, 2, 0, Math.PI * 2);
                    this.ctx.fillStyle = `rgba(212, 175, 55, ${alpha * 0.8})`;
                    this.ctx.fill();
                });

                if (fw.y <= fw.targetY) {
                    this.explode(fw.x, fw.y, fw.color);
                    this.fireworks.splice(i, 1);
                }
            }

            // Update particles
            for (let i = this.particles.length - 1; i >= 0; i--) {
                const p = this.particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.vy += p.gravity;
                p.vx *= 0.99;
                p.life -= p.decay;

                if (p.life <= 0) {
                    this.particles.splice(i, 1);
                    continue;
                }

                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
                this.ctx.fillStyle = p.color;
                this.ctx.globalAlpha = p.life;
                this.ctx.fill();

                // Glow
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size * p.life * 3, 0, Math.PI * 2);
                this.ctx.fillStyle = p.color;
                this.ctx.globalAlpha = p.life * 0.2;
                this.ctx.fill();
            }

            this.ctx.globalAlpha = 1;

            if (this.fireworks.length > 0 || this.particles.length > 0) {
                requestAnimationFrame(() => this.animate());
            } else {
                this._animating = false;
                this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            }
        }
    }

    // ---- Typewriter Effect ----
    function typeWriter(element) {
        const text = element.dataset.text;
        element.textContent = '';
        const cursor = document.createElement('span');
        cursor.classList.add('cursor');
        element.appendChild(cursor);

        let i = 0;
        function type() {
            if (i < text.length) {
                element.insertBefore(document.createTextNode(text[i]), cursor);
                i++;
                setTimeout(type, 80 + rand(0, 60));
            } else {
                setTimeout(() => cursor.style.display = 'none', 2000);
            }
        }
        setTimeout(type, 3200);
    }

    // ---- Confetti ----
    function launchConfetti() {
        const colors = CONFIG.CONFETTI_COLORS;
        for (let i = 0; i < CONFIG.CONFETTI_COUNT; i++) {
            const confetti = document.createElement('div');
            confetti.classList.add('confetti-piece');
            const color = pick(colors);
            const shape = randInt(0, 3);
            confetti.style.left = rand(0, 100) + '%';
            confetti.style.background = color;
            confetti.style.setProperty('--fall-duration', rand(2, 5) + 's');
            confetti.style.setProperty('--delay', rand(0, 1.5) + 's');

            if (shape === 0) {
                confetti.style.borderRadius = '50%';
                confetti.style.width = rand(6, 12) + 'px';
                confetti.style.height = confetti.style.width;
            } else if (shape === 1) {
                confetti.style.width = rand(8, 14) + 'px';
                confetti.style.height = rand(4, 8) + 'px';
                confetti.style.borderRadius = '2px';
            } else {
                confetti.style.width = '0';
                confetti.style.height = '0';
                confetti.style.background = 'transparent';
                confetti.style.borderLeft = `${rand(4, 8)}px solid transparent`;
                confetti.style.borderRight = `${rand(4, 8)}px solid transparent`;
                confetti.style.borderBottom = `${rand(8, 14)}px solid ${color}`;
            }

            document.body.appendChild(confetti);
            setTimeout(() => confetti.remove(), 6000);
        }
    }

    // ---- Sparkle on click ----
    function createSparkles(x, y, count = 12) {
        for (let i = 0; i < count; i++) {
            const sparkle = document.createElement('div');
            sparkle.classList.add('sparkle');
            const angle = (Math.PI * 2 / count) * i;
            const dist = rand(20, 60);
            sparkle.style.left = (x + Math.cos(angle) * dist) + 'px';
            sparkle.style.top = (y + Math.sin(angle) * dist) + 'px';
            sparkle.style.width = rand(3, 8) + 'px';
            sparkle.style.height = sparkle.style.width;
            document.body.appendChild(sparkle);
            setTimeout(() => sparkle.remove(), 800);
        }
    }

    // ---- Intersection Observer (Reveal on Scroll) ----
    function setupScrollReveal() {
        const revealElements = document.querySelectorAll('.reveal-section');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    revealChildren(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        revealElements.forEach(el => observer.observe(el));
    }

    function revealChildren(parent) {
        // Reveal message lines
        const messageLines = parent.querySelectorAll('.message-line');
        messageLines.forEach((line, idx) => {
            const delay = parseInt(line.dataset.delay) || idx * 200;
            setTimeout(() => line.classList.add('visible'), delay + 300);
        });

        // Reveal signature
        const sig = parent.querySelector('.message-signature');
        if (sig) {
            setTimeout(() => sig.classList.add('visible'), messageLines.length * 250 + 800);
        }

        // Reveal wish cards
        const wishCards = parent.querySelectorAll('.wish-card');
        wishCards.forEach(card => {
            const delay = parseInt(card.dataset.delay) || 0;
            setTimeout(() => card.classList.add('visible'), delay + 300);
        });

        // Finale elements
        const mosque = parent.querySelector('.finale-mosque');
        if (mosque) {
            setTimeout(() => {
                mosque.classList.add('visible');
                const path = mosque.querySelector('.mosque-path');
                if (path) path.classList.add('animate');
                const elements = mosque.querySelectorAll('.mosque-element');
                elements.forEach(el => {
                    setTimeout(() => el.classList.add('visible'), 800);
                });
                const crescent = mosque.querySelector('.crescent-top');
                if (crescent) setTimeout(() => crescent.classList.add('animate'), 1500);
            }, 200);
        }

        const finaleTitle = parent.querySelector('.finale-title');
        if (finaleTitle) {
            setTimeout(() => {
                finaleTitle.classList.add('visible');
                const emoji = finaleTitle.querySelector('.finale-emoji');
                if (emoji) setTimeout(() => emoji.classList.add('animate'), 500);
            }, 1200);
        }

        const finaleSub = parent.querySelector('.finale-sub');
        if (finaleSub) setTimeout(() => finaleSub.classList.add('visible'), 1500);
    }

    // ---- Auto Fireworks on Scroll to Finale ----
    function setupFinaleObserver(fireworks) {
        const finale = document.getElementById('section-finale');
        if (!finale) return;

        let firedOnce = false;
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !firedOnce) {
                    firedOnce = true;
                    setTimeout(() => fireworks.launch(3), 1500);
                    setTimeout(() => fireworks.launch(4), 3500);
                }
            });
        }, { threshold: 0.3 });

        observer.observe(finale);
    }

    // ---- Sparkle Trail on Mouse Move ----
    let lastSparkleTime = 0;
    function handleMouseSparkles(e) {
        const now = Date.now();
        if (now - lastSparkleTime < 100) return;
        lastSparkleTime = now;

        if (Math.random() > 0.5) {
            const sparkle = document.createElement('div');
            sparkle.classList.add('sparkle');
            sparkle.style.left = e.clientX + 'px';
            sparkle.style.top = e.clientY + 'px';
            sparkle.style.width = rand(2, 5) + 'px';
            sparkle.style.height = sparkle.style.width;
            document.body.appendChild(sparkle);
            setTimeout(() => sparkle.remove(), 800);
        }
    }

    // ---- Parallax on Mouse Move ----
    function setupParallax() {
        const moonContainer = document.querySelector('.moon-container');
        const lanterns = document.querySelectorAll('.lantern');

        document.addEventListener('mousemove', (e) => {
            const cx = window.innerWidth / 2;
            const cy = window.innerHeight / 2;
            const dx = (e.clientX - cx) / cx;
            const dy = (e.clientY - cy) / cy;

            if (moonContainer) {
                moonContainer.style.transform = `translate(${dx * 15}px, ${dy * 10}px)`;
            }

            lanterns.forEach((l, i) => {
                const factor = (i + 1) * 3;
                l.style.transform = `translateX(${dx * factor}px)`;
            });
        });
    }

    // ---- INIT ----
    function init() {
        // Stars
        createStars();

        // Particle system
        const particleCanvas = document.getElementById('particles-canvas');
        const particleSystem = new ParticleSystem(particleCanvas);
        particleSystem.init();

        // Fireworks system
        const fireworksCanvas = document.getElementById('fireworks-canvas');
        const fireworksSystem = new FireworksSystem(fireworksCanvas);

        // Shooting stars
        setInterval(createShootingStar, CONFIG.SHOOTING_STAR_INTERVAL);
        setTimeout(createShootingStar, 2000);

        // Preloader
        setTimeout(() => {
            const preloader = document.getElementById('preloader');
            preloader.classList.add('fade-out');
            const mainContent = document.getElementById('main-content');
            mainContent.classList.add('show');

            // Initial fireworks burst
            setTimeout(() => fireworksSystem.launch(3), 800);
        }, CONFIG.PRELOADER_DURATION);

        // Typewriter
        const typewriterEl = document.querySelector('.typewriter');
        if (typewriterEl) typeWriter(typewriterEl);

        // Scroll reveal
        setupScrollReveal();

        // Finale observer
        setupFinaleObserver(fireworksSystem);

        // Celebrate button
        const celebrateBtn = document.getElementById('celebrateBtn');
        if (celebrateBtn) {
            celebrateBtn.addEventListener('click', (e) => {
                createSparkles(e.clientX, e.clientY, 20);
                launchConfetti();
                fireworksSystem.launch(8);

                // Second wave
                setTimeout(() => {
                    fireworksSystem.launch(6);
                    launchConfetti();
                }, 1500);

                // Third wave
                setTimeout(() => {
                    fireworksSystem.launch(5);
                }, 3000);
            });
        }

        // Mouse sparkles
        document.addEventListener('mousemove', handleMouseSparkles);

        // Sparkle on click anywhere
        document.addEventListener('click', (e) => {
            createSparkles(e.clientX, e.clientY);
        });

        // Parallax
        setupParallax();

        // Audio toggle (placeholder - no audio file needed)
        const audioBtn = document.getElementById('audioToggle');
        let audioPlaying = false;
        if (audioBtn) {
            audioBtn.addEventListener('click', () => {
                audioPlaying = !audioPlaying;
                audioBtn.querySelector('.audio-icon').textContent = audioPlaying ? '🔊' : '🔇';
            });
        }
    }

    // Start when DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
