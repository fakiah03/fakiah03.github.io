/**
 * Interactive Hanging ID Card & Elastic Lanyard Physics + Lucide Icon Init
 * Lightweight damped spring-pendulum physics with mouse/touch drag,
 * elastic SVG strap deformation, subtle 3D hover tilt, and reduced-motion support.
 */
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons across navbar & hero
    if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
    }

    const stage = document.getElementById('lanyard-stage');
    const rig = document.getElementById('id-card-rig');
    const holder = document.getElementById('id-card-holder');
    const strapLeft = document.getElementById('lanyard-strap-left');
    const strapRight = document.getElementById('lanyard-strap-right');
    const pawsLeft = document.getElementById('lanyard-paws-left');
    const pawsRight = document.getElementById('lanyard-paws-right');
    const hint = document.getElementById('lanyard-hint');

    if (!stage || !rig || !holder) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Spring-pendulum state (displacement in px relative to resting anchor)
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let angle = 0;
    let vAngle = 0;

    // 3D hover tilt
    let tiltX = 0;
    let tiltY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;

    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let pointerStartCardX = 0;
    let pointerStartCardY = 0;
    let lastDragX = 0;
    let startTime = performance.now();
    let rafId = null;

    // Physics constants (tuned for silky, realistic lanyard elasticity)
    const STIFFNESS = 0.085;
    const DAMPING = 0.86;
    const ANGLE_STIFFNESS = 0.09;
    const ANGLE_DAMPING = 0.88;
    const MAX_DRAG_X = 115;
    const MAX_DRAG_Y = 85;

    function clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
    }

    function updateLanyardPaths(dx, dy) {
        // Resting clasp attachment center in SVG viewBox (440 x 540) is (220, 114)
        const cx = 220 + dx;
        const cy = 114 + dy;
        const ctrlX = 220 + dx * 0.45;
        const ctrlY = 54 + dy * 0.55;

        const leftD = `M190 -90 Q ${ctrlX - 18} ${ctrlY - 12}, ${cx - 6} ${cy}`;
        const rightD = `M250 -90 Q ${ctrlX + 18} ${ctrlY - 12}, ${cx + 6} ${cy}`;

        if (strapLeft) strapLeft.setAttribute('d', leftD);
        if (strapRight) strapRight.setAttribute('d', rightD);
        if (pawsLeft) pawsLeft.setAttribute('d', leftD);
        if (pawsRight) pawsRight.setAttribute('d', rightD);
    }

    function render(now) {
        const reduced = motionQuery.matches;

        if (!isDragging) {
            // Gentle idle pendulum sway when motion is allowed
            const t = (now - startTime) * 0.0014;
            const idleTargetX = reduced ? 0 : Math.sin(t) * 6.5;
            const idleTargetY = reduced ? 0 : Math.cos(t * 2) * 1.8;
            const idleTargetAngle = reduced ? 0 : Math.sin(t - 0.35) * 2.4;

            vx = (vx + (idleTargetX - x) * STIFFNESS) * DAMPING;
            vy = (vy + (idleTargetY - y) * STIFFNESS) * DAMPING;
            x += vx;
            y += vy;

            const swayFromVel = vx * 0.55;
            vAngle = (vAngle + (idleTargetAngle + swayFromVel - angle) * ANGLE_STIFFNESS) * ANGLE_DAMPING;
            angle += vAngle;
        } else {
            // Smoothly follow drag rotation
            const targetDragAngle = clamp(-x * 0.16, -24, 24);
            angle += (targetDragAngle - angle) * 0.22;
        }

        // Smooth 3D hover tilt
        tiltX += (targetTiltX - tiltX) * 0.14;
        tiltY += (targetTiltY - tiltY) * 0.14;

        rig.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${angle.toFixed(2)}deg)`;
        holder.style.transform = `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
        updateLanyardPaths(x, y);

        if (!reduced || isDragging || Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05 || Math.abs(x) > 0.1 || Math.abs(y) > 0.1) {
            rafId = requestAnimationFrame(render);
        } else {
            rafId = null;
        }
    }

    function ensureRunning() {
        if (!rafId) {
            rafId = requestAnimationFrame(render);
        }
    }

    // Pointer drag (supports both mouse and touch)
    rig.addEventListener('pointerdown', (e) => {
        isDragging = true;
        rig.classList.add('is-dragging');
        if (hint) hint.classList.add('is-hidden');
        rig.setPointerCapture(e.pointerId);
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        pointerStartCardX = x;
        pointerStartCardY = y;
        lastDragX = e.clientX;
        targetTiltX = 0;
        targetTiltY = 0;
        ensureRunning();
    });

    rig.addEventListener('pointermove', (e) => {
        if (isDragging) {
            const rawX = pointerStartCardX + (e.clientX - dragStartX);
            const rawY = pointerStartCardY + (e.clientY - dragStartY);
            // Elastic resistance curve as you pull further
            x = clamp(rawX, -MAX_DRAG_X, MAX_DRAG_X);
            y = clamp(rawY, -35, MAX_DRAG_Y);
            const deltaX = e.clientX - lastDragX;
            vx = clamp(deltaX * 0.55, -18, 18);
            lastDragX = e.clientX;
            return;
        }

        // Subtle 3D perspective tilt on hover (desktop mouse)
        if (e.pointerType === 'mouse' && !motionQuery.matches) {
            const rect = holder.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / rect.width - 0.5;
            const relY = (e.clientY - rect.top) / rect.height - 0.5;
            targetTiltY = clamp(relX * 14, -9, 9);
            targetTiltX = clamp(-relY * 14, -9, 9);
            ensureRunning();
        }
    });

    function releaseDrag(e) {
        if (!isDragging) return;
        isDragging = false;
        rig.classList.remove('is-dragging');
        if (e && e.pointerId !== undefined && rig.hasPointerCapture(e.pointerId)) {
            rig.releasePointerCapture(e.pointerId);
        }
        ensureRunning();
    }

    rig.addEventListener('pointerup', releaseDrag);
    rig.addEventListener('pointercancel', releaseDrag);

    rig.addEventListener('pointerleave', () => {
        targetTiltX = 0;
        targetTiltY = 0;
    });

    // Keyboard nudge for accessibility
    rig.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { vx -= 10; ensureRunning(); }
        if (e.key === 'ArrowRight') { vx += 10; ensureRunning(); }
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden && rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        } else if (!document.hidden && !motionQuery.matches) {
            ensureRunning();
        }
    });

    motionQuery.addEventListener('change', () => {
        if (motionQuery.matches) {
            x = 0; y = 0; vx = 0; vy = 0; angle = 0; vAngle = 0; tiltX = 0; tiltY = 0;
            rig.style.transform = '';
            holder.style.transform = '';
            updateLanyardPaths(0, 0);
        } else {
            ensureRunning();
        }
    });

    updateLanyardPaths(0, 0);
    if (!motionQuery.matches) {
        ensureRunning();
    }
});
