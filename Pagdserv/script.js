// Crear partículas de fondo (adaptive to viewport for better mobile perf)
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    if (!particlesContainer) return;

    // Clear existing particles to avoid duplication on resize
    particlesContainer.innerHTML = '';

    let particleCount = 50;
    const w = window.innerWidth;
    if (w < 520) particleCount = 12;
    else if (w < 900) particleCount = 30;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        const size = Math.random() * 5 + 2;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;
        particle.style.animationDuration = `${Math.random() * 20 + 10}s`;
        particle.style.animationDelay = `${Math.random() * 5}s`;
        
        particlesContainer.appendChild(particle);
    }
}

// Debounce helper for performance
function debounce(fn, wait = 200) {
    let t;
    return function(...args) {
        clearTimeout(t);
        t = setTimeout(() => fn.apply(this, args), wait);
    };
}

// Adjust particles on resize (debounced)
window.addEventListener('resize', debounce(() => {
    // Re-create particles to adapt to new size
    const particlesContainer = document.getElementById('particles');
    if (particlesContainer) createParticles();
}, 250));

// Contador animado para las estadísticas del hero (idempotent)
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');

    counters.forEach(counter => {
        if (counter.dataset.animated) return; // avoid double animation
        counter.dataset.animated = '1';

        const target = parseInt(counter.getAttribute('data-target')) || 0;
        const duration = 1600; // ms, slightly faster for mobile feel
        const steps = Math.max(12, Math.floor(duration / 16));
        const increment = target / steps;
        let current = 0;

        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            counter.textContent = Math.floor(current) + '+';
        }, 16);
    });
}

// Smooth scroll and nav link behavior — use delegation and attach once
function attachNavLinkHandlers() {
    document.querySelectorAll('.nav').forEach(nav => {
        if (nav.dataset.handlersAttached) return;
        nav.addEventListener('click', function(e) {
            const link = e.target.closest('.nav-link');
            if (!link) return;
            const href = link.getAttribute('href');
            if (!href) return;

            // Mobile: close menu when link clicked
            const navEl = nav;
            if (navEl.classList.contains('active')) toggleMobileMenuInternal();

            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    window.scrollTo({ top: target.offsetTop - 80, behavior: 'smooth' });
                }
            }
        });
        nav.dataset.handlersAttached = '1';
    });
}

// Load header partial into pages that include the placeholder #siteHeader
function loadHeader() {
    const placeholder = document.getElementById('siteHeader');
    if (!placeholder) return;

    // If a header is already present in the page (we embedded it), attach behavior and skip fetching
    const existingHeader = placeholder.querySelector('.header');
    if (existingHeader) {
        // Ensure it's visible and apply forced class so page styles can't hide it
        existingHeader.classList.add('injected-header');
        const rootText = getComputedStyle(document.documentElement).getPropertyValue('--text') || '#ffffff';
        existingHeader.style.display = 'flex';
        existingHeader.style.position = 'fixed';
        existingHeader.style.top = '0';
        existingHeader.style.left = '0';
        existingHeader.style.right = '0';
        existingHeader.style.zIndex = '100000';
        existingHeader.style.background = 'linear-gradient(180deg, rgba(18,18,36,0.95), rgba(15,15,35,0.95))';
        existingHeader.style.color = rootText.trim();

        // Ensure nav links are visible and mark the active link
        const navEl = existingHeader.querySelector('.nav');
        if (navEl) {
            navEl.style.display = 'flex';
            navEl.querySelectorAll('.nav-link').forEach(a => a.style.color = rootText.trim());

            let current = (location.pathname.split('/').pop() || 'index.html').split('?')[0].toLowerCase();
            if (!current) current = 'index.html';
            navEl.querySelectorAll('.nav-link').forEach(a => {
                const hrefName = (a.getAttribute('href') || '').split('/').pop().split('?')[0].toLowerCase();
                const matches = hrefName === current || (hrefName === '' && current === 'index.html') || location.pathname.toLowerCase().endsWith('/' + hrefName);
                a.classList.toggle('active', matches);
            });
        }

        // Ensure floating Discord is visible
        const discordFloat = document.querySelector('.discord-float');
        if (discordFloat) { discordFloat.style.display = 'inline-flex'; discordFloat.style.zIndex = '40000'; }

        // Attach behaviors and exit
        attachNavLinkHandlers();
        initHeader();
        if (typeof updateCartUI === 'function') updateCartUI();
        return;
    }

    // Try multiple paths to be robust when pages are served from different base URLs
    const paths = ['includes/header.html', './includes/header.html', '/includes/header.html'];
    let tried = 0;

    function useFallback() {
        console.warn('Using fallback header (in-script).');
        placeholder.innerHTML = `
            <header class="header" role="banner">
                <a href="index.html" class="logo" aria-label="Drag0nservices home">
                    <img src="icons/logo.jpg" alt="Drag0nservices Logo" class="logo-image" loading="lazy">
                    <span class="logo-text">DRAG0NSERVICES</span>
                </a>
                <nav id="mainNav" class="nav" role="navigation" aria-label="Main Navigation">
                    <a href="index.html" class="nav-link"><span>Home</span></a>
                    <a href="skills.html" class="nav-link"><span>Skills</span></a>
                    <a href="calculator.html" class="nav-link"><span>Calculator</span></a>
                    <a href="guides.html" class="nav-link"><span>Guides</span></a>
                    <a href="quest-prices.html" class="nav-link"><span>Quest Prices</span></a>
                    <a href="https://discord.gg/TU_LINK_AQUI" class="nav-link discord-link" target="_blank" rel="noopener noreferrer"><img src="icons/discord.svg" alt="" aria-hidden="true"><span class="sr-only">Discord</span></a>
                </nav>
                <div class="header-actions">
                    <button class="cart-button" onclick="toggleCart()" title="View Cart" aria-label="Open cart" aria-haspopup="dialog" aria-controls="cartSidebar">🛒 <span class="cart-count" id="cartCount">0</span></button>
                    <button class="mobile-menu-btn" aria-label="Toggle menu" aria-controls="mainNav" aria-expanded="false"><span></span><span></span><span></span></button>
                </div>
            </header>`;

        attachNavLinkHandlers();
        initHeader();

        const headerElFb = placeholder.querySelector('.header');
        const rootTextFb = getComputedStyle(document.documentElement).getPropertyValue('--text') || '#ffffff';
        if (headerElFb) {
            headerElFb.style.display = 'flex';
            headerElFb.style.zIndex = '10000';
            headerElFb.style.position = 'fixed';
            headerElFb.style.top = '0';
            headerElFb.style.left = '0';
            headerElFb.style.right = '0';
            headerElFb.style.background = 'linear-gradient(180deg, rgba(18,18,36,0.95), rgba(15,15,35,0.95))';
            headerElFb.style.color = rootTextFb.trim();
            headerElFb.style.visibility = 'visible';
            headerElFb.style.opacity = '1';
        }
        const navElFb = placeholder.querySelector('.nav');
        if (navElFb) {
            navElFb.style.display = 'flex';
            navElFb.querySelectorAll('.nav-link').forEach(a => { a.style.color = rootTextFb.trim(); a.style.visibility = 'visible'; a.style.opacity = '1'; });
        }

        const discordFloatFb = document.querySelector('.discord-float');
        if (discordFloatFb) { discordFloatFb.style.display = 'inline-flex'; discordFloatFb.style.zIndex = '40000'; }

        if (typeof updateCartUI === 'function') updateCartUI();
    }

    function tryFetchNext() {
        if (tried >= paths.length) {
            useFallback();
            return;
        }

        const p = paths[tried++];
        console.debug('Attempting to fetch header from', p);
        const startTime = Date.now();

        fetch(p)
            .then(r => {
                if (!r.ok) throw new Error('Failed to fetch header: ' + r.status);
                return r.text();
            })
            .then(html => {
                // If fetched html seems valid, insert, otherwise fallback
                placeholder.innerHTML = html || '';

                // Quick validity check: ensure we have nav links
                const navLinks = placeholder.querySelectorAll('.nav-link');
                if (!navLinks || navLinks.length === 0) {
                    console.warn('Fetched header had no nav links; trying next path or fallback.');
                    tryFetchNext();
                    return;
                }

                // Force header visibility & styles
                const headerEl = placeholder.querySelector('.header');
                const rootText = getComputedStyle(document.documentElement).getPropertyValue('--text') || '#ffffff';
                if (headerEl) {
                    headerEl.style.display = 'flex';
                    headerEl.style.position = 'fixed';
                    headerEl.style.top = '0';
                    headerEl.style.left = '0';
                    headerEl.style.right = '0';
                    headerEl.style.zIndex = '10000';
                    headerEl.style.background = 'linear-gradient(180deg, rgba(18,18,36,0.95), rgba(15,15,35,0.95))';
                    headerEl.style.color = rootText.trim();
                    headerEl.style.visibility = 'visible';
                    headerEl.style.opacity = '1';
                    // mark that this header was injected so we can apply forced CSS
                    headerEl.classList.add('injected-header');
                }

                // Ensure presence of a high-specificity CSS override so page styles cannot hide nav
                if (!document.getElementById('injected-header-style')) {
                    const forcedStyle = document.createElement('style');
                    forcedStyle.id = 'injected-header-style';
                    forcedStyle.textContent = `
                        .injected-header { position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important; z-index: 100000 !important; background: linear-gradient(180deg, rgba(18,18,36,0.95), rgba(15,15,35,0.95)) !important; color: var(--text) !important; visibility: visible !important; opacity: 1 !important; }
                        .injected-header .nav { display: flex !important; }
                        .injected-header .nav .nav-link { color: var(--text) !important; visibility: visible !important; opacity: 1 !important; }
                        .discord-float { display: inline-flex !important; z-index: 40000 !important; }
                    `;
                    document.head.appendChild(forcedStyle);
                }

                if (placeholder.querySelector('.nav')) {
                    const navEl = placeholder.querySelector('.nav');
                    navEl.style.display = 'flex';
                    navEl.querySelectorAll('.nav-link').forEach(a => { a.style.color = rootText.trim(); a.style.visibility = 'visible'; a.style.opacity = '1'; });
                }

                const discordFloat = document.querySelector('.discord-float');
                if (discordFloat) { discordFloat.style.display = 'inline-flex'; discordFloat.style.zIndex = '40000'; }

                // highlight active nav link (run after DOM updated) - make detection robust against path formats
                setTimeout(() => {
                    let current = (location.pathname.split('/').pop() || 'index.html').split('?')[0].toLowerCase();
                    if (!current) current = 'index.html';

                    placeholder.querySelectorAll('.nav-link').forEach(a => {
                        const href = a.getAttribute('href') || '';
                        const hrefName = href.split('/').pop().split('?')[0].toLowerCase();
                        const matches = hrefName === current || (hrefName === '' && current === 'index.html') || location.pathname.toLowerCase().endsWith('/' + hrefName);
                        if (matches) a.classList.add('active'); else a.classList.remove('active');
                    });

                    attachNavLinkHandlers();
                    initHeader();

                    const delta = Date.now() - startTime;
                    console.info('Header loaded from', p, 'in', delta + 'ms; nav links:', placeholder.querySelectorAll('.nav-link').length);

                    const modalClose = document.querySelector('.modal-close');
                    if (modalClose) modalClose.addEventListener('click', closeModal);

                    const siteModal = document.getElementById('siteModal');
                    if (siteModal) {
                        siteModal.addEventListener('click', (e) => { if (e.target === siteModal) closeModal(); });
                        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
                    }

                    if (typeof updateCartUI === 'function') updateCartUI();
                }, 30);
            })
            .catch(err => {
                console.warn('Header fetch failed for', p, err);
                tryFetchNext();
            });
    }

    tryFetchNext();
}

// Internal mobile menu implementation with accessibility and outside-click handling
function toggleMobileMenuInternal() {
    const nav = document.getElementById('mainNav') || document.querySelector('.nav');
    const btn = document.querySelector('.mobile-menu-btn');
    if (!nav || !btn) return;

    const isActive = !nav.classList.contains('active');
    nav.classList.toggle('active', isActive);
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-expanded', isActive ? 'true' : 'false');

    // Attach/Remove outside click & escape handlers
    if (isActive) {
        setTimeout(() => {
            document.addEventListener('click', mobileOutsideClickHandler);
            document.addEventListener('keydown', mobileEscapeHandler);
        }, 0);
        // focus first link
        const firstLink = nav.querySelector('a, button');
        if (firstLink) firstLink.focus();
    } else {
        document.removeEventListener('click', mobileOutsideClickHandler);
        document.removeEventListener('keydown', mobileEscapeHandler);
    }
}

function mobileOutsideClickHandler(e) {
    const nav = document.getElementById('mainNav') || document.querySelector('.nav');
    const btn = document.querySelector('.mobile-menu-btn');
    if (!nav || !btn) return;
    if (nav.contains(e.target) || btn.contains(e.target)) return;
    // clicked outside
    toggleMobileMenuInternal();
}

function mobileEscapeHandler(e) {
    if (e.key === 'Escape') toggleMobileMenuInternal();
}

// Expose a global toggle used by older code (cart.js fallbacks)
window.toggleMobileMenuInternal = toggleMobileMenuInternal;
window.toggleMobileMenu = toggleMobileMenuInternal;

// Initialize header specific behaviors (mobile menu, etc.)
function initHeader() {
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    if (mobileBtn) mobileBtn.addEventListener('click', toggleMobileMenuInternal);

    // Close mobile nav after clicking a nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            const nav = document.querySelector('.nav');
            if (nav && nav.classList.contains('active')) toggleMobileMenuInternal();
        });
    });
}

// Animación de aparición de elementos al hacer scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Reorder skills alphabetically inside each skills-grid (non-destructive)
function reorderSkills() {
    document.querySelectorAll('.skills-grid').forEach(grid => {
        const cards = Array.from(grid.querySelectorAll('.skill-card, .skill-card-new'));
        cards.sort((a, b) => {
            const an = (a.querySelector('h3')?.textContent || '').trim().toLowerCase();
            const bn = (b.querySelector('h3')?.textContent || '').trim().toLowerCase();
            return an.localeCompare(bn, undefined, {numeric: true});
        });
        cards.forEach(c => grid.appendChild(c));
    });
}

// Observar todas las cards
document.addEventListener('DOMContentLoaded', () => {
    // Reorder skill cards for a tidy, predictable layout
    reorderSkills();

    const cards = document.querySelectorAll('.build-card, .guide-card, .quest-card');
    
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(50px)';
        card.style.transition = 'all 0.6s ease-out';
        observer.observe(card);
    });

    // Make skill cards keyboard-focusable and accessible
    const skillCards = document.querySelectorAll('.skill-card, .skill-card-new');
    skillCards.forEach(card => {
        if (!card.hasAttribute('tabindex')) card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'article');
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const skillName = card.querySelector('h3')?.textContent || 'Skill';
                showModal(`<h3>${skillName}</h3><p>Use the buttons below to add training to your cart.</p>`, skillName);
            }
        });

        // Open detailed modal on click, but ignore clicks on add buttons themselves
        card.addEventListener('click', (e) => {
            if (e.target.closest('.add-cart-btn')) return; // let the button handle it
            const skillName = card.querySelector('h3')?.textContent || 'Skill';
            const methodList = card.querySelector('.method-list');
            const content = `
                <h3>${skillName}</h3>
                <div class="modal-methods">${methodList ? methodList.outerHTML : '<p>No methods available</p>'}</div>
                <p class="text-muted small-note mt-1">Click a method to add it directly to your cart.</p>
            `;
            showModal(content, skillName);
        });
    });
});

// OSRS XP Table - Experience required for each level
const xpTable = [
    0, 83, 174, 276, 388, 512, 650, 801, 969, 1154, 1358, 1584, 1833, 2107, 2411, 2746, 3115, 
    3523, 3973, 4470, 5018, 5624, 6291, 7028, 7842, 8740, 9730, 10824, 12031, 13363, 14833, 
    16456, 18247, 20224, 22406, 24815, 27473, 30408, 33648, 37224, 41171, 45529, 50339, 55649, 
    61512, 67983, 75127, 83014, 91721, 101333, 111945, 123660, 136594, 150872, 166636, 184040, 
    203254, 224466, 247886, 273742, 302288, 333804, 368599, 407015, 449428, 496254, 547953, 
    605032, 668051, 737627, 814445, 899257, 992895, 1096278, 1210421, 1336443, 1475581, 1629200, 
    1798808, 1986068, 2192818, 2421087, 2673114, 2951373, 3258594, 3597792, 3972294, 4385776, 
    4842295, 5346332, 5902831, 6517253, 7195629, 7944614, 8771558, 9684577, 10692629, 11805606, 
    13034431, 14391160, 15889109, 17542976, 19368992, 21385073, 23611006, 26068632, 28782069, 
    31777943, 35085654, 38737661, 42769801, 47221641, 52136869, 57563718, 63555443, 70170840, 
    77474828, 85539082, 94442737, 104273167
];

// Function to get XP for a level
function getXPForLevel(level) {
    if (level < 1 || level > 99) return 0;
    // Prefer NIVEL_XP mapping (explicit), otherwise fallback to xpTable
    if (typeof NIVEL_XP !== 'undefined' && NIVEL_XP[level] !== undefined) return NIVEL_XP[level];
    return xpTable[level];
}

// Function to format numbers with commas
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Simple site modal helper (replaces alert())
let _siteModalKeyHandlerAttached = false;
function showModal(content, title) {
    let modal = document.getElementById('siteModal');
    let body = document.getElementById('siteModalBody');

    // If modal isn't present yet, create a fallback modal
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'siteModal';
        modal.className = 'site-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-hidden', 'false');
        modal.innerHTML = `
            <div class="site-modal-content">
                <button class="modal-close" aria-label="Close modal">✕</button>
                <div id="siteModalBody">${content}</div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.querySelector('.modal-close').addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

        // Attach a single Escape key handler for the site modal (avoid duplicates)
        if (!_siteModalKeyHandlerAttached) {
            const _escHandler = (e) => { if (e.key === 'Escape') closeModal(); };
            document.addEventListener('keydown', _escHandler);
            // Keep reference so closeModal can remove it
            modal._escHandler = _escHandler;
            _siteModalKeyHandlerAttached = true;
        }
    } else {
        if (body) body.innerHTML = content;
        modal.setAttribute('aria-hidden', 'false');
    }

    // If a title is provided, ensure there's an accessible heading
    if (title) {
        let titleEl = body ? body.querySelector('.modal-title') : null;
        if (!titleEl) {
            const h = document.createElement('h2');
            h.className = 'modal-title';
            h.id = 'siteModalTitle';
            h.textContent = title;
            if (body) body.insertAdjacentElement('afterbegin', h);
        } else {
            titleEl.textContent = title;
            titleEl.id = 'siteModalTitle';
        }

        modal.setAttribute('aria-labelledby', 'siteModalTitle');
    }

    // Focus management: move focus to close button
    setTimeout(() => {
        const closeBtn = modal.querySelector('.modal-close');
        if (closeBtn) closeBtn.focus();

        // Attach delegation for add-to-cart buttons inside modal
        modal.querySelectorAll('.modal-methods .add-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const methodItem = e.target.closest('.method-item');
                if (!methodItem) return;
                const skillName = modal.querySelector('.modal-title')?.textContent || 'Skill';
                const methodName = methodItem.querySelector('.method-name')?.textContent || '';
                const priceText = methodItem.querySelector('.method-price')?.textContent || '';
                const priceMatch = priceText.match(/\$?([0-9]+(?:\.[0-9]+)?)/);
                const price = priceMatch ? parseFloat(priceMatch[1]) : 0;
                if (typeof addToCart === 'function') addToCart(skillName, methodName, price);
            });
        });

        // Allow clicking or pressing Enter/Space on the entire method-item to add it
        modal.querySelectorAll('.modal-methods .method-item').forEach(methodItem => {
            methodItem.setAttribute('tabindex', '0');
            methodItem.setAttribute('role', 'button');
            methodItem.addEventListener('click', (e) => {
                // if click came from the add button itself, ignore (it's already handled)
                if (e.target.closest('.add-cart-btn')) return;
                const skillName = modal.querySelector('.modal-title')?.textContent || 'Skill';
                const methodName = methodItem.querySelector('.method-name')?.textContent || '';
                const priceText = methodItem.querySelector('.method-price')?.textContent || '';
                const priceMatch = priceText.match(/\$?([0-9]+(?:\.[0-9]+)?)/);
                const price = priceMatch ? parseFloat(priceMatch[1]) : 0;
                if (typeof addToCart === 'function') addToCart(skillName, methodName, price);
            });
            methodItem.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    methodItem.click();
                }
            });
        });
    }, 50);

    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('siteModal');
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    // Remove attached Escape handler if present
    if (modal._escHandler) {
        document.removeEventListener('keydown', modal._escHandler);
        modal._escHandler = null;
        _siteModalKeyHandlerAttached = false;
    }
}

// Override default alert() to use our modal for better UX
window.alert = function(message) { showModal(String(message)); };

// Pricing & XP tables provided by site (USD per XP and XP by level)
const COSTO_XP = {
    "attack": 0.000005,
    "defence": 0.000005,
    "strength": 0.000005,
    "ranged": 0.000005,
    "magic": 0.000005,
    "prayer": 0.0000035,
    "herblore": 0.000005,
    "agility": 0.00002,
    "thieving": 0.000008,
    "crafting": 0.000006,
    "mining": 0.000008,
    "smithing": 0.000006,
    "fishing": 0.000007,
    "cooking": 0.000003,
    "firemaking": 0.000005,
    "woodcutting": 0.000006,
    "farming": 0.000006,
    "slayer": 0.000015,
    "fletching": 0.000004,
    "runecrafting": 0.0000220,
    "hunter": 0.000005,
    "construction": 0.000005,
    "hitpoints": 0.000005
};

// Allow upper-case or alternate names by normalizing aliases
const COSTO_ALIASES = {
    "attack": "attack",
    "str": "strength",
    "strength": "strength",
    "strenght": "strength",
    "defence": "defence",
    "defense": "defence",
    "ranged": "ranged",
    "magic": "magic",
    "prayer": "prayer",
    "herblore": "herblore",
    "agility": "agility",
    "thieving": "thieving",
    "crafting": "crafting",
    "mining": "mining",
    "smithing": "smithing",
    "fishing": "fishing",
    "cooking": "cooking",
    "firemaking": "firemaking",
    "woodcutting": "woodcutting",
    "farming": "farming",
    "slayer": "slayer",
    "fletching": "fletching",
    "runecrafting": "runecrafting",
    "hunter": "hunter",
    "construction": "construction",
    "hitpoints": "hitpoints"
};

const NIVEL_XP = {
    1: 0,2:83,3:174,4:276,5:388,6:512,7:650,8:801,9:969,10:1154,11:1358,12:1584,13:1833,14:2107,15:2411,16:2746,17:3115,18:3523,19:3973,20:4470,21:5018,22:5624,23:6291,24:7028,25:7842,26:8740,27:9730,28:10824,29:12031,30:13363,31:14833,32:16456,33:18247,34:20224,35:22406,36:24815,37:27473,38:30408,39:33648,40:37224,41:41171,42:45529,43:50339,44:55649,45:61512,46:67983,47:75127,48:83014,49:91721,50:101333,51:111945,52:123660,53:136594,54:150872,55:166636,56:184040,57:203254,58:224466,59:247886,60:273742,61:302288,62:333804,63:368599,64:407015,65:449428,66:496254,67:547953,68:605032,69:668051,70:737627,71:814445,72:899257,73:992895,74:1096278,75:1210421,76:1336443,77:1475581,78:1629200,79:1798808,80:1986068,81:2192818,82:2421087,83:2673114,84:2951373,85:3258594,86:3597792,87:3972294,88:4385776,89:4842295,90:5346332,91:5902831,92:6517253,93:7195629,94:7944614,95:8771558,96:9684577,97:10692629,98:11805606,99:13034431
};

// Fill pricePerXP when user selects a skill (read-only field)
const _skillSelect = document.getElementById('skillSelect');

// Cache for parsed methods per skill
const SKILL_METHODS = {};

if (_skillSelect) {
    _skillSelect.addEventListener('change', function(){
        const val = this.value;
        const rate = getCostForSkill(val);
        const priceEl = document.getElementById('pricePerXP');
        const selEl = document.getElementById('selectedSkill');
        const costPer1MEl = document.getElementById('costPer1M');
        if (priceEl) priceEl.value = rate.toFixed(8);
        if (selEl) selEl.textContent = toTitleCase(val);
        if (costPer1MEl) costPer1MEl.textContent = '$' + formatNumber((rate * 1000000).toFixed(2));

        // Populate methods for this skill
        populateMethodsForSkill(val);
    });
}

// Parse a skills HTML (string) to extract methods for a given skill key (best-effort)
function parseMethodsFromHTML(htmlText, skillKey) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlText, 'text/html');

    // Candidate selectors where methods appear
    const skillCards = Array.from(doc.querySelectorAll('.skill-card, .skill-card-new'));
    const keyLower = (skillKey || '').toString().toLowerCase();

    for (const card of skillCards) {
        const h = card.querySelector('h3');
        const skillName = h ? h.textContent.trim().toLowerCase() : '';
        if (!skillName) continue;

        // match if the name contains the key or vice versa
        if (skillName.includes(keyLower) || keyLower.includes(skillName)) {
            // Collect method items
            const methods = [];
            const methodItems = card.querySelectorAll('.method-item');
            methodItems.forEach(mi => {
                const nameEl = mi.querySelector('.method-name');
                const priceEl = mi.querySelector('.method-price');
                const name = nameEl ? nameEl.textContent.trim() : (mi.textContent.trim() || 'Method');
                const priceText = priceEl ? priceEl.textContent.trim() : '';
                const parsed = parsePriceTextToPerXP(priceText);
                if (parsed) methods.push(Object.assign({name}, parsed));
            });

            // If no method-items found, look for generic strings inside card
            if (methods.length === 0) {
                const priceNodes = Array.from(card.querySelectorAll('.method-price'));
                priceNodes.forEach(pp => {
                    const name = pp.previousElementSibling?.textContent?.trim() || 'Method';
                    const parsed = parsePriceTextToPerXP(pp.textContent.trim());
                    if (parsed) methods.push(Object.assign({name}, parsed));
                });
            }

            if (methods.length > 0) return methods;
        }
    }

    return null; // not found
}

// Parse textual price like "$5/1M XP" or "$4 per 1M XP" into {perXP, per1M}
function parsePriceTextToPerXP(text) {
    if (!text) return null;
    // look for number and 1M unit
    const m1 = text.match(/([0-9]+(?:[\.,][0-9]+)?)[^0-9]*\/?\s*1M/i);
    const m2 = text.match(/\$?\s*([0-9]+(?:[\.,][0-9]+)?)/);
    if (m1) {
        const num = parseFloat(m1[1].replace(',', '.'));
        if (!Number.isNaN(num)) return { per1M: num, perXP: num / 1000000 };
    }
    if (m2) {
        const num = parseFloat(m2[1].replace(',', '.'));
        if (!Number.isNaN(num)) {
            // assume per 1M if unit not specified (best-effort)
            return { per1M: num, perXP: num / 1000000 };
        }
    }
    return null;
}

// Try to gather methods for a skill from the current DOM; if not found, fetch skills.html and parse it
async function collectMethodsForSkill(skillKey) {
    const key = (skillKey || '').toLowerCase();
    if (SKILL_METHODS[key]) return SKILL_METHODS[key];

    // Try in current document
    const found = parseMethodsFromHTML(document.documentElement.outerHTML, key);
    if (found && found.length) {
        SKILL_METHODS[key] = found;
        return found;
    }

    // Try fetching skills.html (best-effort)
    try {
        const resp = await fetch('skills.html');
        if (!resp.ok) throw new Error('fetch failed');
        const text = await resp.text();
        const parsed = parseMethodsFromHTML(text, key);
        if (parsed && parsed.length) {
            SKILL_METHODS[key] = parsed;
            return parsed;
        }
    } catch (err) {
        console.warn('Could not fetch/parse skills.html for methods', err);
    }

    SKILL_METHODS[key] = []; // cache empty so we don't retry often
    return [];
}

// Populate methods select UI for a skill
async function populateMethodsForSkill(skillKey) {
    const sel = document.getElementById('methodSelect');
    if (!sel) return;
    sel.innerHTML = '<option value="">Auto (use skill default rate)</option>';

    const methods = await collectMethodsForSkill(skillKey);
    if (!methods || methods.length === 0) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = 'No methods discovered (using default rate)';
        sel.appendChild(opt);
        return;
    }

    methods.forEach(m => {
        const opt = document.createElement('option');
        opt.value = String(m.perXP);
        opt.dataset.per1m = String(m.per1M);
        opt.textContent = `${m.name} — $${m.per1M.toFixed(2)} / 1M XP`;
        sel.appendChild(opt);
    });
}

// Show a modal with 1→99 breakdown for the skill methods
async function showMethodsBreakdown(skillKey) {
    const methods = await collectMethodsForSkill(skillKey);
    if (!methods || methods.length === 0) {
        showModal('No methods discovered for this skill. Using default rate.', 'Breakdown');
        return;
    }

    const xpNeeded = (typeof NIVEL_XP !== 'undefined' ? NIVEL_XP[99] : getXPForLevel(99)) - (typeof NIVEL_XP !== 'undefined' ? NIVEL_XP[1] : getXPForLevel(1));

    let content = `<div class="methods-breakdown"><table style="width:100%;border-collapse:collapse"><thead><tr><th>Method</th><th>Per 1M XP</th><th>1 → 99 Cost (USD)</th></tr></thead><tbody>`;
    methods.forEach(m => {
        const costAll = m.perXP * xpNeeded;
        content += `<tr><td>${m.name}</td><td>$${formatNumber(m.per1M.toFixed(2))}</td><td>$${formatNumber(costAll.toFixed(2))}</td></tr>`;
    });
    content += `</tbody></table></div>`;

    showModal(content, `${toTitleCase(skillKey)} — 1 → 99 Breakdown`);
}

// Attach breakdown button
const breakdownBtn = document.getElementById('breakdownBtn');
if (breakdownBtn) breakdownBtn.addEventListener('click', function(){
    const skill = document.getElementById('skillSelect')?.value || 'attack';
    showMethodsBreakdown(skill);
});



function getCostForSkill(skillValue){
    const key = (skillValue || '').toString().toLowerCase();
    const mapped = COSTO_ALIASES[key] || key;


    return COSTO_XP[mapped] || 0.000005; // default fallback
}

function toTitleCase(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

// Render dynamic price table using COSTO_XP and NIVEL_XP
function renderPriceTable(){
    const tbody = document.getElementById('priceTableBody');
    if(!tbody) return;

    const skillOrder = [
        {key:'attack', label:'Attack', type:'Combat'},
        {key:'strength', label:'Strength', type:'Combat'},
        {key:'defence', label:'Defence', type:'Combat'},
        {key:'ranged', label:'Ranged', type:'Combat'},
        {key:'magic', label:'Magic', type:'Combat'},
        {key:'prayer', label:'Prayer', type:'Support'},
        {key:'hitpoints', label:'Hitpoints', type:'Combat'},
        {key:'woodcutting', label:'Woodcutting', type:'Gathering'},
        {key:'fishing', label:'Fishing', type:'Gathering'},
        {key:'mining', label:'Mining', type:'Gathering'},
        {key:'cooking', label:'Cooking', type:'Production'},
        {key:'firemaking', label:'Firemaking', type:'Production'},
        {key:'smithing', label:'Smithing', type:'Production'},
        {key:'crafting', label:'Crafting', type:'Production'},
        {key:'fletching', label:'Fletching', type:'Production'},
        {key:'herblore', label:'Herblore', type:'Production'},
        {key:'runecrafting', label:'Runecrafting', type:'Production'},
        {key:'agility', label:'Agility', type:'Support'},
        {key:'thieving', label:'Thieving', type:'Support'},
        {key:'slayer', label:'Slayer', type:'Support'},
        {key:'farming', label:'Farming', type:'Gathering'},
        {key:'hunter', label:'Hunter', type:'Gathering'},
        {key:'construction', label:'Construction', type:'Production'}
    ];

    const maxXP = getXPForLevel(99);
    tbody.innerHTML = '';
    skillOrder.forEach(s => {
        const rate = getCostForSkill(s.key);
        const xpNeeded = getXPForLevel(99) - getXPForLevel(1);
        const costAll = rate * xpNeeded;
        const per1M = rate * 1000000;
        const tr = document.createElement('tr');
        tr.innerHTML = `<td><strong>${s.label}</strong></td>
                        <td>${s.type}</td>
                        <td>$${rate.toFixed(8)}</td>
                        <td>$${formatNumber(per1M.toFixed(2))}</td>
                        <td>$${formatNumber(costAll.toFixed(2))}</td>`;
        tbody.appendChild(tr);
    });
}

// Call render on DOMContentLoaded to populate table and set initial price input
document.addEventListener('DOMContentLoaded', async function(){
    renderPriceTable();
    const skillEl = document.getElementById('skillSelect');
    if(skillEl) {
        const initial = skillEl.value;
        document.getElementById('pricePerXP').value = getCostForSkill(initial).toFixed(8);
        document.getElementById('selectedSkill').textContent = toTitleCase(initial);
        const costPer1MEl = document.getElementById('costPer1M');
        if (costPer1MEl) costPer1MEl.textContent = '$' + formatNumber((getCostForSkill(initial) * 1000000).toFixed(2));

        // Populate methods for the initial skill
        await populateMethodsForSkill(initial);

        // Attach method select change handler to update displayed rate
        const methodSel = document.getElementById('methodSelect');
        if (methodSel) {
            methodSel.addEventListener('change', function(){
                const priceEl = document.getElementById('pricePerXP');
                const costPer1MEl = document.getElementById('costPer1M');
                const selected = this.value;
                const per1m = this.selectedOptions[0]?.dataset?.per1m;
                if (selected && !Number.isNaN(parseFloat(selected))) {
                    const perXP = parseFloat(selected);
                    if (priceEl) priceEl.value = perXP.toFixed(8);
                    if (costPer1MEl) costPer1MEl.textContent = '$' + formatNumber((perXP * 1000000).toFixed(2));
                } else {
                    // reset to skill default
                    const skill = document.getElementById('skillSelect')?.value || 'attack';
                    const rate = getCostForSkill(skill);
                    if (priceEl) priceEl.value = rate.toFixed(8);
                    if (costPer1MEl) costPer1MEl.textContent = '$' + formatNumber((rate * 1000000).toFixed(2));
                }
            });
        }
    }
});
// OSRS Price Calculator
function calculatePrice() {
    const curEl = document.getElementById('currentLevel');
    const desEl = document.getElementById('desiredLevel');
    const skillEl = document.getElementById('skillSelect');

    if (!curEl || !desEl || !skillEl) return; // not on calculator page

    const currentLevel = parseInt(curEl.value) || 1;
    const desiredLevel = parseInt(desEl.value) || 99;
    const skill = skillEl.value;
    // Determine per-XP price: method override wins if selected
    const methodSel = document.getElementById('methodSelect');
    let pricePerXP = getCostForSkill(skill);
    if (methodSel && methodSel.value && !Number.isNaN(parseFloat(methodSel.value))) {
        pricePerXP = parseFloat(methodSel.value);
    }

    // Validation
    if (currentLevel >= desiredLevel) {
        showModal('⚠️ Desired level must be higher than current level!', 'Warning');
        return;
    }

    if (currentLevel < 1 || desiredLevel > 99) {
        showModal('⚠️ Levels must be between 1 and 99!', 'Warning');
        return;
    }

    // Calculate XP required
    const currentXP = getXPForLevel(currentLevel);
    const desiredXP = getXPForLevel(desiredLevel);
    const xpRequired = desiredXP - currentXP;

    // Calculate total price in USD
    const totalPriceUSD = xpRequired * pricePerXP;

    // Calculate progress percentage
    const maxXP = getXPForLevel(99);
    const progressPercent = ((desiredXP / maxXP) * 100).toFixed(1);

    // Update display
    const xpReqEl = document.getElementById('xpRequired');
    const totalPriceEl = document.getElementById('totalPrice');
    const progressEl = document.getElementById('progressPercent');
    const levelRangeEl = document.getElementById('levelRange');
    const selectedSkillEl = document.getElementById('selectedSkill');
    const costPer1MEl = document.getElementById('costPer1M');

    if (xpReqEl) xpReqEl.textContent = formatNumber(xpRequired);
    if (totalPriceEl) totalPriceEl.textContent = '$' + formatNumber(totalPriceUSD.toFixed(2));
    if (progressEl) progressEl.textContent = progressPercent + '%';
    if (levelRangeEl) levelRangeEl.textContent = `${currentLevel} → ${desiredLevel}`;
    if (selectedSkillEl) selectedSkillEl.textContent = toTitleCase(skill);

    // Show cost per 1M XP (rounded)
    const costPer1M = pricePerXP * 1000000;
    if (costPer1MEl) costPer1MEl.textContent = '$' + formatNumber(costPer1M.toFixed(2));

    // Animate progress bar
    setTimeout(() => {
        document.getElementById('progressBar').style.width = `${progressPercent}%`;
    }, 100);

}


// Efectos de hover para las build cards
document.querySelectorAll('.build-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.zIndex = '10';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.zIndex = '1';
    });
});

// Click en builds
document.querySelectorAll('.build-card').forEach(card => {
    card.addEventListener('click', function() {
        const buildName = this.querySelector('h3').textContent;
        showBuildDetails(buildName);
    });
});

function showBuildDetails(buildName) {
    alert(`⚔️ ${buildName} Training Service\n\nView detailed pricing based on your current and desired level using our calculator!\n\n✅ Professional service\n✅ Safe and secure\n✅ Fast completion\n✅ 24/7 support\n\nJoin our Discord to place your order!`);
}

// Click on guide cards
document.querySelectorAll('.guide-card').forEach(card => {
    card.addEventListener('click', function() {
        const guideName = this.querySelector('h3').textContent;
        showGuideDetails(guideName);
    });
});

function showGuideDetails(guideName) {
    alert(`📜 ${guideName}\n\nView all available quests in this category!\n\nJoin our Discord to see the complete quest list and pricing.`);
}

// Click on quest cards
document.querySelectorAll('.quest-card').forEach(card => {
    card.addEventListener('click', function() {
        const questName = this.querySelector('h3').textContent;
        const difficulty = this.querySelector('.quest-difficulty').textContent;
        showQuestDetails(questName, difficulty);
    });
});

function showQuestDetails(questName, difficulty) {
    alert(`🗺️ ${questName}\n\nDifficulty: ${difficulty}\n\nReady to order this quest service?\n\nJoin our Discord to place your order and get started!`);
}

// Efecto parallax en el hero
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    
    if (hero) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
});

// Cambiar color del header al hacer scroll
window.addEventListener('scroll', () => {
    const header = document.querySelector('.header');
    
    if (window.scrollY > 100) {
        header.style.background = 'rgba(10, 10, 21, 0.98)';
        header.style.boxShadow = '0 4px 30px rgba(107, 70, 193, 0.5)';
    } else {
        header.style.background = 'rgba(15, 15, 35, 0.95)';
        header.style.boxShadow = '0 4px 20px rgba(107, 70, 193, 0.3)';
    }
});

// Efecto de hover en los botones con ondas
document.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.style.position = 'absolute';
        ripple.style.borderRadius = '50%';
        ripple.style.background = 'rgba(255, 255, 255, 0.5)';
        ripple.style.transform = 'scale(0)';
        ripple.style.animation = 'ripple 0.6s ease-out';
        ripple.style.pointerEvents = 'none';
        
        this.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    });
});

// Añadir animación de ripple al CSS dinámicamente
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    button {
        position: relative;
        overflow: hidden;
    }
`;
document.head.appendChild(style);

// Custom cursor (optional) — enable only on non-touch devices
if (!('ontouchstart' in window) && !window.matchMedia('(pointer: coarse)').matches) {
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    cursor.style.cssText = `
        width: 20px;
        height: 20px;
        border: 2px solid #8b5cf6;
        border-radius: 50%;
        position: fixed;
        pointer-events: none;
        z-index: 9999;
        transition: transform 0.1s, border-color 0.15s;
        display: none;
    `;
    document.body.appendChild(cursor);

    document.addEventListener('mousemove', (e) => {
        cursor.style.display = 'block';
        cursor.style.left = e.clientX - 10 + 'px';
        cursor.style.top = e.clientY - 10 + 'px';
    });

    document.querySelectorAll('a, button, .build-card, .guide-card, .quest-card').forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.style.transform = 'scale(2)';
            cursor.style.borderColor = '#ec4899';
        });
        
        el.addEventListener('mouseleave', () => {
            cursor.style.transform = 'scale(1)';
            cursor.style.borderColor = '#8b5cf6';
        });
    });
} else {
    // Touch device - skip custom cursor for accessibility and performance
}

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    // Load shared header if present
    loadHeader();

    // Start background particles (adaptive)
    createParticles();
    
    // Animate counters when the hero area becomes visible (works on all devices). Fallback to delayed run.
    const heroEl = document.querySelector('.hero');
    if (heroEl && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounters();
                    obs.disconnect();
                }
            });
        }, { threshold: 0.25 });
        io.observe(heroEl);
    } else {
        // Fallback: animate after a small delay
        setTimeout(animateCounters, 500);
    }

    // Attach handlers for nav-links if header is already present or as a fallback
    attachNavLinkHandlers();

    // Accessibility: ensure mobile menu button toggles via keyboard too
    document.querySelectorAll('.mobile-menu-btn').forEach(btn => {
        btn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleMobileMenuInternal(); }
        });
    });
});

// Easter egg: código konami
let konamiCode = [];
const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', (e) => {
    konamiCode.push(e.key);
    konamiCode = konamiCode.slice(-10);
    
    if (konamiCode.join(',') === konamiSequence.join(',')) {
        activateKonamiMode();
    }
});

function activateKonamiMode() {
    document.body.style.animation = 'rainbow 2s infinite';
    
    const rainbowStyle = document.createElement('style');
    rainbowStyle.textContent = `
        @keyframes rainbow {
            0% { filter: hue-rotate(0deg); }
            100% { filter: hue-rotate(360deg); }
        }
    `;
    document.head.appendChild(rainbowStyle);
    
    setTimeout(() => {
        alert('🎉 ¡Código Konami activado! 🎮\n\n¡Has desbloqueado el modo arcoíris!');
    }, 100);
    
    setTimeout(() => {
        document.body.style.animation = '';
    }, 10000);
}