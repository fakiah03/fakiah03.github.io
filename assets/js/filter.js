/**
 * Creative gallery and poster lightbox interactions.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Full-Width Editorial Project Carousel + Category Filtering
    const projectFilterBtns = document.querySelectorAll('[data-project-filter]');
    const allProjectCards = Array.from(document.querySelectorAll('.projects-grid .project-card'));
    const prevProjBtn = document.getElementById('proj-prev');
    const nextProjBtn = document.getElementById('proj-next');
    const projCounter = document.getElementById('proj-counter');
    const projDotsWrap = document.getElementById('proj-dots');
    const showcaseWrap = document.querySelector('.projects-showcase');

    if (allProjectCards.length > 0) {
        let filteredCards = [...allProjectCards];
        let currentIdx = 0;

        const pad2 = (n) => String(n).padStart(2, '0');

        function renderDots() {
            if (!projDotsWrap) return;
            projDotsWrap.innerHTML = '';
            filteredCards.forEach((card, i) => {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.className = `proj-dot${i === currentIdx ? ' active' : ''}`;
                const title = card.querySelector('h3')?.textContent?.trim() || `Project ${i + 1}`;
                dot.setAttribute('aria-label', `Show ${title}`);
                dot.addEventListener('click', () => showProject(i));
                projDotsWrap.appendChild(dot);
            });
        }

        function showProject(index) {
            if (filteredCards.length === 0) return;
            currentIdx = (index + filteredCards.length) % filteredCards.length;

            allProjectCards.forEach((c) => c.classList.remove('is-active'));
            const activeCard = filteredCards[currentIdx];
            activeCard.classList.add('is-active');

            if (projCounter) {
                projCounter.textContent = `${pad2(currentIdx + 1)} / ${pad2(filteredCards.length)}`;
            }

            if (projDotsWrap) {
                projDotsWrap.querySelectorAll('.proj-dot').forEach((d, i) => {
                    d.classList.toggle('active', i === currentIdx);
                });
            }
        }

        // Clicking the large project preview opens its UI/UX modal
        allProjectCards.forEach((card) => {
            const imgWrap = card.querySelector('.project-img');
            const modalBtn = card.querySelector('.btn-view-modal');
            if (imgWrap && modalBtn) {
                imgWrap.addEventListener('click', () => modalBtn.click());
            }
        });

        if (prevProjBtn) prevProjBtn.addEventListener('click', () => showProject(currentIdx - 1));
        if (nextProjBtn) nextProjBtn.addEventListener('click', () => showProject(currentIdx + 1));

        // Category Filter Buttons
        projectFilterBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                projectFilterBtns.forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');

                const filter = btn.getAttribute('data-project-filter');
                if (filter === 'all') {
                    filteredCards = [...allProjectCards];
                } else {
                    filteredCards = allProjectCards.filter((card) =>
                        (card.getAttribute('data-category') || '').split(/\s+/).includes(filter)
                    );
                }
                currentIdx = 0;
                renderDots();
                showProject(0);
            });
        });

        // Mobile Touch Swipe Support
        if (showcaseWrap) {
            let touchStartX = 0;
            showcaseWrap.addEventListener('touchstart', (e) => {
                touchStartX = e.changedTouches[0].clientX;
            }, { passive: true });
            showcaseWrap.addEventListener('touchend', (e) => {
                const diff = e.changedTouches[0].clientX - touchStartX;
                if (Math.abs(diff) > 50) {
                    if (diff < 0) showProject(currentIdx + 1);
                    else showProject(currentIdx - 1);
                }
            }, { passive: true });
        }

        renderDots();
        showProject(0);
    }

    // All Posters Gallery Modal
    const galleryModal = document.getElementById('gallery-modal');
    const viewAllBtn = document.getElementById('view-all-posters-btn');
    const closeGalleryBtn = document.getElementById('close-gallery-modal');

    if (galleryModal && viewAllBtn) {
        viewAllBtn.addEventListener('click', () => {
            galleryModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });

        const closeGallery = () => {
            galleryModal.classList.remove('active');
            if (!document.getElementById('creative-modal').classList.contains('active')) {
                document.body.style.overflow = '';
            }
        };

        if (closeGalleryBtn) closeGalleryBtn.addEventListener('click', closeGallery);

        galleryModal.addEventListener('click', (e) => {
            if (e.target === galleryModal) closeGallery();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && galleryModal.classList.contains('active') && !document.getElementById('creative-modal').classList.contains('active')) {
                closeGallery();
            }
        });
    }

    // Creative Works Lightbox Modal with Zoom
    const creativeModal = document.getElementById('creative-modal');
    const closeCreativeModalBtn = document.getElementById('close-creative-modal');
    const viewCreativeBtns = document.querySelectorAll('.view-creative-btn');
    const modalImg = document.getElementById('modal-creative-img');
    const imgWrap = document.getElementById('lightbox-img-wrap');

    let currentZoom = 1;
    const minZoom = 0.5;
    const maxZoom = 4;

    function applyZoom() {
        if (modalImg) {
            modalImg.style.transform = `scale(${currentZoom})`;
            if (imgWrap) {
                imgWrap.style.cursor = currentZoom > 1 ? 'grab' : 'default';
            }
        }
    }

    function resetZoom() {
        currentZoom = 1;
        applyZoom();
    }

    if (creativeModal && modalImg) {
        // Zoom buttons
        const zoomInBtn = document.getElementById('zoom-in-btn');
        const zoomOutBtn = document.getElementById('zoom-out-btn');
        const zoomResetBtn = document.getElementById('zoom-reset-btn');

        if (zoomInBtn) zoomInBtn.addEventListener('click', () => { currentZoom = Math.min(maxZoom, currentZoom + 0.5); applyZoom(); });
        if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => { currentZoom = Math.max(minZoom, currentZoom - 0.5); applyZoom(); });
        if (zoomResetBtn) zoomResetBtn.addEventListener('click', resetZoom);

        // Mousewheel zoom
        if (imgWrap) {
            imgWrap.addEventListener('wheel', (e) => {
                e.preventDefault();
                if (e.deltaY < 0) {
                    currentZoom = Math.min(maxZoom, currentZoom + 0.25);
                } else {
                    currentZoom = Math.max(minZoom, currentZoom - 0.25);
                }
                applyZoom();
            });

            // Drag to pan when zoomed
            let isDragging = false;
            let startX, startY, scrollLeft, scrollTop;

            imgWrap.addEventListener('mousedown', (e) => {
                if (currentZoom <= 1) return;
                isDragging = true;
                imgWrap.style.cursor = 'grabbing';
                startX = e.pageX - imgWrap.offsetLeft;
                startY = e.pageY - imgWrap.offsetTop;
                scrollLeft = imgWrap.scrollLeft;
                scrollTop = imgWrap.scrollTop;
            });

            imgWrap.addEventListener('mouseleave', () => { isDragging = false; if (currentZoom > 1) imgWrap.style.cursor = 'grab'; });
            imgWrap.addEventListener('mouseup', () => { isDragging = false; if (currentZoom > 1) imgWrap.style.cursor = 'grab'; });

            imgWrap.addEventListener('mousemove', (e) => {
                if (!isDragging) return;
                e.preventDefault();
                const x = e.pageX - imgWrap.offsetLeft;
                const y = e.pageY - imgWrap.offsetTop;
                const walkX = (x - startX) * 1.5;
                const walkY = (y - startY) * 1.5;
                imgWrap.scrollLeft = scrollLeft - walkX;
                imgWrap.scrollTop = scrollTop - walkY;
            });
        }

        viewCreativeBtns.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const title = this.getAttribute('data-title');
                const tools = this.getAttribute('data-tools');
                const img = this.getAttribute('data-img');

                document.getElementById('modal-creative-title').textContent = title;
                modalImg.src = img;
                resetZoom();
                
                // Render tools
                const toolsContainer = document.getElementById('modal-creative-tools');
                if (toolsContainer) {
                    toolsContainer.innerHTML = '';
                    if (tools) {
                        tools.split(',').forEach(t => {
                            const span = document.createElement('span');
                            span.textContent = t.trim();
                            toolsContainer.appendChild(span);
                        });
                    }
                }

                creativeModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        });

        const closeCreativeModal = () => {
            creativeModal.classList.remove('active');
            resetZoom();
            if (!galleryModal || !galleryModal.classList.contains('active')) {
                document.body.style.overflow = '';
            }
        };

        if (closeCreativeModalBtn) {
            closeCreativeModalBtn.addEventListener('click', closeCreativeModal);
        }

        creativeModal.addEventListener('click', function(e) {
            if (e.target === creativeModal) {
                closeCreativeModal();
            }
        });

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && creativeModal.classList.contains('active')) {
                closeCreativeModal();
            }
        });
    }

    // Initialize
    updateSlider();
});
