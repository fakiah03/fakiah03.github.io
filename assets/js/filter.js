/**
 * Creative gallery and poster lightbox interactions.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Keep the original project order across filtering and expansion.
    const work = document.getElementById('projects');
    const grid = work.querySelector('.work-grid');
    const extra = work.querySelector('.work-extra');
    const more = work.querySelector('.work-more');
    const filters = work.querySelectorAll('[data-project-filter]');
    const projects = Array.from(grid.children);
    let expanded = false;
    let matches = projects;

    function updateExpansion() {
        extra.hidden = !expanded;
        more.hidden = matches.length <= 5;
        more.setAttribute('aria-expanded', String(expanded));
        more.querySelector('span').textContent = expanded ? 'Show Less' : 'View All Projects';
        const count = expanded ? matches.length : Math.min(matches.length, 5);
        work.querySelector('.work-status').textContent = `Showing ${count} of ${matches.length} projects`;
        window.AOS?.refresh();
    }

    function showProjects(filter) {
        filters.forEach(button => button.setAttribute('aria-pressed', String(button === filter)));
        const key = filter.dataset.projectFilter;
        matches = projects.filter(card => key === 'all' || card.dataset.category.split(' ').includes(key));
        grid.replaceChildren(...matches.slice(0, 5));
        extra.replaceChildren(...matches.slice(5));
        grid.classList.toggle('short-list', matches.length < 4);
        updateExpansion();
    }

    filters.forEach(button => button.addEventListener('click', () => showProjects(button)));
    more.addEventListener('click', () => {
        expanded = !expanded;
        updateExpansion();
        const target = expanded ? extra : grid;
        if (expanded) extra.querySelector('button').focus({ preventScroll: true });
        else filters.forEach(button => {
            if (button.getAttribute('aria-pressed') === 'true') button.focus({ preventScroll: true });
        });
        target.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });

    projects.forEach(card => {
        const button = card.querySelector('button');
        const dialog = document.getElementById(button.getAttribute('aria-controls'));
        const tags = card.querySelector('.work-tags').cloneNode(true);
        dialog.querySelector('.work-details').before(tags);
        card.addEventListener('click', () => {
            button.focus({ preventScroll: true });
            dialog.showModal();
            dialog.scrollTop = 0;
        });
        dialog.addEventListener('click', event => {
            if (event.target !== dialog) return;
            const rect = dialog.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right ||
                event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
        });
        dialog.addEventListener('keydown', event => {
            if (event.key === 'ArrowLeft') dialog.querySelector('.ui-prev')?.click();
            if (event.key === 'ArrowRight') dialog.querySelector('.ui-next')?.click();
        });
    });
    showProjects(filters[0]);

    const art = document.querySelector('#creative');
    const cards = [...art.querySelectorAll('[data-art-kind]')];
    const artMore = art.querySelector('.art-more');
    const viewer = art.querySelector('dialog');
    const canvas = viewer.querySelector('.art-canvas');
    const image = canvas.querySelector('img');
    const categories = art.querySelectorAll('[data-art-filter]');
    const limit = 6;
    let collection = cards;
    let current = 0;
    let allVisible = false;
    let scale = 1;

    art.querySelector('#art-count').textContent = '(' + cards.length + ')';
    function displayArt() {
        cards.forEach(card => {
            const index = collection.indexOf(card);
            card.hidden = index < 0 || (!allVisible && index >= limit);
        });
        artMore.hidden = collection.length <= limit;
        artMore.setAttribute('aria-expanded', String(allVisible));
        artMore.querySelector('span').textContent = allVisible ? 'Show Less' : 'View All Posters (' + collection.length + ')';
        window.AOS?.refresh();
    }
    categories.forEach(button => button.addEventListener('click', () => {
        categories.forEach(item => item.setAttribute('aria-pressed', String(button === item)));
        const category = button.dataset.artFilter;
        collection = cards.filter(card => category === 'all' || card.dataset.artKind === category);
        allVisible = false;
        displayArt();
    }));
    artMore.addEventListener('click', () => {
        allVisible = !allVisible;
        displayArt();
        const focus = allVisible ? collection[limit].querySelector('button') : art.querySelector('[aria-pressed="true"]');
        focus.focus({ preventScroll: true });
        (allVisible ? collection[limit] : art).scrollIntoView({block:'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    });
    displayArt();

    function zoom(value) {
        const next = Math.max(.5, Math.min(4, value));
        const x = (canvas.scrollLeft + canvas.clientWidth / 2) / Math.max(image.clientWidth, canvas.clientWidth);
        const y = (canvas.scrollTop + canvas.clientHeight / 2) / Math.max(image.clientHeight, canvas.clientHeight);
        scale = next;
        image.style.width = image.style.height = next * 100 + '%';
        canvas.scrollLeft = x * image.clientWidth - canvas.clientWidth / 2;
        canvas.scrollTop = y * image.clientHeight - canvas.clientHeight / 2;
        canvas.classList.toggle('enlarged', next > 1);
        viewer.querySelector('[data-art-action="reset"]').textContent = next * 100 + '%';
    }
    function showArt(index) {
        current = (index + collection.length) % collection.length;
        const card = collection[current];
        const original = card.querySelector('img');
        image.src = original.src;
        image.alt = original.alt;
        viewer.querySelector('h3').textContent = card.dataset.artTitle;
        const tools = [...card.querySelectorAll('.art-tags span')].map(tag => tag.textContent);
        viewer.querySelector('p').textContent = tools.join(', ') + '  \u00b7  ' + (current + 1) + ' / ' + collection.length;
        if (!viewer.open) viewer.showModal();
        zoom(1);
    }
    cards.forEach(card => card.querySelector('button').addEventListener('click', () => showArt(collection.indexOf(card))));
    const controls = {
        close: () => viewer.close(), next: () => showArt(current + 1), prev: () => showArt(current - 1),
        minus: () => zoom(scale - .5), plus: () => zoom(scale + .5), reset: () => zoom(1)
    };
    viewer.querySelectorAll('[data-art-action]').forEach(button =>
        button.addEventListener('click', controls[button.dataset.artAction]));
    viewer.addEventListener('keydown', event => {
        const action = {ArrowLeft:'prev', ArrowRight:'next', '+':'plus', '-':'minus', '0':'reset'}[event.key];
        if (action && !event.ctrlKey && !event.metaKey) {
            event.preventDefault();
            controls[action]();
        }
    });
    canvas.addEventListener('wheel', event => {
        if (event.ctrlKey) return;
        event.preventDefault();
        zoom(scale - Math.sign(event.deltaY) * .25);
    }, {passive:false});
    canvas.addEventListener('pointerdown', event => {
        if (scale > 1 && event.pointerType === 'mouse') canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', event => {
        if (event.pointerType === 'mouse' && canvas.hasPointerCapture(event.pointerId)) {
            canvas.scrollBy(-event.movementX, -event.movementY);
        }
    });
});
