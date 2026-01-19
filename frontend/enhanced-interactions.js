// Enhanced Interactions and Animations for Exam Crafter
// This file contains additional functionality for smooth transitions and micro-interactions

(function() {
    'use strict';

    // Page Transition System
    class PageTransition {
        constructor() {
            this.init();
        }

        init() {
            this.addPageLoadAnimation();
            this.addScrollAnimations();
            this.addNavbarScroll();
            this.addSmoothScrolling();
            this.addLoadingStates();
            this.addHoverEffects();
            this.addKeyboardNavigation();
            this.addClickAnimations();
        }

        // Page load animations
        addPageLoadAnimation() {
            window.addEventListener('load', () => {
                const pageLoader = document.querySelector('.page-loading');
                if (pageLoader) {
                    setTimeout(() => {
                        pageLoader.classList.add('hidden');
                        setTimeout(() => {
                            pageLoader.remove();
                        }, 500);
                    }, 300);
                }

                // Animate page elements
                this.animatePageElements();
            });

            // Add page transition class to body
            document.body.classList.add('page-transition');
            setTimeout(() => {
                document.body.classList.add('loaded');
            }, 100);
        }

        // Animate elements as they come into view
        addScrollAnimations() {
            const observerOptions = {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            };

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const element = entry.target;
                        const animationType = element.dataset.animation || 'fade-in-up';
                        
                        element.classList.add('animate-' + animationType.replace('_', '-'));
                        observer.unobserve(element);
                    }
                });
            }, observerOptions);

            // Observe elements with animation data attributes
            const animatedElements = document.querySelectorAll(
                '.step, .paper-card, .stat-card, .floating-card, .info-card, .faq-item'
            );

            animatedElements.forEach((el, index) => {
                el.style.opacity = '0';
                el.style.transform = 'translateY(30px)';
                el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                el.style.transitionDelay = `${index * 0.1}s`;
                
                if (!el.dataset.animation) {
                    el.dataset.animation = 'fade-in-up';
                }
                
                observer.observe(el);
            });
        }

        // Navbar scroll effects
        addNavbarScroll() {
            let lastScrollY = window.scrollY;
            const navbar = document.querySelector('.navbar');

            window.addEventListener('scroll', () => {
                const currentScrollY = window.scrollY;

                if (navbar) {
                    if (currentScrollY > 100) {
                        navbar.classList.add('scrolled');
                    } else {
                        navbar.classList.remove('scrolled');
                    }

                    // Hide/show navbar on scroll
                    if (currentScrollY > lastScrollY && currentScrollY > 200) {
                        navbar.style.transform = 'translateY(-100%)';
                    } else {
                        navbar.style.transform = 'translateY(0)';
                    }
                }

                lastScrollY = currentScrollY;
            });
        }

        // Smooth scrolling for anchor links
        addSmoothScrolling() {
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', function(e) {
                    e.preventDefault();
                    const target = document.querySelector(this.getAttribute('href'));
                    
                    if (target) {
                        const offsetTop = target.offsetTop - 80;
                        window.scrollTo({
                            top: offsetTop,
                            behavior: 'smooth'
                        });
                    }
                });
            });
        }

        // Loading states for buttons
        addLoadingStates() {
            const buttons = document.querySelectorAll('.cta-btn, .auth-btn, .submit-btn, .generate-btn');
            
            buttons.forEach(button => {
                button.addEventListener('click', function() {
                    if (!this.classList.contains('loading')) {
                        this.classList.add('loading');
                        
                        // Remove loading state after some time (for demo purposes)
                        setTimeout(() => {
                            this.classList.remove('loading');
                        }, 2000);
                    }
                });
            });
        }

        // Enhanced hover effects
        addHoverEffects() {
            // Add hover lift effect to cards
            const cards = document.querySelectorAll(
                '.step, .paper-card, .stat-card, .info-card, .floating-card'
            );

            cards.forEach(card => {
                card.classList.add('hover-lift');
                
                card.addEventListener('mouseenter', function() {
                    this.style.transform = 'translateY(-8px) scale(1.02)';
                    this.style.transition = 'all 0.3s ease';
                });

                card.addEventListener('mouseleave', function() {
                    this.style.transform = 'translateY(0) scale(1)';
                });
            });

            // Add icon bounce effect
            const icons = document.querySelectorAll('.step-icon, .feature-item i, .floating-card i');
            icons.forEach(icon => {
                icon.classList.add('icon-bounce');
            });

            // Add shimmer effect to highlighted text
            const highlightedElements = document.querySelectorAll('.highlight, .nav-logo');
            highlightedElements.forEach(element => {
                element.addEventListener('mouseenter', function() {
                    this.classList.add('text-shimmer');
                });

                element.addEventListener('mouseleave', function() {
                    setTimeout(() => {
                        this.classList.remove('text-shimmer');
                    }, 2000);
                });
            });
        }

        // Keyboard navigation improvements
        addKeyboardNavigation() {
            // Add focus management for modals
            const modals = document.querySelectorAll('.modal');
            
            modals.forEach(modal => {
                modal.addEventListener('keydown', function(e) {
                    if (e.key === 'Escape') {
                        const closeBtn = this.querySelector('.modal-close');
                        if (closeBtn) closeBtn.click();
                    }
                    
                    // Trap focus within modal
                    if (e.key === 'Tab') {
                        this.trapFocus(e);
                    }
                });
            });

            // Add focus styles
            const focusableElements = document.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );

            focusableElements.forEach(element => {
                element.addEventListener('focus', function() {
                    this.classList.add('focus-visible');
                });

                element.addEventListener('blur', function() {
                    this.classList.remove('focus-visible');
                });
            });
        }

        // Click animations
        addClickAnimations() {
            const clickableElements = document.querySelectorAll(
                'button, .nav-link, .tab-btn, .paper-card, .clickable'
            );

            clickableElements.forEach(element => {
                element.classList.add('clickable');
                
                element.addEventListener('mousedown', function() {
                    this.style.transform = 'scale(0.98)';
                });

                element.addEventListener('mouseup', function() {
                    this.style.transform = '';
                });

                element.addEventListener('mouseleave', function() {
                    this.style.transform = '';
                });
            });
        }

        // Animate page elements on load
        animatePageElements() {
            const heroTitle = document.querySelector('.hero-title');
            const heroDescription = document.querySelector('.hero-description');
            const heroFeatures = document.querySelector('.hero-features');
            const heroActions = document.querySelector('.hero-actions');
            const heroVisual = document.querySelector('.hero-visual');

            if (heroTitle) {
                heroTitle.style.animation = 'fadeInUp 1s ease forwards';
            }
            
            if (heroDescription) {
                heroDescription.style.animation = 'fadeInUp 1s ease 0.2s forwards';
            }
            
            if (heroFeatures) {
                heroFeatures.style.animation = 'fadeInUp 1s ease 0.4s forwards';
            }
            
            if (heroActions) {
                heroActions.style.animation = 'fadeInUp 1s ease 0.6s forwards';
            }
            
            if (heroVisual) {
                heroVisual.style.animation = 'fadeInRight 1s ease 0.8s forwards';
            }
        }

        // Trap focus within element (for modals)
        trapFocus(e) {
            const focusableElements = this.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];

            if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                    lastElement.focus();
                    e.preventDefault();
                }
            } else {
                if (document.activeElement === lastElement) {
                    firstElement.focus();
                    e.preventDefault();
                }
            }
        }
    }

    // Performance optimizations
    class PerformanceOptimizer {
        constructor() {
            this.init();
        }

        init() {
            this.debounceScrollEvents();
            this.lazyLoadImages();
            this.preloadCriticalResources();
        }

        // Debounce scroll events
        debounceScrollEvents() {
            let ticking = false;
            
            function updateScrollEvents() {
                // Scroll-based animations go here
                ticking = false;
            }

            window.addEventListener('scroll', () => {
                if (!ticking) {
                    requestAnimationFrame(updateScrollEvents);
                    ticking = true;
                }
            });
        }

        // Lazy load images
        lazyLoadImages() {
            const images = document.querySelectorAll('img[data-src]');
            
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.classList.remove('lazy');
                        imageObserver.unobserve(img);
                    }
                });
            });

            images.forEach(img => imageObserver.observe(img));
        }

        // Preload critical resources
        preloadCriticalResources() {
            const criticalFonts = [
                'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap'
            ];

            criticalFonts.forEach(font => {
                const link = document.createElement('link');
                link.rel = 'preload';
                link.href = font;
                link.as = 'style';
                document.head.appendChild(link);
            });
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            new PageTransition();
            new PerformanceOptimizer();
        });
    } else {
        new PageTransition();
        new PerformanceOptimizer();
    }

    // Add CSS for enhanced animations
    const style = document.createElement('style');
    style.textContent = `
        .page-transition {
            opacity: 0;
            transform: translateY(20px);
            transition: opacity 0.6s ease, transform 0.6s ease;
        }

        .page-transition.loaded {
            opacity: 1;
            transform: translateY(0);
        }

        .loading {
            position: relative;
            pointer-events: none;
        }

        .loading::after {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            width: 20px;
            height: 20px;
            margin: -10px 0 0 -10px;
            border: 2px solid transparent;
            border-top: 2px solid currentColor;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }

        .navbar {
            transition: transform 0.3s ease, background-color 0.3s ease, box-shadow 0.3s ease;
        }

        .hover-lift {
            transition: all 0.3s ease;
        }

        .clickable {
            transition: transform 0.1s ease;
            cursor: pointer;
        }

        .focus-visible {
            outline: 2px solid var(--primary-blue, #2563eb);
            outline-offset: 2px;
        }

        .lazy {
            opacity: 0;
            transition: opacity 0.3s;
        }

        .lazy.loaded {
            opacity: 1;
        }
    `;
    document.head.appendChild(style);

})();