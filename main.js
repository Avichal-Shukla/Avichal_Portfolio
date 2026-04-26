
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
// Visitor Counter (Real — counterapi.dev)
// ===================================
const visitorCountElement = document.getElementById('visitor-count');

function animateCounter(element, start, end, duration) {
    const range = end - start;
    if (range <= 0) { element.textContent = end.toLocaleString(); return; }
    const increment = range / (duration / 16);
    let current = start;
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            element.textContent = end.toLocaleString();
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current).toLocaleString();
        }
    }, 16);
}

async function initVisitorCounter() {
    try {
        const res = await fetch('https://api.counterapi.dev/v1/avichal-shukla-portfolio/visits/up');
        if (!res.ok) throw new Error('CounterAPI error');
        const data = await res.json();
        const count = data.count;
        animateCounter(visitorCountElement, 0, count, 1500);
    } catch (err) {
        console.warn('Visitor counter unavailable:', err);
        visitorCountElement.textContent = '—';
    }
}

initVisitorCounter();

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
