(() => {
    const section = document.querySelector('#services');
    const dialog = section.querySelector('dialog');
    for (const item of section.querySelectorAll('.studio-item')) {
        const button = item.querySelector('button');
        button.addEventListener('click', () => {
            dialog.querySelector('h3').textContent = button.textContent;
            dialog.querySelector('div').replaceChildren(item.querySelector('template').content.cloneNode(true));
            dialog.showModal();
        });
    }
    dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const box = dialog.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right ||
            event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
})();
