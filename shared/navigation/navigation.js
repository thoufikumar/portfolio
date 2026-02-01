/* ========================================
   NAVIGATION SCRIPTS
   ======================================== */

/**
 * Initialize navigation functionality
 */
export function init() {
    setupMobileToggle();
    setupScrollShadow();
    setupActiveTracking();
}

/**
 * Mobile menu toggle
 */
function setupMobileToggle() {
    const toggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (!toggle || !navLinks) return;

    toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        navLinks.classList.toggle('open');
    });

    // Close menu when clicking a link
    navLinks.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            toggle.classList.remove('active');
            navLinks.classList.remove('open');
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.main-nav')) {
            toggle.classList.remove('active');
            navLinks.classList.remove('open');
        }
    });
}

/**
 * Add shadow on scroll
 */
function setupScrollShadow() {
    const nav = document.querySelector('.main-nav');
    if (!nav) return;

    const handleScroll = () => {
        if (window.scrollY > 10) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Check initial state
}

/**
 * Track active section while scrolling
 */
function setupActiveTracking() {
    // Listen for hash changes to update active link
    window.addEventListener('hashchange', updateActiveFromHash);
    updateActiveFromHash();
}

/**
 * Update active link based on current hash
 */
function updateActiveFromHash() {
    const hash = window.location.hash.slice(1) || 'designer';
    const [portfolio] = hash.split('/');

    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        const linkPortfolio = href.replace('#', '').split('/')[0];

        // Don't mark contact as active for portfolio view
        if (href.includes('/contact') && !hash.includes('contact')) {
            link.classList.remove('active');
        } else if (linkPortfolio === portfolio && !href.includes('/contact')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}
