(() => {
    const section = document.querySelector('#experience');
    const filters = section.querySelector('.xp-filters');
    const cards = section.querySelectorAll('[data-xp]');
    filters.hidden = false;
    filters.addEventListener('click', event => {
        const selected = event.target.closest('[data-filter-xp]');
        if (!selected) return;
        const category = selected.dataset.filterXp;
        for (const button of filters.children) {
            button.setAttribute('aria-pressed', button === selected);
        }
        for (const card of cards) {
            card.hidden = category !== 'All' && category !== card.dataset.xp;
        }
    });
})();
