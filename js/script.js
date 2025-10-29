// Language Management
class LanguageManager {
    constructor() {
        this.currentLang = 'es';
        this.translations = {
            es: {
                'Inicio': 'Inicio',
                'Streamer': 'Streamer',
                'Información': 'Información',
                'Descargas': 'Descargas',
                'Donaciones': 'Donaciones',
                'Home': 'Inicio',
                'Information': 'Información',
                'Downloads': 'Descargas',
                'Donations': 'Donaciones',
                'Bienvenido a': 'Bienvenido a',
                'Welcome to': 'Bienvenido a',
                'Bem-vindo ao': 'Bienvenido a',
                'Servidor Lineage 2 Interlude': 'Servidor Lineage 2 Interlude',
                'Lineage 2 Interlude Server': 'Servidor Lineage 2 Interlude',
                'Experimenta la aventura épica de Lineage 2 en nuestro servidor Interlude con rates balanceados y una comunidad activa.': 'Experimenta la aventura épica de Lineage 2 en nuestro servidor Interlude con rates balanceados y una comunidad activa.',
                'Jugar Ahora': 'Jugar Ahora',
                'Play Now': 'Jugar Ahora',
                'Jogar Agora': 'Jugar Ahora',
                'Ver Trailer': 'Ver Trailer',
                'Watch Trailer': 'Ver Trailer',
                'Jugadores Online': 'Jugadores Online',
                'Online Players': 'Jugadores Online',
                'Servidor Activo': 'Servidor Activo',
                'Active Server': 'Servidor Activo',
                'Rate de Exp': 'Rate de Exp',
                'Exp Rate': 'Rate de Exp'
            },
            en: {
                'Inicio': 'Home',
                'Streamer': 'Streamer',
                'Información': 'Information',
                'Descargas': 'Downloads',
                'Donaciones': 'Donations',
                'Home': 'Home',
                'Information': 'Information',
                'Downloads': 'Downloads',
                'Donations': 'Donations',
                'Bienvenido a': 'Welcome to',
                'Welcome to': 'Welcome to',
                'Bem-vindo ao': 'Welcome to',
                'Servidor Lineage 2 Interlude': 'Lineage 2 Interlude Server',
                'Lineage 2 Interlude Server': 'Lineage 2 Interlude Server',
                'Experimenta la aventura épica de Lineage 2 en nuestro servidor Interlude con rates balanceados y una comunidad activa.': 'Experience the epic adventure of Lineage 2 on our Interlude server with balanced rates and an active community.',
                'Jugar Ahora': 'Play Now',
                'Play Now': 'Play Now',
                'Jogar Agora': 'Play Now',
                'Ver Trailer': 'Watch Trailer',
                'Watch Trailer': 'Watch Trailer',
                'Jugadores Online': 'Online Players',
                'Online Players': 'Online Players',
                'Servidor Activo': 'Active Server',
                'Active Server': 'Active Server',
                'Rate de Exp': 'Exp Rate',
                'Exp Rate': 'Exp Rate'
            },
            pt: {
                'Inicio': 'Início',
                'Streamer': 'Streamer',
                'Información': 'Informação',
                'Descargas': 'Downloads',
                'Donaciones': 'Doações',
                'Home': 'Início',
                'Information': 'Informação',
                'Downloads': 'Downloads',
                'Donations': 'Doações',
                'Bienvenido a': 'Bem-vindo ao',
                'Welcome to': 'Bem-vindo ao',
                'Bem-vindo ao': 'Bem-vindo ao',
                'Servidor Lineage 2 Interlude': 'Servidor Lineage 2 Interlude',
                'Lineage 2 Interlude Server': 'Servidor Lineage 2 Interlude',
                'Experimenta la aventura épica de Lineage 2 en nuestro servidor Interlude con rates balanceados y una comunidad activa.': 'Experimente a aventura épica do Lineage 2 em nosso servidor Interlude com rates balanceados e uma comunidade ativa.',
                'Jugar Ahora': 'Jogar Agora',
                'Play Now': 'Jogar Agora',
                'Jogar Agora': 'Jogar Agora',
                'Ver Trailer': 'Ver Trailer',
                'Watch Trailer': 'Ver Trailer',
                'Jugadores Online': 'Jogadores Online',
                'Online Players': 'Jogadores Online',
                'Servidor Activo': 'Servidor Ativo',
                'Active Server': 'Servidor Ativo',
                'Rate de Exp': 'Taxa de Exp',
                'Exp Rate': 'Taxa de Exp'
            }
        };
        this.init();
    }

    init() {
        this.setupLanguageButtons();
        this.loadSavedLanguage();
    }

    setupLanguageButtons() {
        const langButtons = document.querySelectorAll('.lang-btn');
        langButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const lang = e.currentTarget.dataset.lang;
                this.changeLanguage(lang);
            });
        });
    }

    changeLanguage(lang) {
        this.currentLang = lang;
        
        // Update active button
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-lang="${lang}"]`).classList.add('active');

        // Update all translatable elements
        this.updateElements(lang);
        
        // Save language preference
        localStorage.setItem('preferredLanguage', lang);
    }

    updateElements(lang) {
        const elements = document.querySelectorAll('[data-es], [data-en], [data-pt]');
        elements.forEach(element => {
            const text = element.getAttribute(`data-${lang}`);
            if (text) {
                element.textContent = text;
            }
        });
    }

    loadSavedLanguage() {
        const savedLang = localStorage.getItem('preferredLanguage');
        if (savedLang && ['es', 'en', 'pt'].includes(savedLang)) {
            this.changeLanguage(savedLang);
        }
    }
}

// Navigation Manager
class NavigationManager {
    constructor() {
        this.navbar = document.querySelector('.navbar');
        this.hamburger = document.querySelector('.hamburger');
        this.navMenu = document.querySelector('.nav-menu');
        this.navLinks = document.querySelectorAll('.nav-link');
        this.init();
    }

    init() {
        this.setupScrollEffect();
        this.setupHamburgerMenu();
        this.setupSmoothScrolling();
        this.setupActiveLinks();
        this.setupFooterLinks();
    }

    setupScrollEffect() {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 100) {
                this.navbar.classList.add('scrolled');
            } else {
                this.navbar.classList.remove('scrolled');
            }
        });
    }

    setupHamburgerMenu() {
        this.hamburger.addEventListener('click', () => {
            this.hamburger.classList.toggle('active');
            this.navMenu.classList.toggle('active');
            
            // Add smooth animation to menu items
            if (this.navMenu.classList.contains('active')) {
                this.navLinks.forEach((link, index) => {
                    link.style.animationDelay = `${index * 0.1}s`;
                    link.classList.add('fade-in-up');
                });
            } else {
                this.navLinks.forEach(link => {
                    link.classList.remove('fade-in-up');
                });
            }
        });

        // Close menu when clicking on a link
        this.navLinks.forEach(link => {
            link.addEventListener('click', () => {
                this.hamburger.classList.remove('active');
                this.navMenu.classList.remove('active');
                this.navLinks.forEach(link => {
                    link.classList.remove('fade-in-up');
                });
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.hamburger.contains(e.target) && !this.navMenu.contains(e.target)) {
                this.hamburger.classList.remove('active');
                this.navMenu.classList.remove('active');
                this.navLinks.forEach(link => {
                    link.classList.remove('fade-in-up');
                });
            }
        });
    }

    setupSmoothScrolling() {
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href');
                
                // Handle "Inicio" link - scroll to top
                if (targetId === '#') {
                    window.scrollTo({
                        top: 0,
                        behavior: 'smooth'
                    });
                    return;
                }
                
                const targetSection = document.querySelector(targetId);
                
                if (targetSection) {
                    const offsetTop = targetSection.offsetTop - 70; // Account for fixed navbar
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    setupActiveLinks() {
        const sections = document.querySelectorAll('section[id]');
        
        window.addEventListener('scroll', () => {
            let current = '';
            
            // Check if we're at the top of the page
            if (window.scrollY < 100) {
                current = 'top';
            } else {
                sections.forEach(section => {
                    const sectionTop = section.offsetTop - 100;
                    const sectionHeight = section.clientHeight;
                    if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                        current = section.getAttribute('id');
                    }
                });
            }

            this.navLinks.forEach(link => {
                link.classList.remove('active');
                const href = link.getAttribute('href');
                
                // Handle "Inicio" link
                if (href === '#' && current === 'top') {
                    link.classList.add('active');
                } else if (href === `#${current}`) {
                    link.classList.add('active');
                }
            });
        });

        // Add ripple effect to menu links
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                this.createRippleEffect(e, link);
            });
        });
    }

    createRippleEffect(event, element) {
        const ripple = document.createElement('span');
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            background: rgba(138, 43, 226, 0.3);
            border-radius: 50%;
            transform: scale(0);
            animation: ripple 0.6s ease-out;
            pointer-events: none;
            z-index: 1;
        `;
        
        element.style.position = 'relative';
        element.style.overflow = 'hidden';
        element.appendChild(ripple);
        
        setTimeout(() => {
            if (ripple.parentNode) {
                ripple.remove();
            }
        }, 600);
    }

    setupFooterLinks() {
        const footerLinks = document.querySelectorAll('.footer-section a[href]');
        
        footerLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href');
                
                // Handle "Inicio" link - scroll to top
                if (targetId === '#') {
                    window.scrollTo({
                        top: 0,
                        behavior: 'smooth'
                    });
                    return;
                }
                
                const targetSection = document.querySelector(targetId);
                
                if (targetSection) {
                    const offsetTop = targetSection.offsetTop - 70; // Account for fixed navbar
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
}

// Animation Manager
class AnimationManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupScrollAnimations();
        this.setupParticleAnimation();
        this.setupButtonEffects();
    }

    setupScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in-up');
                }
            });
        }, observerOptions);

        // Observe all sections and cards
        const animatedElements = document.querySelectorAll('.section, .streamer-card, .info-card, .download-card, .donation-tier');
        animatedElements.forEach(el => {
            observer.observe(el);
        });
    }

    setupParticleAnimation() {
        const particles = document.querySelector('.particles');
        if (particles) {
            // Create floating particles effect
            setInterval(() => {
                const particle = document.createElement('div');
                particle.className = 'floating-particle';
                particle.style.cssText = `
                    position: absolute;
                    width: 2px;
                    height: 2px;
                    background: #ffd700;
                    border-radius: 50%;
                    left: ${Math.random() * 100}%;
                    top: 100%;
                    animation: floatUp 15s linear forwards;
                    opacity: 0.6;
                `;
                particles.appendChild(particle);

                // Remove particle after animation
                setTimeout(() => {
                    if (particle.parentNode) {
                        particle.parentNode.removeChild(particle);
                    }
                }, 15000);
            }, 2000);
        }
    }

    setupButtonEffects() {
        const buttons = document.querySelectorAll('.btn-primary, .btn-secondary, .btn-download, .btn-donate');
        
        buttons.forEach(button => {
            button.addEventListener('mouseenter', () => {
                button.style.transform = 'translateY(-3px) scale(1.05)';
            });
            
            button.addEventListener('mouseleave', () => {
                button.style.transform = 'translateY(0) scale(1)';
            });
        });
    }
}

// Stats Counter Animation
class StatsCounter {
    constructor() {
        this.init();
    }

    init() {
        this.setupCounterAnimation();
    }

    setupCounterAnimation() {
        const statNumbers = document.querySelectorAll('.stat-number');
        
        const observerOptions = {
            threshold: 0.5
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        statNumbers.forEach(stat => {
            observer.observe(stat);
        });
    }

    animateCounter(element) {
        // Skip animation for "24/7" text
        if (element.textContent.includes('24') && element.textContent.includes('7')) {
            return;
        }
        
        const target = parseInt(element.textContent.replace(/\D/g, ''));
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;

        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            
            const suffix = element.textContent.replace(/\d/g, '');
            element.textContent = Math.floor(current) + suffix;
        }, 16);
    }
}

// Streamer Status Manager
class StreamerManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupStreamerCards();
        this.simulateLiveStatus();
    }

    setupStreamerCards() {
        const streamerCards = document.querySelectorAll('.streamer-card');
        
        streamerCards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-10px) scale(1.02)';
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0) scale(1)';
            });
        });
    }

    simulateLiveStatus() {
        const viewerCounts = document.querySelectorAll('.viewer-count');
        
        setInterval(() => {
            viewerCounts.forEach(count => {
                const current = parseInt(count.textContent.replace(/\D/g, ''));
                const variation = Math.floor(Math.random() * 100) - 50;
                const newCount = Math.max(100, current + variation);
                count.textContent = `${newCount.toLocaleString()} viewers`;
            });
        }, 5000);
    }
}

// Download Manager
class DownloadManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupDownloadButtons();
    }

    setupDownloadButtons() {
        const downloadButtons = document.querySelectorAll('.btn-download');
        
        downloadButtons.forEach(button => {
            // Only prevent default for actual buttons, not links
            if (button.tagName === 'BUTTON') {
                button.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.simulateDownload(button);
                });
            }
            // For links, let them work normally
        });
    }

    simulateDownload(button) {
        const originalText = button.textContent;
        button.textContent = 'Descargando...';
        button.disabled = true;
        
        // Simulate download progress
        setTimeout(() => {
            button.textContent = '¡Descargado!';
            button.style.background = '#4CAF50';
            
            setTimeout(() => {
                button.textContent = originalText;
                button.disabled = false;
                button.style.background = '';
            }, 2000);
        }, 2000);
    }
}

// Donation Manager
class DonationManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupDonationButtons();
    }

    setupDonationButtons() {
        const donationButtons = document.querySelectorAll('.btn-donate');
        
        donationButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.showDonationModal(button);
            });
        });
    }

    showDonationModal(button) {
        const tier = button.closest('.donation-tier');
        const tierName = tier.querySelector('h4').textContent;
        const tierPrice = tier.querySelector('.tier-price').textContent;
        
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'donation-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Donación ${tierName}</h3>
                    <span class="close-modal">&times;</span>
                </div>
                <div class="modal-body">
                    <p>Gracias por tu apoyo al servidor L2GAE</p>
                    <p><strong>Paquete:</strong> ${tierName} - ${tierPrice}</p>
                    <div class="payment-methods">
                        <button class="payment-btn">PayPal</button>
                        <button class="payment-btn">Stripe</button>
                        <button class="payment-btn">Crypto</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Close modal functionality
        modal.querySelector('.close-modal').addEventListener('click', () => {
            document.body.removeChild(modal);
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }
}

// ==========================================
// STREAMER CAROUSEL - NEW IMPLEMENTATION
// ==========================================

// Global variables for streamer carousel
window.StreamerCarousel = {
    currentIndex: 0,
    slides: [],
    totalSlides: 0,
    autoPlayInterval: null,
    
    nextSlide: function() {
        console.log('StreamerCarousel.nextSlide() called');
        window.changeStreamerSlide(1);
    },
    
    prevSlide: function() {
        console.log('StreamerCarousel.prevSlide() called');
        window.changeStreamerSlide(-1);
    }
};

// Function to setup streamer carousel after content loads
window.setupStreamerCarousel = function() {
    console.log('=== Setting up streamer carousel ===');
    
    const slides = document.querySelectorAll('.streamer-card');
    const track = document.querySelector('.streamer-carousel .carousel-track');
    const prevBtn = document.querySelector('.streamer-carousel .carousel-btn.prev');
    const nextBtn = document.querySelector('.streamer-carousel .carousel-btn.next');
    
    console.log('Slides found:', slides.length);
    console.log('Track found:', !!track);
    console.log('Buttons found - prev:', !!prevBtn, 'next:', !!nextBtn);
    
    if (!slides.length || !track) {
        console.log('No streamer slides or track found, retrying in 500ms...');
        setTimeout(() => window.setupStreamerCarousel(), 500);
        return;
    }
    
    window.StreamerCarousel.slides = Array.from(slides);
    window.StreamerCarousel.totalSlides = slides.length;
    window.StreamerCarousel.currentIndex = 0;
    
    console.log(`Streamer carousel initialized with ${window.StreamerCarousel.totalSlides} slides`);
    
    // Show first slide
    showStreamerSlide(0);
    
    // Setup drag functionality
    setupDragCarousel(track);
    
    // Setup navigation buttons immediately (delegation already set up)
    setupStreamerButtons();
    setupStreamerDots();
    
    // Start autoplay
    startStreamerAutoplay();
};

// Setup drag functionality for carousel
function setupDragCarousel(track) {
    if (!track) return;
    
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let currentTransform = 0;
    
    track.addEventListener('mousedown', (e) => {
        isDown = true;
        track.style.cursor = 'grabbing';
        track.style.userSelect = 'none';
        startX = e.pageX - track.offsetLeft;
        
        // Get current transform value
        const style = window.getComputedStyle(track);
        const matrix = new DOMMatrix(style.transform);
        currentTransform = matrix.m41; // Get translateX value
        
        // Pause autoplay while dragging
        pauseStreamerAutoplay();
    });
    
    track.addEventListener('mouseleave', () => {
        isDown = false;
        track.style.cursor = 'grab';
        track.style.userSelect = 'auto';
        
        // Resume autoplay
        startStreamerAutoplay();
    });
    
    track.addEventListener('mouseup', () => {
        isDown = false;
        track.style.cursor = 'grab';
        track.style.userSelect = 'auto';
        
        // Resume autoplay
        startStreamerAutoplay();
        
        // Snap to nearest slide
        const slides = document.querySelectorAll('.streamer-card');
        if (slides.length === 0) return;
        
        const slideWidth = slides[0].offsetWidth + 20; // width + gap
        const currentIndex = Math.round(-currentTransform / slideWidth);
        const newIndex = Math.max(0, Math.min(currentIndex, slides.length - 1));
        
        window.StreamerCarousel.currentIndex = newIndex;
        showStreamerSlide(newIndex);
    });
    
    track.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        
        const x = e.pageX - track.offsetLeft;
        const walk = (x - startX) * 1.5; // Scroll speed
        const newTransform = currentTransform + walk;
        
        track.style.transform = `translateX(${newTransform}px)`;
    });
    
    // Touch support for mobile
    track.addEventListener('touchstart', (e) => {
        isDown = true;
        startX = e.touches[0].pageX - track.offsetLeft;
        
        const style = window.getComputedStyle(track);
        const matrix = new DOMMatrix(style.transform);
        currentTransform = matrix.m41;
        
        pauseStreamerAutoplay();
    });
    
    track.addEventListener('touchmove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        
        const x = e.touches[0].pageX - track.offsetLeft;
        const walk = (x - startX) * 1.5;
        const newTransform = currentTransform + walk;
        
        track.style.transform = `translateX(${newTransform}px)`;
        track.style.transition = 'none'; // Disable transition while dragging
    });
    
    track.addEventListener('touchend', () => {
        isDown = false;
        track.style.transition = 'transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)'; // Restore transition
        
        // Snap to nearest slide
        const slides = document.querySelectorAll('.streamer-card');
        if (slides.length === 0) {
            startStreamerAutoplay();
            return;
        }
        
        const slideWidth = slides[0].offsetWidth + 20;
        const currentIndex = Math.round(-currentTransform / slideWidth);
        const newIndex = Math.max(0, Math.min(currentIndex, slides.length - 1));
        
        window.StreamerCarousel.currentIndex = newIndex;
        showStreamerSlide(newIndex);
        
        startStreamerAutoplay();
    });
}

// Function to show a specific slide
function showStreamerSlide(index) {
    console.log(`Showing streamer slide ${index}`);
    
    const slides = document.querySelectorAll('.streamer-card');
    const dots = document.querySelectorAll('.streamer-carousel .dot');
    const track = document.querySelector('.streamer-carousel .carousel-track');
    
    if (!slides.length) return;
    
    const totalSlides = slides.length;
    const actualIndex = ((index % totalSlides) + totalSlides) % totalSlides;
    
    // Update active class
    slides.forEach((slide, i) => {
        slide.classList.remove('active', 'prev', 'next');
        if (i === actualIndex) {
            slide.classList.add('active');
        } else if (i === (actualIndex - 1 + totalSlides) % totalSlides) {
            slide.classList.add('prev');
        } else if (i === (actualIndex + 1) % totalSlides) {
            slide.classList.add('next');
        }
    });
    
    // Update dots
    dots.forEach((dot, i) => {
        dot.classList.remove('active');
        if (i === actualIndex) {
            dot.classList.add('active');
        }
    });
    
    // Update track position
    if (track && slides[0]) {
        const slideWidth = slides[0].offsetWidth + 20;
        const translateX = -actualIndex * slideWidth;
        track.style.transform = `translateX(${translateX}px)`;
    }
    
    window.StreamerCarousel.currentIndex = actualIndex;
}

// Function to change slide (global)
window.changeStreamerSlide = function(direction) {
    console.log('changeStreamerSlide called with direction:', direction);
    const newIndex = window.StreamerCarousel.currentIndex + direction;
    console.log('New index will be:', newIndex);
    showStreamerSlide(newIndex);
    
    // Reset autoplay
    startStreamerAutoplay();
};

// Also as regular function for internal use
function changeStreamerSlide(direction) {
    window.changeStreamerSlide(direction);
}

// Function to go to specific slide
function goToStreamerSlide(index) {
    showStreamerSlide(index);
    startStreamerAutoplay();
}

// Function to setup carousel navigation with event delegation
let streamerCarouselSetupComplete = false;

function setupStreamerButtons() {
    console.log('Setting up streamer carousel buttons...');
    
    const carousel = document.querySelector('.streamer-carousel');
    if (!carousel) {
        console.log('Carousel container not found');
        return;
    }
    
    // Log button existence
    const allBtns = carousel.querySelectorAll('.carousel-btn');
    console.log(`Found ${allBtns.length} carousel buttons in container`);
    
    // Use event delegation for more robust handling
    if (!streamerCarouselSetupComplete) {
        console.log('Adding event delegation listener to carousel...');
        
        // Setup single listener on carousel container using delegation
        carousel.addEventListener('click', (e) => {
            console.log('Click detected on carousel, target:', e.target.tagName, e.target.className);
            
            // Check if clicked element is a navigation button
            const btn = e.target.closest('.carousel-btn');
            if (btn && btn.hasAttribute('data-direction')) {
                e.preventDefault();
                e.stopPropagation();
                
                const direction = parseInt(btn.getAttribute('data-direction'));
                const carouselType = btn.getAttribute('data-carousel');
                
                console.log(`✓ Carousel button clicked - type: ${carouselType}, direction: ${direction}`);
                
                if (carouselType === 'streamer') {
                    console.log('Calling changeStreamerSlide with direction:', direction);
                    changeStreamerSlide(direction);
                }
                return;
            }
            
            // Check if clicked element is a dot
            const dot = e.target.closest('.dot');
            if (dot && dot.closest('.streamer-carousel')) {
                e.preventDefault();
                e.stopPropagation();
                
                // Get the index from the dot
                const dots = document.querySelectorAll('.streamer-carousel .dot');
                const index = Array.from(dots).indexOf(dot);
                
                if (index !== -1) {
                    console.log(`✓ Streamer dot ${index} clicked`);
                    goToStreamerSlide(index);
                }
            }
        });
        
        streamerCarouselSetupComplete = true;
        console.log('✓ Streamer carousel navigation setup with delegation complete');
    } else {
        console.log('Streamer carousel buttons already setup');
    }
}

// Keep this function for compatibility but it now does nothing
function setupStreamerDots() {
    // Dots are now handled in setupStreamerButtons
    console.log('Streamer dots will be handled by button setup');
}

// Function to start autoplay
function startStreamerAutoplay() {
    if (window.StreamerCarousel.autoPlayInterval) {
        clearInterval(window.StreamerCarousel.autoPlayInterval);
    }
    
    window.StreamerCarousel.autoPlayInterval = setInterval(() => {
        changeStreamerSlide(1);
    }, 4000);
}

// Function to pause autoplay
function pauseStreamerAutoplay() {
    if (window.StreamerCarousel.autoPlayInterval) {
        clearInterval(window.StreamerCarousel.autoPlayInterval);
        window.StreamerCarousel.autoPlayInterval = null;
    }
}

// Setup hover pause and initialize buttons immediately
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, setting up streamer carousel buttons...');
    
    const carousel = document.querySelector('.streamer-carousel');
    if (carousel) {
        // Setup buttons immediately when DOM is ready
        setupStreamerButtons();
        
        // Setup hover pause
        carousel.addEventListener('mouseenter', pauseStreamerAutoplay);
        carousel.addEventListener('mouseleave', startStreamerAutoplay);
    } else {
        console.log('Streamer carousel not found on DOM load, will retry...');
    }
});

// ==========================================
// INFO CAROUSEL - Keep existing code
// ==========================================

// Function to setup info carousel buttons
function setupInfoCarouselButtons() {
    const prevBtn = document.querySelector('.info-carousel .carousel-btn.prev');
    const nextBtn = document.querySelector('.info-carousel .carousel-btn.next');
    
    if (prevBtn) {
        const newPrevBtn = prevBtn.cloneNode(true);
        prevBtn.parentNode.replaceChild(newPrevBtn, prevBtn);
        newPrevBtn.addEventListener('click', () => {
            if (window.changeInfoSlide) {
                window.changeInfoSlide(-1);
            }
        });
    }
    
    if (nextBtn) {
        const newNextBtn = nextBtn.cloneNode(true);
        nextBtn.parentNode.replaceChild(newNextBtn, nextBtn);
        newNextBtn.addEventListener('click', () => {
            if (window.changeInfoSlide) {
                window.changeInfoSlide(1);
            }
        });
    }
    
    // Setup dots
    const dots = document.querySelectorAll('.info-carousel .dot');
    dots.forEach((dot, index) => {
        const newDot = dot.cloneNode(true);
        dot.parentNode.replaceChild(newDot, dot);
        newDot.addEventListener('click', () => {
            if (window.currentInfoSlide) {
                window.currentInfoSlide(index + 1);
            }
        });
    });
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOMContentLoaded fired');
    
    // Initialize all managers
    new LanguageManager();
    new NavigationManager();
    new AnimationManager();
    new StatsCounter();
    new StreamerManager();
    new DownloadManager();
    new DonationManager();
    
    // Add custom CSS for animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes floatUp {
            to {
                transform: translateY(-100vh);
                opacity: 0;
            }
        }
        
        .donation-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            animation: fadeIn 0.3s ease;
        }
        
        .modal-content {
            background: var(--primary-color);
            border-radius: 20px;
            padding: 30px;
            max-width: 500px;
            width: 90%;
            border: 2px solid var(--gold-color);
            box-shadow: var(--shadow-glow);
        }
        
        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
        }
        
        .close-modal {
            font-size: 24px;
            cursor: pointer;
            color: var(--gold-color);
        }
        
        .payment-methods {
            display: flex;
            gap: 10px;
            margin-top: 20px;
        }
        
        .payment-btn {
            flex: 1;
            padding: 10px;
            background: var(--gradient-gold);
            color: var(--primary-color);
            border: none;
            border-radius: 10px;
            cursor: pointer;
            font-weight: 600;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
    `;
    document.head.appendChild(style);
});

// Add some additional visual effects
window.addEventListener('load', () => {
    // Add loading animation
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
    
    // Add parallax effect to hero background
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const heroBackground = document.querySelector('.hero-background');
        if (heroBackground) {
            heroBackground.style.transform = `translateY(${scrolled * 0.2}px)`;
        }
    });

    // Carousel functionality - Solo inicializar info carousel aquí
    // El streamer carousel se inicializará cuando se carguen los streamers dinámicamente
    console.log('Page loaded, initializing info carousel...');
    setupInfoCarousel();
});

// Info Carousel functionality
let currentInfoSlideIndex = 0; // Will be set to middle index in setupInfoCarousel
const infoSlides = document.querySelectorAll('.info-carousel .info-card');
const infoDots = document.querySelectorAll('.info-carousel .dot');
const infoTrack = document.querySelector('.info-carousel .carousel-track');
let infoAutoPlayInterval;

function setupInfoCarousel() {
    // Re-query all elements
    const infoCarousel = document.querySelector('.info-carousel');
    const currentInfoSlides = document.querySelectorAll('.info-carousel .info-card');
    
    console.log('Info carousel element:', infoCarousel);
    console.log('Info slides found:', currentInfoSlides.length);
    
    if (currentInfoSlides.length === 0) {
        console.log('No info slides found for carousel setup');
        return;
    }
    
    console.log('Setting up info carousel with', currentInfoSlides.length, 'slides');
    
    // Initialize info carousel with first slide (index 0)
    showInfoSlide(0);
    
    console.log('Info carousel initialized');
    
    // Auto-play info carousel with automatic transition
    startInfoAutoPlay();
    
    // Pause auto-play on hover
    if (infoCarousel) {
        infoCarousel.addEventListener('mouseenter', pauseInfoAutoPlay);
        infoCarousel.addEventListener('mouseleave', startInfoAutoPlay);
    }
    
    // Setup button listeners after a short delay
    setTimeout(() => {
        setupInfoCarouselButtons();
    }, 100);
}

function startInfoAutoPlay() {
    if (infoAutoPlayInterval) {
        clearInterval(infoAutoPlayInterval);
    }
    infoAutoPlayInterval = setInterval(() => {
        window.changeInfoSlide(1);
    }, 5000); // Change slide every 5 seconds for info cards
}

function pauseInfoAutoPlay() {
    if (infoAutoPlayInterval) {
        clearInterval(infoAutoPlayInterval);
    }
}

function showInfoSlide(index) {
    console.log('showInfoSlide called with index:', index);
    
    // Re-query elements dynamically
    const currentInfoSlides = document.querySelectorAll('.info-carousel .info-card');
    const currentInfoDots = document.querySelectorAll('.info-carousel .dot');
    const currentInfoTrack = document.querySelector('.info-carousel .carousel-track');
    
    const totalSlides = currentInfoSlides.length;
    
    console.log('Total info slides in showInfoSlide:', totalSlides);
    
    if (totalSlides === 0) {
        console.log('No info slides found in showInfoSlide');
        return;
    }
    
    // Remove all classes
    currentInfoSlides.forEach(slide => {
        slide.classList.remove('active', 'prev', 'next');
    });
    
    // Update dots
    currentInfoDots.forEach(dot => {
        dot.classList.remove('active');
    });
    
    // Set active slide
    if (currentInfoSlides[index]) {
        currentInfoSlides[index].classList.add('active');
        console.log('Set slide', index, 'as active');
    }
    
    // Set previous slide
    const prevIndex = index === 0 ? totalSlides - 1 : index - 1;
    if (currentInfoSlides[prevIndex]) {
        currentInfoSlides[prevIndex].classList.add('prev');
    }
    
    // Set next slide
    const nextIndex = index === totalSlides - 1 ? 0 : index + 1;
    if (currentInfoSlides[nextIndex]) {
        currentInfoSlides[nextIndex].classList.add('next');
    }
    
    // Update dots
    if (currentInfoDots[index]) {
        currentInfoDots[index].classList.add('active');
    }
    
    // Move track to center the active slide
    if (currentInfoSlides[0] && currentInfoTrack) {
        const slideWidth = currentInfoSlides[0].offsetWidth + 20; // width + gap
        const containerWidth = currentInfoTrack.parentElement.offsetWidth;
        const translateX = -index * slideWidth + (containerWidth / 2) - (slideWidth / 2);
        currentInfoTrack.style.transform = `translateX(${translateX}px)`;
        console.log('Moved track to position:', translateX);
    }
    
    currentInfoSlideIndex = index;
}

// These functions are now defined later in the file after showInfoSlide and startInfoAutoPlay

function nextInfoSlide() {
    if (window.changeInfoSlide) {
        window.changeInfoSlide(1);
    }
}

function prevInfoSlide() {
    if (window.changeInfoSlide) {
        window.changeInfoSlide(-1);
    }
}

// Define info slide functions globally AFTER all helper functions are defined  
window.changeInfoSlide = function(direction) {
    console.log('changeInfoSlide called with direction:', direction);
    const currentInfoSlides = document.querySelectorAll('.info-carousel .info-card');
    const totalSlides = currentInfoSlides.length;
    
    console.log('Total info slides:', totalSlides, 'Current index:', currentInfoSlideIndex);
    
    if (totalSlides === 0) {
        console.log('No info slides found, skipping slide change');
        return;
    }
    
    currentInfoSlideIndex += direction;
    
    if (currentInfoSlideIndex >= totalSlides) {
        currentInfoSlideIndex = 0;
    } else if (currentInfoSlideIndex < 0) {
        currentInfoSlideIndex = totalSlides - 1;
    }
    
    console.log('New info index:', currentInfoSlideIndex);
    showInfoSlide(currentInfoSlideIndex);
    startInfoAutoPlay();
};

window.currentInfoSlide = function(index) {
    console.log('currentInfoSlide called with index:', index);
    showInfoSlide(index - 1);
    startInfoAutoPlay();
};

// Help Modal Functions
function openHelpModal() {
    const modal = document.getElementById('helpModal');
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }
}

function closeHelpModal() {
    console.log('closeHelpModal called from script.js');
    const modal = document.getElementById('helpModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto'; // Restore scrolling
        console.log('Modal closed successfully from script.js');
    } else {
        console.error('Modal not found in script.js');
    }
}

// Close modal when clicking outside of it
window.onclick = function(event) {
    const modal = document.getElementById('helpModal');
    if (event.target === modal) {
        closeHelpModal();
    }
}

// Close modal with Escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeHelpModal();
    }
});

// Function to reset streamer carousel after dynamic load
window.resetStreamerCarousel = function(numStreamers) {
    console.log('Resetting streamer carousel with', numStreamers, 'streamers');
    
    // Verificar que no haya duplicados antes de reinicializar
    const currentCards = document.querySelectorAll('.streamer-card');
    console.log('Current cards found:', currentCards.length);
    
    if (currentCards.length !== numStreamers) {
        console.warn('Card count mismatch! Expected:', numStreamers, 'Found:', currentCards.length);
    }
    
    // Initialize new carousel
    if (typeof window.setupStreamerCarousel === 'function') {
        window.setupStreamerCarousel();
    }
};
