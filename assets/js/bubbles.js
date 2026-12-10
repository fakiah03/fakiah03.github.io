/**
 * High-Performance Interactive Translucent Glowing Bubbles Background
 * Uses pre-rendered offscreen bubble sprites (zero per-frame gradient allocation),
 * 1x backing resolution for fast GPU fill, tab-visibility auto-pause,
 * pointer swirl interaction, click-to-pop sparkles, and reduced-motion support.
 */
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('bubbles-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const toggleBtn = document.getElementById('bubbles-toggle');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationId = null;
    let isPaused = motionQuery.matches;
    let isTabHidden = document.hidden;

    const pointer = {
        x: -9999,
        y: -9999,
        active: false
    };

    const palettes = [
        { core: '155, 133, 255', rim: '196, 181, 253', glow: '139, 92, 246' },  // Electric Lavender
        { core: '124, 58, 237',  rim: '167, 139, 250', glow: '124, 58, 237' },  // Deep Violet
        { core: '56, 189, 248',  rim: '186, 230, 253', glow: '56, 189, 248' },  // Sky Cyan
        { core: '232, 121, 249', rim: '245, 208, 254', glow: '217, 70, 239' },  // Neon Orchid
        { core: '99, 102, 241',  rim: '165, 180, 252', glow: '99, 102, 241' }   // Indigo Glow
    ];

    // Pre-render one crisp 128x128 offscreen sprite per palette so drawFrame is just fast drawImage()
    const SPRITE_SIZE = 128;
    const SPRITE_HALF = SPRITE_SIZE / 2;
    const SPRITE_RADIUS = 44;

    const sprites = palettes.map((palette) => {
        const off = document.createElement('canvas');
        off.width = SPRITE_SIZE;
        off.height = SPRITE_SIZE;
        const octx = off.getContext('2d');
        const cx = SPRITE_HALF;
        const cy = SPRITE_HALF;
        const r = SPRITE_RADIUS;

        // Soft outer glow
        const halo = octx.createRadialGradient(cx, cy, r * 0.65, cx, cy, SPRITE_HALF);
        halo.addColorStop(0, `rgba(${palette.glow}, 0.28)`);
        halo.addColorStop(1, `rgba(${palette.glow}, 0)`);
        octx.fillStyle = halo;
        octx.beginPath();
        octx.arc(cx, cy, SPRITE_HALF, 0, Math.PI * 2);
        octx.fill();

        // Glossy glass body
        const bodyGrad = octx.createRadialGradient(
            cx - r * 0.32, cy - r * 0.32, r * 0.08,
            cx, cy, r
        );
        bodyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
        bodyGrad.addColorStop(0.28, `rgba(${palette.rim}, 0.28)`);
        bodyGrad.addColorStop(0.76, `rgba(${palette.core}, 0.16)`);
        bodyGrad.addColorStop(1, `rgba(${palette.rim}, 0.78)`);

        octx.fillStyle = bodyGrad;
        octx.beginPath();
        octx.arc(cx, cy, r, 0, Math.PI * 2);
        octx.fill();

        // Luminous iridescent rim
        octx.strokeStyle = `rgba(${palette.rim}, 0.85)`;
        octx.lineWidth = 1.6;
        octx.stroke();

        // Top-left specular highlight
        octx.save();
        octx.translate(cx - r * 0.34, cy - r * 0.34);
        octx.rotate(-Math.PI / 4);
        octx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        octx.beginPath();
        octx.ellipse(0, 0, r * 0.25, r * 0.11, 0, 0, Math.PI * 2);
        octx.fill();
        octx.restore();

        // Bottom-right secondary reflection
        octx.fillStyle = `rgba(${palette.rim}, 0.75)`;
        octx.beginPath();
        octx.arc(cx + r * 0.38, cy + r * 0.38, r * 0.085, 0, Math.PI * 2);
        octx.fill();

        return off;
    });

    const bubbles = [];
    const sparkles = [];

    function getBubbleCount() {
        if (width < 576) return 18;
        if (width < 992) return 26;
        return 36;
    }

    function createBubble(spawnAtBottom = false) {
        const tierRoll = Math.random();
        let radius;
        let speedY;
        let opacity;

        if (tierRoll < 0.45) {
            radius = 7 + Math.random() * 11;
            speedY = 0.35 + Math.random() * 0.5;
            opacity = 0.45 + Math.random() * 0.35;
        } else if (tierRoll < 0.84) {
            radius = 19 + Math.random() * 22;
            speedY = 0.24 + Math.random() * 0.35;
            opacity = 0.35 + Math.random() * 0.3;
        } else {
            radius = 42 + Math.random() * 34;
            speedY = 0.16 + Math.random() * 0.2;
            opacity = 0.24 + Math.random() * 0.22;
        }

        const paletteIndex = Math.floor(Math.random() * palettes.length);
        const x = Math.random() * width;
        const y = spawnAtBottom ? height + radius + Math.random() * 80 : Math.random() * height;

        return {
            x,
            y,
            vx: 0,
            vy: -speedY,
            baseSpeedY: speedY,
            radius,
            opacity,
            paletteIndex,
            swayAmp: 0.25 + Math.random() * 0.55,
            swaySpeed: 0.009 + Math.random() * 0.014,
            phase: Math.random() * Math.PI * 2
        };
    }

    function spawnPopSparkles(x, y, radius, paletteIndex) {
        const palette = palettes[paletteIndex];
        const count = Math.min(10, Math.max(6, Math.round(radius / 5)));
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
            const speed = 1.2 + Math.random() * 2.2;
            sparkles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: 1.5 + Math.random() * 2.5,
                alpha: 0.9,
                decay: 0.03 + Math.random() * 0.02,
                rim: palette.rim
            });
        }
    }

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;

        // 1x backing store keeps GPU fill ultra-fast while staying soft and crisp
        canvas.width = width;
        canvas.height = height;

        const targetCount = getBubbleCount();
        while (bubbles.length < targetCount) {
            bubbles.push(createBubble(false));
        }
        if (bubbles.length > targetCount) {
            bubbles.length = targetCount;
        }

        if (isPaused) {
            drawFrame(false);
        }
    }

    function drawFrame(advance = true) {
        ctx.clearRect(0, 0, width, height);

        const scaleFactor = SPRITE_SIZE / (SPRITE_RADIUS * 2);

        for (let i = 0; i < bubbles.length; i++) {
            const b = bubbles[i];

            if (advance) {
                b.phase += b.swaySpeed;
                b.x += Math.sin(b.phase) * b.swayAmp + b.vx;
                b.y += b.vy;

                if (pointer.active) {
                    const dx = b.x - pointer.x;
                    const dy = b.y - pointer.y;
                    const influence = 110 + b.radius;
                    const distSq = dx * dx + dy * dy;
                    if (distSq > 0 && distSq < influence * influence) {
                        const dist = Math.sqrt(distSq);
                        const force = (1 - dist / influence) * 0.4;
                        b.vx += (dx / dist) * force;
                        b.vy += (dy / dist) * force * 0.5;
                    }
                }

                b.vx *= 0.95;
                b.vy += (-b.baseSpeedY - b.vy) * 0.05;

                if (b.y < -b.radius - 24) {
                    bubbles[i] = createBubble(true);
                } else if (b.x < -b.radius - 30) {
                    b.x = width + b.radius + 10;
                } else if (b.x > width + b.radius + 30) {
                    b.x = -b.radius - 10;
                }
            }

            const drawSize = b.radius * 2 * scaleFactor;
            const halfDraw = drawSize * 0.5;
            ctx.globalAlpha = b.opacity;
            ctx.drawImage(sprites[b.paletteIndex], b.x - halfDraw, b.y - halfDraw, drawSize, drawSize);
        }

        // Draw click-pop sparkles
        if (sparkles.length > 0) {
            for (let i = sparkles.length - 1; i >= 0; i--) {
                const s = sparkles[i];
                if (advance) {
                    s.x += s.vx;
                    s.y += s.vy;
                    s.vx *= 0.94;
                    s.vy *= 0.94;
                    s.alpha -= s.decay;
                }
                if (s.alpha <= 0) {
                    sparkles.splice(i, 1);
                    continue;
                }
                ctx.globalAlpha = s.alpha;
                ctx.fillStyle = `rgb(${s.rim})`;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        ctx.globalAlpha = 1;
    }

    function loop() {
        if (isPaused || isTabHidden) {
            animationId = null;
            return;
        }
        drawFrame(true);
        animationId = requestAnimationFrame(loop);
    }

    function updateToggleUI() {
        if (!toggleBtn) return;
        const icon = toggleBtn.querySelector('i');
        const label = toggleBtn.querySelector('span');
        if (isPaused) {
            if (icon) icon.className = 'fa-solid fa-play';
            if (label) label.textContent = 'Play Bubbles';
            toggleBtn.setAttribute('aria-label', 'Play floating bubbles animation');
            document.body.classList.add('bubbles-paused');
        } else {
            if (icon) icon.className = 'fa-solid fa-pause';
            if (label) label.textContent = 'Pause Bubbles';
            toggleBtn.setAttribute('aria-label', 'Pause floating bubbles animation');
            document.body.classList.remove('bubbles-paused');
        }
    }

    function start() {
        isPaused = false;
        updateToggleUI();
        if (!animationId && !isTabHidden) {
            animationId = requestAnimationFrame(loop);
        }
    }

    function pause() {
        isPaused = true;
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
        updateToggleUI();
        drawFrame(false);
    }

    window.addEventListener('pointermove', (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
    }, { passive: true });

    window.addEventListener('pointerleave', () => {
        pointer.active = false;
    });

    window.addEventListener('click', (e) => {
        if (isPaused) return;
        if (e.target.closest('a, button, input, textarea, .modal-content, .gallery-modal-content, .creative-lightbox')) {
            return;
        }
        const clickX = e.clientX;
        const clickY = e.clientY;
        for (let i = bubbles.length - 1; i >= 0; i--) {
            const b = bubbles[i];
            if (Math.hypot(b.x - clickX, b.y - clickY) <= b.radius + 14) {
                spawnPopSparkles(b.x, b.y, b.radius, b.paletteIndex);
                bubbles[i] = createBubble(true);
                break;
            }
        }
    });

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            if (isPaused) {
                start();
            } else {
                pause();
            }
        });
    }

    document.addEventListener('visibilitychange', () => {
        isTabHidden = document.hidden;
        if (!isTabHidden && !isPaused && !animationId) {
            animationId = requestAnimationFrame(loop);
        }
    });

    motionQuery.addEventListener('change', (e) => {
        if (e.matches) {
            pause();
        } else {
            start();
        }
    });

    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 120);
    }, { passive: true });

    resize();
    updateToggleUI();
    if (isPaused) {
        drawFrame(false);
    } else {
        animationId = requestAnimationFrame(loop);
    }
});
