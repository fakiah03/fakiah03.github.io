/**
 * Interactive Translucent Glowing Bubbles Background
 * Renders multi-layered glossy glass/neon bubbles with gentle float,
 * pointer swirl interaction, click-to-pop sparkles, reduced-motion support,
 * and an accessible pause/play toggle.
 */
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('bubbles-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const toggleBtn = document.getElementById('bubbles-toggle');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animationId = null;
    let isPaused = motionQuery.matches;

    const pointer = {
        x: -9999,
        y: -9999,
        active: false
    };

    // Palette tuned to midnight navy + electric purple + cyan + magenta glass aesthetic
    const palettes = [
        { core: '155, 133, 255', rim: '196, 181, 253', glow: '139, 92, 246' },  // Electric Lavender
        { core: '124, 58, 237',  rim: '167, 139, 250', glow: '124, 58, 237' },  // Deep Violet
        { core: '56, 189, 248',  rim: '186, 230, 253', glow: '56, 189, 248' },  // Sky Cyan
        { core: '232, 121, 249', rim: '245, 208, 254', glow: '217, 70, 239' },  // Neon Orchid
        { core: '99, 102, 241',  rim: '165, 180, 252', glow: '99, 102, 241' }   // Indigo Glow
    ];

    const bubbles = [];
    const sparkles = [];

    function getBubbleCount() {
        if (width < 576) return 26;
        if (width < 992) return 38;
        return 52;
    }

    function createBubble(spawnAtBottom = false) {
        const tierRoll = Math.random();
        let radius;
        let speedY;
        let opacity;

        if (tierRoll < 0.48) {
            // Small sparkling micro-bubbles
            radius = 5 + Math.random() * 11;
            speedY = 0.35 + Math.random() * 0.55;
            opacity = 0.28 + Math.random() * 0.32;
        } else if (tierRoll < 0.85) {
            // Medium glossy floating bubbles
            radius = 16 + Math.random() * 24;
            speedY = 0.22 + Math.random() * 0.38;
            opacity = 0.22 + Math.random() * 0.26;
        } else {
            // Large dreamy glass spheres
            radius = 42 + Math.random() * 38;
            speedY = 0.14 + Math.random() * 0.22;
            opacity = 0.14 + Math.random() * 0.18;
        }

        const palette = palettes[Math.floor(Math.random() * palettes.length)];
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
            palette,
            swayAmp: 0.25 + Math.random() * 0.65,
            swaySpeed: 0.008 + Math.random() * 0.015,
            phase: Math.random() * Math.PI * 2,
            wobblePhase: Math.random() * Math.PI * 2
        };
    }

    function spawnPopSparkles(x, y, radius, palette) {
        const count = Math.min(12, Math.max(6, Math.round(radius / 4)));
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
            const speed = 1.1 + Math.random() * 2.4;
            sparkles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: 1.5 + Math.random() * 3,
                alpha: 0.9,
                decay: 0.025 + Math.random() * 0.02,
                palette
            });
        }
    }

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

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

    function drawBubble(b) {
        const { x, y, radius, opacity, palette } = b;

        ctx.save();

        // Subtle soft ambient glow behind larger bubbles
        if (radius > 20) {
            const halo = ctx.createRadialGradient(x, y, radius * 0.5, x, y, radius * 1.45);
            halo.addColorStop(0, `rgba(${palette.glow}, ${opacity * 0.32})`);
            halo.addColorStop(1, `rgba(${palette.glow}, 0)`);
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(x, y, radius * 1.45, 0, Math.PI * 2);
            ctx.fill();
        }

        // Translucent glossy glass body
        const bodyGrad = ctx.createRadialGradient(
            x - radius * 0.32,
            y - radius * 0.32,
            radius * 0.08,
            x,
            y,
            radius
        );
        bodyGrad.addColorStop(0, `rgba(255, 255, 255, ${opacity * 0.65})`);
        bodyGrad.addColorStop(0.28, `rgba(${palette.rim}, ${opacity * 0.25})`);
        bodyGrad.addColorStop(0.75, `rgba(${palette.core}, ${opacity * 0.16})`);
        bodyGrad.addColorStop(1, `rgba(${palette.rim}, ${opacity * 0.72})`);

        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();

        // Luminous iridescent rim
        ctx.strokeStyle = `rgba(${palette.rim}, ${Math.min(0.85, opacity * 1.35)})`;
        ctx.lineWidth = radius > 30 ? 1.35 : 1;
        ctx.stroke();

        // Top-left glossy specular highlight
        ctx.save();
        ctx.translate(x - radius * 0.34, y - radius * 0.34);
        ctx.rotate(-Math.PI / 4);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, opacity * 1.6)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 0.24, radius * 0.11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Small secondary bottom-right reflection
        if (radius >= 14) {
            ctx.fillStyle = `rgba(${palette.rim}, ${Math.min(0.7, opacity * 1.1)})`;
            ctx.beginPath();
            ctx.arc(x + radius * 0.38, y + radius * 0.38, radius * 0.08, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    function drawFrame(advance = true) {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < bubbles.length; i++) {
            const b = bubbles[i];

            if (advance) {
                b.phase += b.swaySpeed;
                b.x += Math.sin(b.phase) * b.swayAmp + b.vx;
                b.y += b.vy;

                // Gentle pointer repulsion swirl
                if (pointer.active) {
                    const dx = b.x - pointer.x;
                    const dy = b.y - pointer.y;
                    const dist = Math.hypot(dx, dy);
                    const influence = 120 + b.radius;
                    if (dist > 0 && dist < influence) {
                        const force = (1 - dist / influence) * 0.42;
                        b.vx += (dx / dist) * force;
                        b.vy += (dy / dist) * force * 0.5;
                    }
                }

                // Smoothly dampen extra velocity back to natural float
                b.vx *= 0.96;
                b.vy += (-b.baseSpeedY - b.vy) * 0.04;

                // Wrap around top / sides seamlessly
                if (b.y < -b.radius - 20) {
                    bubbles[i] = createBubble(true);
                } else if (b.x < -b.radius - 30) {
                    b.x = width + b.radius + 10;
                } else if (b.x > width + b.radius + 30) {
                    b.x = -b.radius - 10;
                }
            }

            drawBubble(b);
        }

        // Draw click-pop sparkles
        for (let i = sparkles.length - 1; i >= 0; i--) {
            const s = sparkles[i];
            if (advance) {
                s.x += s.vx;
                s.y += s.vy;
                s.vx *= 0.95;
                s.vy *= 0.95;
                s.alpha -= s.decay;
            }
            if (s.alpha <= 0) {
                sparkles.splice(i, 1);
                continue;
            }
            ctx.save();
            ctx.fillStyle = `rgba(${s.palette.rim}, ${s.alpha})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    function loop() {
        if (isPaused) return;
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
        if (!animationId) {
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

    // Pointer tracking (non-blocking)
    window.addEventListener('pointermove', (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
    }, { passive: true });

    window.addEventListener('pointerleave', () => {
        pointer.active = false;
    });

    // Click to pop a bubble into glittering droplets (only when not paused)
    window.addEventListener('click', (e) => {
        if (isPaused) return;
        // Ignore clicks on interactive controls so popping feels natural on background
        if (e.target.closest('a, button, input, textarea, .modal-content, .gallery-modal-content, .creative-lightbox')) {
            return;
        }
        const clickX = e.clientX;
        const clickY = e.clientY;
        for (let i = bubbles.length - 1; i >= 0; i--) {
            const b = bubbles[i];
            if (Math.hypot(b.x - clickX, b.y - clickY) <= b.radius + 14) {
                spawnPopSparkles(b.x, b.y, b.radius, b.palette);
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

    motionQuery.addEventListener('change', (e) => {
        if (e.matches) {
            pause();
        } else {
            start();
        }
    });

    window.addEventListener('resize', resize);

    resize();
    updateToggleUI();
    if (isPaused) {
        drawFrame(false);
    } else {
        animationId = requestAnimationFrame(loop);
    }
});
