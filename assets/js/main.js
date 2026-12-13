/**
 * Main JavaScript File
 * Handles core logic like navigation, ripple effects, scroll progress, etc.
 */

document.addEventListener('DOMContentLoaded', () => {
    // 3 & 4. Throttled Scroll Progress Bar & Active Navigation Link
    const progressBar = document.querySelector('.scroll-progress-bar');
    const sections = document.querySelectorAll('#home, #about, #skills, #projects, #experience, #creative, #contact');
    const navLinks = document.querySelectorAll('.nav-links a');
    let scrollTicking = false;

    function onScrollUpdate() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const maxScroll = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        if (progressBar && maxScroll > 0) {
            progressBar.style.width = `${(scrollTop / maxScroll) * 100}%`;
        }

        let current = '';
        sections.forEach(section => {
            if (scrollTop >= (section.offsetTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
        });

        scrollTicking = false;
    }

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(onScrollUpdate);
        }
    }, { passive: true });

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

    // 7b. Interactive UI/UX One-by-One Screenshot Gallery inside Project Modals
    document.querySelectorAll('.ui-gallery').forEach(gallery => {
        const slides = Array.from(gallery.querySelectorAll('.ui-slide'));
        const thumbs = Array.from(gallery.querySelectorAll('.ui-thumb'));
        const prevBtn = gallery.querySelector('.ui-prev');
        const nextBtn = gallery.querySelector('.ui-next');
        const counter = gallery.querySelector('.ui-counter');
        const caption = gallery.querySelector('.ui-caption');
        if (slides.length === 0) return;

        let idx = 0;
        function showSlide(n) {
            idx = (n + slides.length) % slides.length;
            slides.forEach((s, i) => s.classList.toggle('active', i === idx));
            thumbs.forEach((t, i) => t.classList.toggle('active', i === idx));
            if (counter) counter.textContent = `${idx + 1} / ${slides.length}`;
            if (caption) caption.textContent = slides[idx].getAttribute('data-caption') || '';
        }

        if (prevBtn) prevBtn.addEventListener('click', () => showSlide(idx - 1));
        if (nextBtn) nextBtn.addEventListener('click', () => showSlide(idx + 1));
        thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => showSlide(i)));
        showSlide(0);
    });

    // Keyboard navigation for active project modals (Esc, Left, Right)
    document.addEventListener('keydown', (e) => {
        const activeModal = document.querySelector('.modal-overlay.active');
        if (!activeModal) return;
        if (e.key === 'Escape') {
            activeModal.classList.remove('active');
            document.body.style.overflow = '';
        } else if (e.key === 'ArrowRight') {
            const next = activeModal.querySelector('.ui-next');
            if (next) next.click();
        } else if (e.key === 'ArrowLeft') {
            const prev = activeModal.querySelector('.ui-prev');
            if (prev) prev.click();
        }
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

    // 9. Interactive Floating Mascot Widget (Luna)
    const lunaToggle = document.getElementById('luna-toggle');
    const lunaBubble = document.getElementById('luna-bubble');
    const lunaClose = document.getElementById('luna-close');
    const lunaReply = document.getElementById('luna-reply');
    const lunaSelect = document.getElementById('luna-question');

    if (lunaToggle && lunaBubble && lunaReply && lunaSelect) {
        const lunaAnswers = {
            who: "That’s my human! Siti Norufakiah is a Computer Science grad from UiTM Machang who turns messy manual work into clean web apps and automated systems.",
            intern: "As an IT & AI Operations Intern at ADDAR GLOBAL, she migrated legacy Excel data to MySQL with Python ETL, built CRM & SleekFlow AI workflows, and launched a homestay booking platform!",
            stack: "Her favorite toolkit: PHP, Python, JavaScript, MySQL, DigitalOcean, Laragon, SleekFlow, ToyyibPay/Billplz APIs, and AI-assisted prototyping.",
            projects: "Start with #01 Enterprise CRM Analytics, #02 PayLens AI (ML payroll forecasting), or #04 THE RISE BY ADDAR — click any screenshot to flip through the UI screens!",
            hire: "Yes! She’s open for full-time Software Developer, Data Analyst, or Full-Stack roles — on-site, hybrid, remote, or relocation.",
            contact: "Email her at fakiahadnan@gmail.com, call +60 10-371-8996, or connect on LinkedIn & GitHub in the footer. She replies fast!"
        };

        const setBubbleOpen = (open) => {
            lunaBubble.hidden = !open;
            lunaToggle.setAttribute('aria-expanded', String(open));
        };

        const symbols = ['💜', '✨', '🐾', '✦', '♡'];
        let lastHoverBurst = 0;

        function spawnLunaEffect(count = 5, withMeow = false) {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

            for (let i = 0; i < count; i++) {
                const p = document.createElement('span');
                p.className = 'luna-particle';
                p.textContent = symbols[Math.floor(Math.random() * symbols.length)];
                const dx = (Math.random() - 0.5) * 76;
                const dy = -(38 + Math.random() * 44);
                const rot = (Math.random() - 0.5) * 40;
                p.style.setProperty('--dx', `${dx.toFixed(0)}px`);
                p.style.setProperty('--dy', `${dy.toFixed(0)}px`);
                p.style.setProperty('--rot', `${rot.toFixed(0)}deg`);
                p.style.animationDelay = `${i * 45}ms`;
                lunaToggle.appendChild(p);
                setTimeout(() => p.remove(), 1050);
            }

            if (withMeow) {
                const tag = document.createElement('span');
                tag.className = 'luna-particle luna-meow-tag';
                tag.textContent = 'Meow! ♡';
                tag.style.setProperty('--dx', '14px');
                tag.style.setProperty('--dy', '-66px');
                tag.style.setProperty('--rot', '-4deg');
                lunaToggle.appendChild(tag);
                setTimeout(() => tag.remove(), 1050);
            }
        }

        function triggerBoop() {
            lunaToggle.classList.remove('is-booped');
            void lunaToggle.offsetWidth; // restart jump animation
            lunaToggle.classList.add('is-booped');
            setTimeout(() => lunaToggle.classList.remove('is-booped'), 580);
        }

        // Sparkle effect when cursor hovers / touches Luna
        lunaToggle.addEventListener('pointerenter', () => {
            const now = Date.now();
            if (now - lastHoverBurst > 500) {
                lastHoverBurst = now;
                spawnLunaEffect(3, false);
            }
        });

        // Happy jump + hearts + Meow! burst on click / tap
        lunaToggle.addEventListener('click', () => {
            triggerBoop();
            spawnLunaEffect(6, true);
            setBubbleOpen(lunaBubble.hidden);
        });

        if (lunaClose) {
            lunaClose.addEventListener('click', () => setBubbleOpen(false));
        }

        lunaSelect.addEventListener('change', () => {
            const key = lunaSelect.value;
            if (key && lunaAnswers[key]) {
                lunaReply.textContent = lunaAnswers[key];
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !lunaBubble.hidden) {
                setBubbleOpen(false);
            }
        });
    }

    // 10. Dual-Layer Smooth Lavender Cursor Spotlight in Hero Section
    const heroSection = document.querySelector('.hero');
    const heroLight = document.querySelector('.hero-cursor-light');
    if (heroSection && heroLight) {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
        let x, y, nx, ny, fx, fy, frame = 0;

        function drawHeroLight() {
            frame = 0;
            nx += (x - nx) * 0.25;
            ny += (y - ny) * 0.25;
            fx += (x - fx) * 0.12;
            fy += (y - fy) * 0.12;
            heroLight.style.setProperty('--nx', `${nx}px`);
            heroLight.style.setProperty('--ny', `${ny}px`);
            heroLight.style.setProperty('--fx', `${fx}px`);
            heroLight.style.setProperty('--fy', `${fy}px`);
            if (Math.abs(x - fx) + Math.abs(y - fy) > 0.3) {
                frame = requestAnimationFrame(drawHeroLight);
            }
        }

        function stopHeroLight() {
            heroLight.classList.remove('on');
            cancelAnimationFrame(frame);
            frame = 0;
            nx = undefined;
        }

        heroSection.addEventListener('pointermove', (e) => {
            if (reducedMotion.matches || !finePointer.matches || e.pointerType !== 'mouse') return;
            const rect = heroSection.getBoundingClientRect();
            x = e.clientX - rect.left;
            y = e.clientY - rect.top;
            if (nx === undefined) {
                nx = fx = x;
                ny = fy = y;
            }
            heroLight.classList.add('on');
            if (!frame) frame = requestAnimationFrame(drawHeroLight);
        }, { passive: true });

        heroSection.addEventListener('pointerleave', stopHeroLight);
        reducedMotion.addEventListener('change', stopHeroLight);
        finePointer.addEventListener('change', stopHeroLight);
    }

});
