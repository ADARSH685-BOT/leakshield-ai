// Initialize Lenis smooth scrolling
const lenis = new Lenis({
    smoothTouch: true,
    syncTouch: true
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

document.addEventListener('DOMContentLoaded', function () {
    // Scroll-triggered animation for feature cards
    function animateFeatures() {
        const featureCards = document.querySelectorAll('.feature-card');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        entry.target.classList.add('visible');
                    }, index * 200);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        });

        featureCards.forEach(card => {
            observer.observe(card);
        });
    }

    // Smooth scrolling for navigation links
    function initSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }
    
    // --- UPDATED MARQUEE SCRIPT ---
    function initSeamlessMarquee() {
        const container = document.querySelector('.logos-container');
        const group = container.querySelector('.marquee-group');
        
        const clone = group.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        
        container.appendChild(clone);
    }

    // Authentication and redirect logic
    function checkAuthAndRedirect() {
        const isLoggedIn = localStorage.getItem('leakshield_logged_in') === 'true';
        if (isLoggedIn) {
            window.location.href = 'dashboard.html';
        } else {
            window.location.href = 'signIn.html';
        }
    }

    // --- INITIALIZE ALL FUNCTIONS ---
    animateFeatures();
    initSmoothScrolling();
    initSeamlessMarquee();

    const startTrialBtn = document.getElementById('start-trial-btn');
    if (startTrialBtn) {
        startTrialBtn.addEventListener('click', function (e) {
            e.preventDefault();
            checkAuthAndRedirect();
        });
    }
});

// Parallax effect on scroll
window.addEventListener('scroll', function () {
    const scrolled = window.pageYOffset;
    const rate = scrolled * -0.5;
    const gradients = document.querySelectorAll('.fixed .absolute');
    gradients.forEach(gradient => {
        gradient.style.transform = `translateY(${rate}px)`;
    });
});

// Loader animation handler
const loader = document.getElementById('loader');
if (loader) {
    loader.addEventListener('animationend', function () {
        loader.style.display = 'none';
    });
}