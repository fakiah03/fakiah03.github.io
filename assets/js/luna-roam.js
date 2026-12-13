(() => {
    const widget = document.querySelector('.luna-roam');
    const pet = widget?.querySelector('.luna-avatar-btn');
    const control = widget?.querySelector('.luna-patrol-control');
    const panel = widget?.querySelector('.luna-bubble');
    if (!pet || !control || !panel) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const restAtEdge = 3100;
    const crossTime = 4200;
    const duration = 2 * (restAtEdge + crossTime);
    let elapsed = 0, last = 0, frame = 0, paused = false, hovered = false;
    let next = null, lastPhase = '';
    const canRun = () => !paused && !hovered && panel.hidden && document.activeElement !== pet
        && !reduce.matches && !document.hidden;
    function paint() {
        const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
        const edge = Math.max(0, viewportWidth - 24 - pet.offsetWidth);
        const stage = elapsed % duration;
        const back = stage >= restAtEdge + crossTime;
        const laneTime = stage % (restAtEdge + crossTime);
        const phase = Math.min(1, Math.max(0, (laneTime - restAtEdge) / crossTime));
        const progress = back ? 1 - phase : phase;
        const x = (reduce.matches ? 0 : progress * edge);
        widget.style.setProperty('--luna-x', x.toFixed(1) + 'px');
        widget.style.setProperty('--luna-facing', back ? '-1' : '1');
        const panelWidth = Math.min(310, viewportWidth - 24);
        const left = Math.min(Math.max(12, 12 + x + (pet.offsetWidth - panelWidth) / 2), viewportWidth - panelWidth - 12);
        widget.style.setProperty('--luna-panel-left', (left - 12 - x).toFixed(1) + 'px');
        const walking = laneTime >= restAtEdge && canRun();
        const key = walking ? 'walk' : 'rest';
        if (lastPhase !== key) {
            widget.classList.toggle('is-travelling', walking);
            lastPhase = key;
        }
        return laneTime;
    }
    function step(now) {
        frame = 0;
        if (!canRun()) { refresh(); return; }
        elapsed = (elapsed + (last ? Math.min(now - last, 40) : 0)) % duration;
        last = now;
        const laneTime = paint();
        if (laneTime < restAtEdge) {
            const remaining = restAtEdge - laneTime;
            next = setTimeout(() => {
                next = null;
                if (!canRun()) { refresh(); return; }
                elapsed = (elapsed + remaining) % duration;
                last = 0;
                frame = requestAnimationFrame(step);
            }, remaining);
        } else {
            frame = requestAnimationFrame(step);
        }
    }
    function refresh() {
        cancelAnimationFrame(frame);
        clearTimeout(next);
        frame = 0; next = null; last = 0;
        control.hidden = reduce.matches;
        paint();
        if (canRun()) frame = requestAnimationFrame(step);
    }
    control.addEventListener('click', () => {
        paused = !paused;
        widget.toggleAttribute('data-paused', paused);
        control.setAttribute('aria-pressed', String(paused));
        control.textContent = paused ? '▶' : 'Ⅱ';
        refresh();
    });
    widget.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hovered = true; refresh(); } });
    widget.addEventListener('pointerleave', () => { hovered = false; refresh(); });
    widget.addEventListener('focusin', refresh);
    widget.addEventListener('focusout', () => setTimeout(refresh, 0));
    new MutationObserver(refresh).observe(panel, {attributes: true, attributeFilter: ['hidden']});
    reduce.addEventListener('change', refresh);
    window.addEventListener('resize', refresh, {passive: true});
    document.addEventListener('visibilitychange', refresh);
    refresh();
})();
