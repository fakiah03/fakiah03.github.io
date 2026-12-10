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

    // 2. Initialize Vanilla Tilt for 3D card effects
    // Mostly handled by data-tilt attribute in HTML, but we can configure globally here
    VanillaTilt.init(document.querySelectorAll("[data-tilt]"), {
        max: 15,
        speed: 400,
        glare: true,
        "max-glare": 0.2,
        scale: 1.05
    });
});
