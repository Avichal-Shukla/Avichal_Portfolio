
// ===================================
// Theme Toggle Functionality
// ===================================
const themeToggle = document.getElementById('theme-toggle');
const html = document.documentElement;

// Check for saved theme preference or default to 'light'
const currentTheme = localStorage.getItem('theme') || 'light';
html.setAttribute('data-theme', currentTheme);
updateThemeIcon(currentTheme);

themeToggle.addEventListener('click', () => {
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';

    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
});

function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    const label = themeToggle.querySelector('.theme-label');
    if (theme === 'dark') {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
        if (label) label.textContent = 'Light';
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
        if (label) label.textContent = 'Dark';
    }
}

// ===================================
// Mobile Navigation Toggle
// ===================================
const mobileToggle = document.getElementById('mobile-toggle');
const navMenu = document.getElementById('nav-menu');

mobileToggle.addEventListener('click', () => {
    mobileToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a nav link
const navLinks = document.querySelectorAll('.nav-link');
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        mobileToggle.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// ===================================
// Navbar Scroll Effect
// ===================================
const navbar = document.getElementById('navbar');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 100) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }

    lastScroll = currentScroll;
});

// ===================================
// Active Navigation Link on Scroll
// ===================================
const sections = document.querySelectorAll('section[id]');

function activateNavLink() {
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');
        const navLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            navLinks.forEach(link => link.classList.remove('active'));
            if (navLink) {
                navLink.classList.add('active');
            }
        }
    });
}

window.addEventListener('scroll', activateNavLink);

// ===================================
// Hero Stats (Production Apps + Years of Experience)
// ===================================
const appsCountElement = document.getElementById('apps-count');
const yearsExpElement = document.getElementById('years-exp');
const yearsTextElement = document.getElementById('years-text');
const githubReposElement = document.getElementById('github-repos');
const GITHUB_USERNAME = 'Avichal-Shukla';

// Career start date — the only value to edit if it ever changes
const CAREER_START = new Date(2023, 11, 14); // 14 Dec 2023 (month is 0-based)

// Full years completed since CAREER_START (rolls over every 14 Dec)
function getYearsOfExperience() {
    const now = new Date();
    let years = now.getFullYear() - CAREER_START.getFullYear();
    const hadAnniversary =
        now.getMonth() > CAREER_START.getMonth() ||
        (now.getMonth() === CAREER_START.getMonth() && now.getDate() >= CAREER_START.getDate());
    if (!hadAnniversary) years--;
    return Math.max(years, 0);
}

// Counts up from 0 to `end`, then halts exactly on `end`
function animateCounter(element, end, duration, suffix = '') {
    const startTime = performance.now();

    function tick(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        element.textContent = Math.round(end * progress) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
}

function initHeroStats() {
    const years = getYearsOfExperience();
    if (yearsExpElement) yearsExpElement.textContent = years + '+';
    if (yearsTextElement) yearsTextElement.textContent = years;

    if (appsCountElement) {
        const target = parseInt(appsCountElement.dataset.target, 10) || 10;
        animateCounter(appsCountElement, target, 1500, '+');
    }
}

// Live public repo count from GitHub (cached for 1 hour to stay under API rate limits)
async function initGithubRepos() {
    if (!githubReposElement) return;
    const CACHE_KEY = 'github_repo_count';
    const CACHE_TTL = 60 * 60 * 1000;

    try {
        const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
        if (cached && Date.now() - cached.time < CACHE_TTL) {
            animateCounter(githubReposElement, cached.count, 1200);
            return;
        }
    } catch (e) { /* ignore corrupt cache */ }

    try {
        const res = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}`);
        if (!res.ok) throw new Error('GitHub API ' + res.status);
        const data = await res.json();
        const count = data.public_repos;
        if (typeof count !== 'number') throw new Error('Unexpected response');
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({ count, time: Date.now() })); } catch (e) {}
        animateCounter(githubReposElement, count, 1200);
    } catch (err) {
        console.warn('GitHub repo count unavailable:', err);
        try {
            const stale = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
            if (stale) { githubReposElement.textContent = stale.count; return; }
        } catch (e) {}
        githubReposElement.textContent = '—';
    }
}

initHeroStats();
initGithubRepos();

// ===================================
// Download Resume Functionality
// ===================================
const downloadResumeBtn = document.getElementById('download-resume');

downloadResumeBtn.addEventListener('click', () => {
    setTimeout(() => {
        showNotification('Resume opened in a new tab! 📄', 'success');
    }, 400);
});

// ===================================
// Contact Form — EmailJS (Real Send)
// ===================================
const contactForm = document.getElementById('contact-form');
const submitBtn = contactForm.querySelector('button[type="submit"]');

contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name    = document.getElementById('name').value.trim();
    const email   = document.getElementById('email').value.trim();
    const subject = document.getElementById('subject').value.trim();
    const message = document.getElementById('message').value.trim();

    if (!name || !email || !subject || !message) {
        showNotification('Please fill in all fields.', 'error');
        return;
    }

    // Disable button while sending
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    try {
        await emailjs.send(
            'service_stkwfbe',   // e.g. 'service_abc123'
            'template_n9f17v9',  // e.g. 'template_xyz789'
            {
                from_name:    name,
                from_email:   email,
                subject:      subject,
                message:      message,
                to_name:      'Avichal',
            }
        );

        showNotification('Message sent! I\'ll get back to you soon 🍎', 'success');
        contactForm.reset();
    } catch (err) {
        console.error('EmailJS error:', err);
        showNotification('Failed to send. Please email me directly at shuavi710500@gmail.com', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
    }
});

// ===================================
// Notification System
// ===================================
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;

    const colors = {
        success: '#34C759',
        error:   '#FF3B30',
        info:    '#007AFF'
    };
    const icons = {
        success: 'check-circle',
        error:   'exclamation-circle',
        info:    'info-circle'
    };

    notification.innerHTML = `
        <i class="fas fa-${icons[type] || icons.info}"></i>
        <span>${message}</span>
    `;

    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background-color: ${colors[type] || colors.info};
        color: white;
        padding: 14px 20px;
        border-radius: 14px;
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 10000;
        animation: slideIn 0.35s cubic-bezier(0.4, 0, 0.2, 1);
        font-weight: 600;
        font-size: 0.9rem;
        backdrop-filter: blur(20px);
        max-width: 340px;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.35s cubic-bezier(0.4, 0, 0.2, 1)';
        setTimeout(() => {
            if (document.body.contains(notification)) document.body.removeChild(notification);
        }, 350);
    }, 4000);
}

// Add notification animations to document
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to   { transform: translateX(0);     opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0);     opacity: 1; }
        to   { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);

// ===================================
// Smooth Scroll for Navigation Links
// ===================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({ top: offsetTop, behavior: 'smooth' });
        }
    });
});

// ===================================
// Scroll Reveal Animations
// ===================================
const observerOptions = {
    threshold: 0.08,
    rootMargin: '0px 0px -80px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for scroll reveal
const animatedElements = document.querySelectorAll(
    '.exp-card, .skill-category, .showcase-card, .cert-card, .contact-form, .contact-info'
);
animatedElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// ===================================
// Initialize on Page Load
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('loaded');

    console.log('%c 🍎 Welcome to Avichal\'s Portfolio! ', 'background: #007AFF; color: white; font-size: 20px; padding: 10px; border-radius: 8px;');
    console.log('%c   Built with Swift-inspired web tech   ', 'background: #5856D6; color: white; font-size: 14px; padding: 5px; border-radius: 6px;');
    console.log('%c   Crafting native iOS experiences 📱   ', 'background: #1C1C1E; color: #F5F5F7; font-size: 14px; padding: 5px; border-radius: 6px;');
});

// ===================================
// Performance Monitoring
// ===================================
window.addEventListener('load', () => {
    const loadTime = window.performance.timing.domContentLoadedEventEnd - window.performance.timing.navigationStart;
    console.log(`%c ⚡ Page loaded in ${loadTime}ms`, 'color: #34C759; font-weight: bold;');
});

// ===================================
// Featured Apps Sliding Showcase
// ===================================
const featuredAppsData = [
    {
        category: 'iOS',
        title: 'Beauty Business Spain',
        tagline: 'Premium Beauty Storefront',
        description: 'Client iOS app focused on professional beauty product shopping, curated product catalogs, reusable UI components, and seamless shopping experiences.',
        tags: ['Swift/UIKit', 'REST APIs', 'Core Data'],
        screens: [
            { label: 'Screen 1', image: 'images/project1/beauty3.png' },
            { label: 'Screen 2', image: 'images/project1/beauty1.png' },
            { label: 'Screen 3', image: 'images/project1/beauty2.png' }
        ],
        isComingSoon: false
    },
    {
        category: 'iOS',
        title: 'Sanfe',
        tagline: 'Women’s Personal Care & Wellness Storefront',
        description: 'Client iOS app focused on women\'s personal care shopping, intuitive product discovery, category-based browsing, and smooth checkout experiences.',
        tags: ['Swift', 'SwiftUI', 'MVVM'],
        screens: [
            { label: 'Screen 1', image: 'images/project2/sanfe2.jpeg' },
            { label: 'Screen 2', image: 'images/project2/sanfe1.jpeg' },
            { label: 'Screen 3', image: 'images/project2/sanfe3.jpeg' }
        ],
        isComingSoon: false
    },
    {
        category: 'iOS',
        title: 'Indian Silk House',
        tagline: 'Premium Indian Ethnic Wear Storefront',
        description: 'Client iOS app focused on traditional Indian ethnic wear, saree collections, elegant product displays, category-based navigation, and seamless shopping experiences.',
        tags: ['Swift', 'Firebase', 'GraphQL'],
        screens: [
            { label: 'Screen 1', image: 'images/project3/indianSilk2.png' },
            { label: 'Screen 2', image: 'images/project3/indianSilk1.png' },
            { label: 'Screen 3', image: 'images/project3/indianSilk3.png' }
        ],
        isComingSoon: false
    },
    {
        category: 'iOS',
        title: 'PushMyCart',
        tagline: 'Multi-Category Lifestyle & Gifting Storefront',
        description: 'Client iOS app focused on multi-category shopping, dynamic product listings, personalized browsing experiences, and streamlined purchase flows.',
        tags: ['Swift', 'Firebase', 'GraphQL'],
        screens: [
            { label: 'Screen 1', image: 'images/project4/pushmycart2.jpeg' },
            { label: 'Screen 2', image: 'images/project4/pushmycart1.jpeg' },
            { label: 'Screen 3', image: 'images/project4/pushmycart3.jpeg' }
        ],
        isComingSoon: false
    },
    {
        category: 'iOS',
        title: 'More Apps Coming Soon',
        tagline: 'More iOS projects in the works',
        description: 'I have additional iOS projects in development that will be added here soon, showcasing further experience with Swift, UIKit, REST API integrations, and production app delivery.',
        tags: ['More projects coming soon!'],
        screens: [
            { label: 'Localized home', image: '' },
            { label: 'Catalog', image: '' },
            { label: 'Profile', image: '' }
        ],
        isComingSoon: true
    }
];

function renderPhoneScreen(container, screen, app) {
    if (!container) return;

    // If an image path is provided, render the screenshot
    if (screen.image) {
        container.innerHTML = `<img src="${screen.image}" alt="${app.title} - ${screen.label}">`;
        return;
    }

    // 4th slide fallback mockup UI
    if (app.isComingSoon) {
        container.innerHTML = `
            <div class="fapp-mockup-header">
                <div class="fapp-mockup-notch"></div>
                <p class="fapp-mockup-eyebrow">Featured App</p>
                <p class="fapp-mockup-title">${app.title}</p>
            </div>
            <div class="fapp-mockup-body">
                <div>
                    <p class="fapp-mockup-label">Screen</p>
                    <p class="fapp-mockup-screen-name">${screen.label}</p>
                </div>
                <div class="fapp-mockup-grid">
                    <div class="fapp-mockup-box"></div>
                    <div class="fapp-mockup-box"></div>
                </div>
                <div class="fapp-mockup-lines">
                    <div class="fapp-mockup-line"></div>
                    <div class="fapp-mockup-line fapp-mockup-line--md"></div>
                    <div class="fapp-mockup-line fapp-mockup-line--sm"></div>
                </div>
                <div class="fapp-mockup-cta"></div>
            </div>
        `;
        return;
    }

    // Empty image slot for Projects 1–3
    container.innerHTML = `
        <div class="fapp-empty-slot">
            <i class="fas fa-image"></i>
            <span>${app.title}<br>${screen.label}</span>
        </div>
    `;
}

function initFeaturedAppsCarousel() {
    const categoryEl = document.getElementById('fapp-category');
    const titleEl = document.getElementById('fapp-app-title');
    const taglineEl = document.getElementById('fapp-app-tagline');
    const descEl = document.getElementById('fapp-app-desc');
    const tagsEl = document.getElementById('fapp-tags');
    const dotsEl = document.getElementById('fapp-dots');
    const prevBtn = document.getElementById('fa-prev-btn');
    const nextBtn = document.getElementById('fa-next-btn');
    const textContentEl = document.getElementById('fapp-text-content');
    const phonesWrapperEl = document.getElementById('fapp-phones-wrapper');
    const screenLeftEl = document.getElementById('fa-screen-left');
    const screenCenterEl = document.getElementById('fa-screen-center');
    const screenRightEl = document.getElementById('fa-screen-right');

    if (!titleEl || !dotsEl || !prevBtn || !nextBtn) return;

    let currentIndex = 0;

    // Build pagination dots
    featuredAppsData.forEach((app, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'fapp-dot';
        dot.setAttribute('aria-label', `Show ${app.title}`);
        dot.addEventListener('click', () => goToSlide(index));
        dotsEl.appendChild(dot);
    });

    const dots = Array.from(dotsEl.querySelectorAll('.fapp-dot'));

    function updateSlideContent(index) {
        const app = featuredAppsData[index];
        categoryEl.textContent = app.category;
        titleEl.textContent = app.title;
        taglineEl.textContent = app.tagline;
        descEl.textContent = app.description;

        tagsEl.innerHTML = app.tags
            .map(tag => `<span class="fapp-tag">${tag}</span>`)
            .join('');

        renderPhoneScreen(screenLeftEl, app.screens[0], app);
        renderPhoneScreen(screenCenterEl, app.screens[1], app);
        renderPhoneScreen(screenRightEl, app.screens[2], app);

        dots.forEach((dot, i) => {
            dot.classList.toggle('is-active', i === index);
        });
    }

    function goToSlide(index) {
        if (index === currentIndex) return;
        currentIndex = (index + featuredAppsData.length) % featuredAppsData.length;

        textContentEl.classList.add('is-sliding-out');
        phonesWrapperEl.classList.add('is-sliding-out');

        setTimeout(() => {
            updateSlideContent(currentIndex);
            textContentEl.classList.remove('is-sliding-out');
            phonesWrapperEl.classList.remove('is-sliding-out');
        }, 220);
    }

    prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
    nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

    // Initial render
    updateSlideContent(0);
}

initFeaturedAppsCarousel();
