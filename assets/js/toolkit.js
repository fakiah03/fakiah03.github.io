(() => {
    const root = document.querySelector('#skills');
    const dialog = root.querySelector('dialog');
    const list = dialog.querySelector('dl');

    for (const card of root.querySelectorAll('.tk-card')) {
        const button = card.querySelector('button');
        card.addEventListener('click', () => {
            dialog.querySelector('h3').textContent = button.textContent;
            list.replaceChildren();
            for (const tile of card.querySelectorAll('.tk-tile')) {
                const term = document.createElement('dt');
                const description = document.createElement('dd');
                term.textContent = tile.textContent;
                description.textContent = tile.dataset.tip;
                list.append(term, description);
            }
            dialog.querySelector('.tk-info').replaceChildren(card.querySelector('template').content.cloneNode(true));
            button.focus({preventScroll: true});
            dialog.showModal();
            dialog.scrollTop = 0;
        });
    }
    dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
})();
