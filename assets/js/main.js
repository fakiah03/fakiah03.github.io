/**
 * Main JavaScript File
 * Handles core logic like navigation, ripple effects, scroll progress, etc.
 */

document.addEventListener('DOMContentLoaded', () => {
    // 3. Scroll Progress Bar
    const progressBar = document.querySelector('.scroll-progress-bar');
    window.addEventListener('scroll', () => {
        const scrollTop = document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight;
        const clientHeight = document.documentElement.clientHeight;
        const scrolled = (scrollTop / (scrollHeight - clientHeight)) * 100;
        progressBar.style.width = scrolled + '%';
    });

    // 4. Active Navigation Link
    const sections = document.querySelectorAll('#home, #about, #skills, #projects, #experience, #creative, #contact');
    const navLinks = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        // Active link highlighting
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // 5. Mobile Menu Toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-links');

    hamburger.addEventListener('click', () => {
        const expanded = navMenu.classList.toggle('active');
        hamburger.setAttribute('aria-expanded', String(expanded));
    });

    navMenu.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            navMenu.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
            hamburger.focus();
        }
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.setAttribute('aria-expanded', 'false');
            navMenu.classList.remove('active');
        });
    });

    // 6. Button Ripple Effect
    const buttons = document.querySelectorAll('.ripple-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            let x = e.clientX - e.target.getBoundingClientRect().left;
            let y = e.clientY - e.target.getBoundingClientRect().top;
            
            let ripples = document.createElement('span');
            ripples.style.left = x + 'px';
            ripples.style.top = y + 'px';
            ripples.classList.add('ripple');
            this.appendChild(ripples);
            
            setTimeout(() => {
                ripples.remove();
            }, 600);
        });
    });

    // 7. Modals
    const viewBtns = document.querySelectorAll('.btn-view-modal');
    const closeBtns = document.querySelectorAll('.modal-close');
    const overlays = document.querySelectorAll('.modal-overlay');

    viewBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const modalId = btn.getAttribute('data-modal');
            document.getElementById(modalId).classList.add('active');
            document.body.style.overflow = 'hidden'; // prevent scrolling
        });
    });

    closeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal-overlay').classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    overlays.forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if(e.target === overlay) {
                overlay.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    });
    // 8. Inject skill percentage labels to match clean progress bar rows
    document.querySelectorAll('.skill-card').forEach(card => {
        const bar = card.querySelector('.progress-bar');
        const heading = card.querySelector('h4');
        if (bar && heading && !card.querySelector('.skill-pct')) {
            const pct = bar.style.width || '';
            if (pct) {
                const span = document.createElement('span');
                span.className = 'skill-pct';
                span.textContent = pct;
                heading.insertAdjacentElement('afterend', span);
            }
        }
    });
    
});
