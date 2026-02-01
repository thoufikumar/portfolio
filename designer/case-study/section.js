/* Case Study Page JavaScript */

export function init() {
    setupScrollProgress();
    setupSectionHighlight();
}

/**
 * Update progress bar based on scroll position
 */
function setupScrollProgress() {
    const progressBar = document.querySelector('.case-study-progress-bar');
    if (!progressBar) return;

    const updateProgress = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (scrollTop / docHeight) * 100;
        progressBar.style.width = `${Math.min(progress, 100)}%`;
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
}

/**
 * Highlight active section in navigation based on scroll position
 */
function setupSectionHighlight() {
    const navLinks = document.querySelectorAll('.cs-nav-link');
    const sections = document.querySelectorAll('.cs-section');

    if (!navLinks.length || !sections.length) return;

    const highlightSection = () => {
        const scrollPos = window.scrollY + 150;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.dataset.section === sectionId) {
                        link.classList.add('active');
                    }
                });
            }
        });
    };

    window.addEventListener('scroll', highlightSection, { passive: true });
    highlightSection();

    // Smooth scroll to section on nav click
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.dataset.section;
            const target = document.getElementById(targetId);
            if (target) {
                const headerHeight = 90;
                const targetPos = target.offsetTop - headerHeight;
                window.scrollTo({ top: targetPos, behavior: 'smooth' });
            }
        });
    });
}
