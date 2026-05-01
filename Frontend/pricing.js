// Initialize Lenis smooth scrolling
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

document.addEventListener('DOMContentLoaded', function () {
    function animateElements() {
        const elements = document.querySelectorAll('.pricing-card, .animate-fade-in-up');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
        elements.forEach((element) => {
            if (element.classList.contains('animate-fade-in-up')) {
                const delayIndex = Array.from(document.querySelectorAll('.animate-fade-in-up')).indexOf(element);
                element.style.animationDelay = `${delayIndex * 150}ms`;
            }
            observer.observe(element);
        });
    }

    function initSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
    }

    const monthlyBtn = document.getElementById('monthly-btn');
    const annuallyBtn = document.getElementById('annually-btn');
    const priceStarterEl = document.getElementById('price-starter');
    const termStarterEl = document.getElementById('term-starter');
    const offerStarterEl = document.getElementById('offer-starter');
    const pricePremiumEl = document.getElementById('price-premium');
    const termPremiumEl = document.getElementById('term-premium');
    const offerPremiumEl = document.getElementById('offer-premium');

    const pricingData = {
        monthly: {
            starter: { price: "3.99", term: "/month", offer: "+3 EXTRA months" },
            premium: { price: "7.99", term: "/month", offer: "+3 EXTRA months" }
        },
        annually: {
            starter: { price: "3.19", term: "/month", offer: "Billed $38.28 annually" },
            premium: { price: "6.39", term: "/month", offer: "Billed $76.68 annually" }
        }
    };

    function updatePrices(period) {
        if (period === 'monthly') {
            monthlyBtn.classList.add('active');
            annuallyBtn.classList.remove('active');
        } else {
            annuallyBtn.classList.add('active');
            monthlyBtn.classList.remove('active');
        }
        const data = pricingData[period];
        priceStarterEl.textContent = `$${data.starter.price}`;
        termStarterEl.textContent = data.starter.term;
        offerStarterEl.textContent = data.starter.offer;
        pricePremiumEl.textContent = `$${data.premium.price}`;
        termPremiumEl.textContent = data.premium.term;
        offerPremiumEl.textContent = data.premium.offer;
    }

    monthlyBtn.addEventListener('click', () => updatePrices('monthly'));
    annuallyBtn.addEventListener('click', () => updatePrices('annually'));

    animateElements();
    initSmoothScrolling();
    updatePrices('monthly');

    // Add login check for buttons
    const tryNowBtn = document.getElementById('try-now-btn');
    const startFreeTrialBtn = document.getElementById('start-free-trial-btn');

    function handleAuthRedirect() {
        if (localStorage.getItem('accessToken')) {
            window.location.href = 'dashboard.html';
        } else {
            window.location.href = 'signIn.html';
        }
    }

    tryNowBtn.addEventListener('click', handleAuthRedirect);
    startFreeTrialBtn.addEventListener('click', handleAuthRedirect);
});

window.addEventListener('scroll', function () {
    const scrolled = window.pageYOffset;
    const rate = scrolled * -0.5;
    const gradients = document.querySelectorAll('.fixed .absolute');
    gradients.forEach(gradient => {
        gradient.style.transform = `translateY(${rate}px)`;
    });
});