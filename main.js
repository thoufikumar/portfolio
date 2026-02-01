/* ========================================
   MAIN.JS - Router & Section Loader
   ======================================== */

// Route configuration
const routes = {
    '': 'designer',
    'designer': 'designer',
    'flutter': 'flutter',
    'art': 'art'
};

// Section configuration for each portfolio
const portfolioSections = {
    designer: ['hero', 'about', 'skills', 'case-studies', 'projects', 'creative', 'contact'],
    flutter: ['hero', 'projects', 'contact'],
    art: ['hero', 'gallery', 'about', 'contact']
};

// Case study configurations
const caseStudies = {
    smartmeet: 'designer/case-study/smartmeet.html',
    uber: 'designer/case-study/uber.html'
};

// Cache for loaded content
const contentCache = new Map();
const loadedStyles = new Set();

// Current state
let currentPortfolio = null;
let currentCaseStudy = null;

/**
 * Initialize the application
 */
async function init() {
    // Load navigation
    await loadNavigation();

    // Set up router
    window.addEventListener('hashchange', handleRouteChange);

    // Handle initial route
    await handleRouteChange();

    // Set up modal close handlers
    setupModalHandlers();
}

/**
 * Load the navigation component
 */
async function loadNavigation() {
    try {
        const navHtml = await fetchContent('shared/navigation/navigation.html');
        document.getElementById('nav-container').innerHTML = navHtml;

        await loadStylesheet('shared/navigation/navigation.css');

        // Load and execute navigation JS
        const navModule = await import('./shared/navigation/navigation.js');
        if (navModule.init) {
            navModule.init();
        }
    } catch (error) {
        console.error('Failed to load navigation:', error);
    }
}

/**
 * Handle route changes
 */
async function handleRouteChange() {
    const hash = window.location.hash.slice(1) || '';
    const parts = hash.split('/');
    const portfolio = parts[0] || 'designer';
    const subRoute = parts[1];
    const subId = parts[2];

    // Check if this is a case study route
    if (portfolio === 'designer' && subRoute === 'case-study' && subId) {
        await loadCaseStudy(subId);
        currentPortfolio = null; // Reset so portfolio reloads on back
        currentCaseStudy = subId;
        hideNavigation();
        return;
    }

    // Regular portfolio route
    currentCaseStudy = null;
    showNavigation();

    const targetPortfolio = routes[portfolio] || 'designer';

    // If portfolio changed, load new portfolio
    if (currentPortfolio !== targetPortfolio) {
        await loadPortfolio(targetPortfolio);
        currentPortfolio = targetPortfolio;
    }

    // Scroll to section if specified
    if (subRoute && !caseStudies[subRoute]) {
        scrollToSection(subRoute);
    }

    // Update navigation active state
    updateNavActiveState(targetPortfolio);
}

/**
 * Load a full-page case study
 */
async function loadCaseStudy(caseId) {
    const app = document.getElementById('app');
    const caseStudyPath = caseStudies[caseId];

    if (!caseStudyPath) {
        console.error('Unknown case study:', caseId);
        window.location.hash = '#designer';
        return;
    }

    // Add exit animation
    app.classList.add('page-exit-active');
    await sleep(150);

    // Clear current content
    app.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    try {
        // Load case study HTML
        const html = await fetchContent(caseStudyPath);

        // Load case study styles
        await loadStylesheet('designer/case-study/section.css');

        // Render content
        app.innerHTML = html;
        app.style.paddingTop = '0'; // Remove normal padding for case study

        // Add enter animation
        app.classList.remove('page-exit-active');
        app.classList.add('page-enter');
        void app.offsetHeight;
        app.classList.add('page-enter-active');
        app.classList.remove('page-enter');

        // Initialize case study JS
        try {
            const module = await import('./designer/case-study/section.js');
            if (module.init) {
                module.init();
            }
        } catch (e) {
            console.warn('Case study JS init failed:', e);
        }

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'instant' });

        // Clean up animation
        setTimeout(() => {
            app.classList.remove('page-enter-active');
        }, 350);

    } catch (error) {
        console.error('Failed to load case study:', error);
        window.location.hash = '#designer';
    }
}

/**
 * Hide main navigation for case study pages
 */
function hideNavigation() {
    const nav = document.getElementById('nav-container');
    if (nav) {
        nav.style.display = 'none';
    }
}

/**
 * Show main navigation
 */
function showNavigation() {
    const nav = document.getElementById('nav-container');
    const app = document.getElementById('app');
    if (nav) {
        nav.style.display = '';
    }
    if (app) {
        app.style.paddingTop = '';
    }
}

/**
 * Load all sections for a portfolio
 */
async function loadPortfolio(portfolio) {
    const app = document.getElementById('app');
    const sections = portfolioSections[portfolio];

    if (!sections) {
        console.error('Unknown portfolio:', portfolio);
        return;
    }

    // Add exit animation
    app.classList.add('page-exit-active');
    await sleep(150);

    // Clear current content
    app.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    // Load all sections
    const sectionPromises = sections.map(section =>
        loadSection(portfolio, section)
    );

    try {
        const loadedSections = await Promise.all(sectionPromises);

        // Build page content
        app.innerHTML = loadedSections.map(s => s.html).join('');

        // Add enter animation
        app.classList.remove('page-exit-active');
        app.classList.add('page-enter');

        // Force reflow
        void app.offsetHeight;

        app.classList.add('page-enter-active');
        app.classList.remove('page-enter');

        // Execute section scripts
        for (const section of loadedSections) {
            if (section.initFn) {
                try {
                    await section.initFn();
                } catch (e) {
                    console.warn(`Section ${section.name} init failed:`, e);
                }
            }
        }

        // Clean up animation classes
        setTimeout(() => {
            app.classList.remove('page-enter-active');
        }, 350);

    } catch (error) {
        console.error('Failed to load portfolio:', error);
        app.innerHTML = `
            <div class="container section" style="text-align: center;">
                <h2>Something went wrong</h2>
                <p>Failed to load content. Please refresh the page.</p>
            </div>
        `;
    }
}

/**
 * Load a single section
 */
async function loadSection(portfolio, sectionName) {
    const basePath = `${portfolio}/${sectionName}`;

    try {
        // Load HTML
        const html = await fetchContent(`${basePath}/section.html`);

        // Load CSS (only once per section)
        await loadStylesheet(`${basePath}/section.css`);

        // Import JS module
        let initFn = null;
        try {
            const module = await import(`./${basePath}/section.js`);
            initFn = module.init || null;
        } catch (e) {
            // Section may not have JS, that's okay
        }

        return {
            name: sectionName,
            html,
            initFn
        };
    } catch (error) {
        console.warn(`Failed to load section ${sectionName}:`, error);
        return {
            name: sectionName,
            html: '',
            initFn: null
        };
    }
}

/**
 * Fetch HTML content
 */
async function fetchContent(path) {
    if (contentCache.has(path)) {
        return contentCache.get(path);
    }

    const response = await fetch(path);
    if (!response.ok) {
        throw new Error(`Failed to fetch ${path}: ${response.status}`);
    }

    const content = await response.text();
    contentCache.set(path, content);
    return content;
}

/**
 * Load a stylesheet dynamically
 */
async function loadStylesheet(path) {
    if (loadedStyles.has(path)) {
        return;
    }

    return new Promise((resolve, reject) => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = path;
        link.onload = () => {
            loadedStyles.add(path);
            resolve();
        };
        link.onerror = () => {
            // Don't fail if stylesheet doesn't exist
            resolve();
        };
        document.getElementById('dynamic-styles').appendChild(link);
    });
}

/**
 * Scroll to a section
 */
function scrollToSection(sectionId) {
    setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
            const navHeight = parseInt(getComputedStyle(document.documentElement)
                .getPropertyValue('--nav-height')) || 72;
            const top = element.offsetTop - navHeight - 20;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    }, 100);
}

/**
 * Update navigation active state
 */
function updateNavActiveState(portfolio) {
    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href === `#${portfolio}` || (href === '#designer' && portfolio === 'designer')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

/**
 * Set up modal handlers
 */
function setupModalHandlers() {
    const modalBackdrop = document.getElementById('modal-container');
    const modalClose = modalBackdrop.querySelector('.modal-close');

    // Close on backdrop click
    modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) {
            closeModal();
        }
    });

    // Close on X button click
    modalClose.addEventListener('click', closeModal);

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modalBackdrop.classList.contains('hidden')) {
            closeModal();
        }
    });
}

/**
 * Open modal with content
 */
export function openModal(content) {
    const modalBackdrop = document.getElementById('modal-container');
    const modalBody = document.getElementById('modal-body');

    modalBody.innerHTML = content;
    modalBackdrop.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

/**
 * Close modal
 */
export function closeModal() {
    const modalBackdrop = document.getElementById('modal-container');
    modalBackdrop.classList.add('hidden');
    document.body.style.overflow = '';
}

/**
 * Navigate to a route
 */
export function navigate(route) {
    window.location.hash = route;
}

/**
 * Utility: sleep for ms
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Export for use in sections
export { currentPortfolio };
