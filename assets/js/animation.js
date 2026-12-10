/**
 * Third-party animation library initializations
 * AOS and VanillaTilt
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Initialize AOS (Animate On Scroll)
    AOS.init({
        duration: 1000,
        easing: 'ease-in-out',
        once: true,
        mirror: false,
        offset: 50
    });

    // 2. Initialize Vanilla Tilt only on larger feature cards (skip 30+ small skill cards to keep scrolling smooth)
    const tiltTargets = document.querySelectorAll('.service-card[data-tilt], .project-card[data-tilt]');
    if (tiltTargets.length > 0 && typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(tiltTargets, {
            max: 8,
            speed: 400,
            glare: false,
            scale: 1.02
        });
    }
});
