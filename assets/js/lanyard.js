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

    // Place each motif on the strap centerline so it stays intact during swings.
    const loop = document.getElementById('lanyard-loop-back');
    const loopGroup = document.getElementById('ribbon-loop');
    const symbols = ['#strap-paw', '#strap-glint', '#strap-f', '#strap-glint'];
    const motifs = new Map();
    for (const path of [strapLeft, strapRight, loop]) {
        const marks = [];
        const count = path === loop ? 13 : 8;
        for (let index = 0; index < count; index++) {
            const mark = document.createElementNS(path.namespaceURI, 'use');
            mark.setAttribute('href', symbols[index % symbols.length]);
            path.parentElement.append(mark);
            marks.push(mark);
        }
        motifs.set(path, marks);
    }

    function positionMotifs(path) {
        const length = path.getTotalLength();
        motifs.get(path).forEach((mark, index) => {
            const distance = length - 24 - index * 34;
            mark.style.display = distance < 0 ? 'none' : '';
            if (distance < 0) return;
            const point = path.getPointAtLength(distance);
            const next = path.getPointAtLength(distance + 1);
            const tangent = Math.atan2(next.y - point.y, next.x - point.x) * 180 / Math.PI - 90;
            const angle = (tangent + 450) % 180 - 90;
            mark.setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ') rotate(' + angle + ')');
        });
    }
    positionMotifs(loop);

    function updateLanyardPaths(dx, dy) {
        // The loop and clip share the rig's pivot in the 440 x 540 viewBox.
        const rotation = angle * Math.PI / 180;
        const cx = 220 + dx + 11 * Math.sin(rotation);
        const cy = 103 + dy - 11 * Math.cos(rotation);
        const ctrlX = 220 + dx * .45;
        const ctrlY = 23 + dy * .55;
        const leftD = `M110 -90 Q${ctrlX - 65} ${ctrlY} ${cx - 15 * Math.cos(rotation)} ${cy - 15 * Math.sin(rotation)}`;
        const rightD = `M330 -90 Q${ctrlX + 65} ${ctrlY} ${cx + 15 * Math.cos(rotation)} ${cy + 15 * Math.sin(rotation)}`;
        loopGroup.setAttribute('transform', `translate(${dx} ${dy}) rotate(${angle} 220 103)`);

        if (strapLeft) strapLeft.setAttribute('d', leftD);
        if (strapRight) strapRight.setAttribute('d', rightD);
        positionMotifs(strapLeft);
        positionMotifs(strapRight);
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
            const scale = stage.getBoundingClientRect().width / stage.offsetWidth;
            const rawX = pointerStartCardX + (e.clientX - dragStartX) / scale;
            const rawY = pointerStartCardY + (e.clientY - dragStartY) / scale;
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
