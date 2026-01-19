// Contact Page JavaScript Functionality

document.addEventListener('DOMContentLoaded', function() {
    // Get form elements
    const contactForm = document.getElementById('contact-form');
    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const subjectSelect = document.getElementById('contact-subject');
    const messageTextarea = document.getElementById('contact-message');
    const successModal = document.getElementById('success-modal-overlay');
    const closeModalBtn = document.getElementById('success-close');
    const messageCounter = document.getElementById('char-count');

    // Error message elements
    const nameError = document.getElementById('name-error');
    const emailError = document.getElementById('email-error');
    const messageError = document.getElementById('message-error');

    // Validation patterns
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const namePattern = /^[a-zA-Z\s]{2,50}$/;

    // Real-time validation functions
    function validateName() {
        const name = nameInput.value.trim();
        
        if (name === '') {
            showError(nameInput, nameError, 'Name is required');
            return false;
        } else if (name.length < 2) {
            showError(nameInput, nameError, 'Name must be at least 2 characters');
            return false;
        } else if (!namePattern.test(name)) {
            showError(nameInput, nameError, 'Name can only contain letters and spaces');
            return false;
        } else {
            showSuccess(nameInput, nameError);
            return true;
        }
    }

    function validateEmail() {
        const email = emailInput.value.trim();
        
        if (email === '') {
            showError(emailInput, emailError, 'Email is required');
            return false;
        } else if (!emailPattern.test(email)) {
            showError(emailInput, emailError, 'Please enter a valid email address');
            return false;
        } else {
            showSuccess(emailInput, emailError);
            return true;
        }
    }

    function validateMessage() {
        const message = messageTextarea.value.trim();
        
        if (message === '') {
            showError(messageTextarea, messageError, 'Message is required');
            return false;
        } else if (message.length < 10) {
            showError(messageTextarea, messageError, 'Message must be at least 10 characters');
            return false;
        } else if (message.length > 1000) {
            showError(messageTextarea, messageError, 'Message cannot exceed 1000 characters');
            return false;
        } else {
            showSuccess(messageTextarea, messageError);
            return true;
        }
    }

    function showError(input, errorElement, message) {
        input.classList.add('error');
        input.classList.remove('success');
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }

    function showSuccess(input, errorElement) {
        input.classList.remove('error');
        input.classList.add('success');
        errorElement.style.display = 'none';
    }

    // Message counter functionality
    function updateMessageCounter() {
        const currentLength = messageTextarea.value.length;
        messageCounter.textContent = `${currentLength}/1000`;
        
        if (currentLength > 1000) {
            messageCounter.style.color = '#dc2626';
        } else if (currentLength > 800) {
            messageCounter.style.color = '#f59e0b';
        } else {
            messageCounter.style.color = '#6b7280';
        }
    }

    // Event listeners for real-time validation
    nameInput.addEventListener('blur', validateName);
    nameInput.addEventListener('input', function() {
        if (nameInput.classList.contains('error')) {
            validateName();
        }
    });

    emailInput.addEventListener('blur', validateEmail);
    emailInput.addEventListener('input', function() {
        if (emailInput.classList.contains('error')) {
            validateEmail();
        }
    });

    messageTextarea.addEventListener('blur', validateMessage);
    messageTextarea.addEventListener('input', function() {
        updateMessageCounter();
        if (messageTextarea.classList.contains('error')) {
            validateMessage();
        }
    });

    // Initialize message counter
    updateMessageCounter();

    // Form submission handling
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Validate all fields
        const isNameValid = validateName();
        const isEmailValid = validateEmail();
        const isMessageValid = validateMessage();
        
        if (isNameValid && isEmailValid && isMessageValid) {
            // Show loading state
            const submitBtn = contactForm.querySelector('.submit-btn');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            submitBtn.disabled = true;
            
            // Simulate form submission delay
            setTimeout(() => {
                // Save form data to localStorage (optional)
                saveContactSubmission();
                
                // Reset form
                contactForm.reset();
                updateMessageCounter();
                
                // Remove validation classes
                [nameInput, emailInput, messageTextarea].forEach(input => {
                    input.classList.remove('error', 'success');
                });
                
                // Reset submit button
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                
                // Show success modal
                showSuccessModal();
                
            }, 1500); // 1.5 second delay to simulate server processing
        } else {
            // Scroll to first error
            const firstError = contactForm.querySelector('.error');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                firstError.focus();
            }
        }
    });

    // Save contact submission to localStorage
    function saveContactSubmission() {
        const submission = {
            id: Date.now(),
            name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            subject: subjectSelect.value,
            message: messageTextarea.value.trim(),
            timestamp: new Date().toISOString(),
            newsletter: document.getElementById('newsletter').checked
        };
        
        let submissions = JSON.parse(localStorage.getItem('contactSubmissions') || '[]');
        submissions.push(submission);
        
        // Keep only last 50 submissions
        if (submissions.length > 50) {
            submissions = submissions.slice(-50);
        }
        
        localStorage.setItem('contactSubmissions', JSON.stringify(submissions));
    }

    // Success modal functionality
    function showSuccessModal() {
        successModal.style.display = 'flex';
        successModal.classList.add('show');
        document.body.style.overflow = 'hidden';
        
        // Auto-close modal after 5 seconds
        setTimeout(() => {
            hideSuccessModal();
        }, 5000);
    }

    function hideSuccessModal() {
        successModal.classList.remove('show');
        document.body.style.overflow = '';
        
        setTimeout(() => {
            successModal.style.display = 'none';
        }, 300);
    }

    // Modal close events
    closeModalBtn.addEventListener('click', hideSuccessModal);
    
    successModal.addEventListener('click', function(e) {
        if (e.target === successModal) {
            hideSuccessModal();
        }
    });

    // Escape key to close modal
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && successModal.classList.contains('show')) {
            hideSuccessModal();
        }
    });

    // FAQ accordion functionality
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        const icon = question.querySelector('i');
        
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            
            // Close all other FAQ items
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                    const otherIcon = otherItem.querySelector('.faq-question i');
                    otherIcon.style.transform = 'rotate(0deg)';
                }
            });
            
            // Toggle current item
            if (isActive) {
                item.classList.remove('active');
                icon.style.transform = 'rotate(0deg)';
            } else {
                item.classList.add('active');
                icon.style.transform = 'rotate(180deg)';
            }
        });
    });

    // Smooth scroll for internal links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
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

    // Contact cards hover effect enhancement
    const contactCards = document.querySelectorAll('.contact-card');
    
    contactCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });

    // Initialize animations on page load
    function initPageAnimations() {
        const animatedElements = document.querySelectorAll('.contact-hero, .contact-form, .contact-info, .faq-section');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, {
            threshold: 0.1
        });
        
        animatedElements.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });
    }

    // Initialize page animations
    initPageAnimations();
});

// Navigation functionality (shared across pages)
function initNavigation() {
    // Check if user is logged in
    const currentUser = localStorage.getItem('currentUser');
    const loginBtn = document.querySelector('.login-btn');
    const navLinks = document.querySelector('.nav-links');
    
    if (currentUser && loginBtn) {
        const userData = JSON.parse(currentUser);
        loginBtn.innerHTML = `<i class="fas fa-user"></i> Welcome, ${userData.name}`;
        loginBtn.style.pointerEvents = 'none';
        
        // Add logout option
        const logoutBtn = document.createElement('button');
        logoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Logout';
        logoutBtn.className = 'logout-btn';
        logoutBtn.onclick = logout;
        
        if (navLinks) {
            navLinks.appendChild(logoutBtn);
        }
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Initialize navigation on page load
document.addEventListener('DOMContentLoaded', initNavigation);