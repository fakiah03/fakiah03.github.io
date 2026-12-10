/**
 * Lightweight Editorial Scroll Reveal Initialization (AOS)
 */
document.addEventListener('DOMContentLoaded', () => {
    if (typeof AOS !== 'undefined') {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        AOS.init({
            duration: 700,
            easing: 'ease-out',
            once: true,
            mirror: false,
            offset: 40,
            disable: prefersReduced
        });
    }
});
