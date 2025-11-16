// ===== GLOBAL VARIABLES =====
let currentTheme = localStorage.getItem('theme') || 'light';
let isScrolling = false;

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    initializeTheme();
    initializeAnimations();
    initializeNavigation();
    initializeTypingEffect();
    initializeRolesTypewriter();
    initializeCursor();
    initializeScrollEffects();
    initializeSkillBars();
    initializeCounters();
    initializeContactForm();
    initializeAIChat();
});

// ===== THEME MANAGEMENT =====
function initializeTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    
    // Set initial theme
    if (currentTheme === 'dark') {
        body.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
    
    themeToggle.addEventListener('click', function() {
        if (currentTheme === 'light') {
            currentTheme = 'dark';
            body.setAttribute('data-theme', 'dark');
            themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            currentTheme = 'light';
            body.removeAttribute('data-theme');
            themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
        
        localStorage.setItem('theme', currentTheme);
    });
}

// ===== ANIMATION INITIALIZATION =====
function initializeAnimations() {
    AOS.init({
        duration: 800,
        easing: 'ease-in-out',
        once: true,
        offset: 100,
        delay: 0
    });
}

// ===== NAVIGATION =====
function initializeNavigation() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Sticky navbar on scroll
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            navbar.style.background = currentTheme === 'dark' 
                ? 'rgba(15, 15, 35, 0.98)' 
                : 'rgba(255, 255, 255, 0.98)';
            navbar.style.backdropFilter = 'blur(15px)';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.background = currentTheme === 'dark' 
                ? 'rgba(15, 15, 35, 0.95)' 
                : 'rgba(255, 255, 255, 0.95)';
            navbar.style.backdropFilter = 'blur(10px)';
            navbar.style.boxShadow = 'none';
        }
    });
    
    // Mobile menu toggle
    hamburger.addEventListener('click', function() {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('show');
        document.body.style.overflow = navMenu.classList.contains('show') ? 'hidden' : 'auto';
    });
    
    // Close mobile menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            hamburger.classList.remove('active');
            navMenu.classList.remove('show');
            document.body.style.overflow = 'auto';
        });
    });
    
    // Active nav link highlighting
    window.addEventListener('scroll', highlightActiveNavLink);
}

function highlightActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.getBoundingClientRect().top;
        const sectionHeight = section.offsetHeight;
        
        if (sectionTop <= 200 && sectionTop + sectionHeight > 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}

// ===== TYPING EFFECT =====
function initializeTypingEffect() {
    const typingText = document.getElementById('typing-text');
    const heroSection = document.getElementById('home');
    if (!typingText || !heroSection || !heroSection.contains(typingText)) return;

    const text = typingText.getAttribute('data-text') || 'Amit Sharma';
    typingText.textContent = '';
    typingText.classList.remove('completed');

    let index = 0;
    const speed = 100; // ms per character

    function typeNext() {
        // safety: ensure element still exists and in hero
        if (!document.body.contains(typingText) || !heroSection.contains(typingText)) return;
        if (index < text.length) {
            typingText.textContent += text.charAt(index);
            index++;
            setTimeout(typeNext, speed);
        } else {
            // hide cursor after a short pause
            setTimeout(() => typingText.classList.add('completed'), 1000);
        }
    }

    typeNext();
}

// ===== ROLES TYPEWRITER (Hero subtitle) =====
function initializeRolesTypewriter() {
    const el = document.getElementById('typing-roles');
    const hero = document.getElementById('home');
    if (!el || !hero || !hero.contains(el)) return;

    const roles = [
        'Full‑Stack Web Developer',
        'WordPress Developer',
        'Excel Expert',
        'Graphics Designer'
    ];

    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;

    function tick() {
        const word = roles[roleIdx];
        if (deleting) {
            charIdx--;
        } else {
            charIdx++;
        }

        el.textContent = word.substring(0, Math.max(0, charIdx));

        let delay = deleting ? 50 : 100;

        if (!deleting && charIdx === word.length) {
            delay = 1500; // pause at end
            deleting = true;
        } else if (deleting && charIdx === 0) {
            deleting = false;
            roleIdx = (roleIdx + 1) % roles.length;
            delay = 400;
        }

        setTimeout(tick, delay);
    }

    tick();
}

// ===== ANIMATED CURSOR =====
function initializeCursor() {
    const cursor = document.querySelector('.cursor');
    const cursorFollow = document.querySelector('.cursor-follow');
    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;
    
    if (!cursor || !cursorFollow) return;
    
    // Check if device supports hover (not touch device)
    if (window.matchMedia("(hover: hover)").matches) {
        document.addEventListener('mousemove', function(e) {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            cursor.style.left = mouseX + 'px';
            cursor.style.top = mouseY + 'px';
        });
        
        // Smooth follow cursor
        function animateCursor() {
            cursorX += (mouseX - cursorX) * 0.1;
            cursorY += (mouseY - cursorY) * 0.1;
            
            cursorFollow.style.left = cursorX + 'px';
            cursorFollow.style.top = cursorY + 'px';
            
            requestAnimationFrame(animateCursor);
        }
        animateCursor();
        
        // Cursor hover effects
        const hoverElements = document.querySelectorAll('a, button, .btn, .project-card, .skill-card, .service-card');
        
        hoverElements.forEach(element => {
            element.addEventListener('mouseenter', function() {
                cursor.style.transform = 'scale(2)';
                cursorFollow.style.transform = 'scale(1.5)';
                cursorFollow.style.borderWidth = '1px';
            });
            
            element.addEventListener('mouseleave', function() {
                cursor.style.transform = 'scale(1)';
                cursorFollow.style.transform = 'scale(1)';
                cursorFollow.style.borderWidth = '2px';
            });
        });
    }
}

// ===== SCROLL EFFECTS =====
function initializeScrollEffects() {
    const scrollTopBtn = document.getElementById('scroll-top');
    
    window.addEventListener('scroll', function() {
        // Show/hide scroll to top button
        if (window.scrollY > 500) {
            scrollTopBtn.classList.add('show');
        } else {
            scrollTopBtn.classList.remove('show');
        }
        
        // Parallax effect disabled for responsiveness and stability
        // const hero = document.querySelector('.hero');
        // if (hero) {
        //     const scrolled = window.scrollY;
        //     const parallax = scrolled * 0.5;
        //     hero.style.transform = `translateY(${parallax}px)`;
        // }
        
        // Floating shapes animation
        const shapes = document.querySelectorAll('.shape');
        shapes.forEach((shape, index) => {
            const speed = (index + 1) * 0.1;
            const yPos = -(window.scrollY * speed);
            shape.style.transform = `translateY(${yPos}px) rotate(${window.scrollY * 0.1}deg)`;
        });
    });
    
    // Smooth scroll to top
    scrollTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// ===== SKILL BARS ANIMATION =====
function initializeSkillBars() {
    const skillBars = document.querySelectorAll('.progress-bar');
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const progressBar = entry.target;
                const progress = progressBar.getAttribute('data-progress');
                
                setTimeout(() => {
                    progressBar.style.width = progress + '%';
                }, 200);
                
                observer.unobserve(progressBar);
            }
        });
    }, { threshold: 0.5 });
    
    skillBars.forEach(bar => {
        observer.observe(bar);
    });
}

// ===== COUNTER ANIMATION =====
function initializeCounters() {
    const counters = document.querySelectorAll('.stat-number');
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-count'));
                const increment = target / 200;
                let current = 0;
                
                const updateCounter = () => {
                    if (current < target) {
                        current += increment;
                        counter.textContent = Math.ceil(current);
                        requestAnimationFrame(updateCounter);
                    } else {
                        counter.textContent = target;
                    }
                };
                
                updateCounter();
                observer.unobserve(counter);
            }
        });
    }, { threshold: 0.7 });
    
    counters.forEach(counter => {
        observer.observe(counter);
    });
}

// ===== CONTACT FORM =====
function initializeContactForm() {
    const forms = document.querySelectorAll('.contact-form');
    if (!forms.length) return;

    forms.forEach(contactForm => {
        const submitBtn = contactForm.querySelector('.btn-submit');
        const statusEl = document.getElementById('form-status');

        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            const formData = new FormData(contactForm);
            const name = (formData.get('name') || '').toString().trim();
            const email = (formData.get('email') || '').toString().trim();
            const phone = (formData.get('phone') || '').toString().trim();
            const subject = (formData.get('subject') || '').toString().trim();
            const message = (formData.get('message') || '').toString().trim();

            if (!name || !email || !subject || !message) {
                showNotification('Please fill in all required fields', 'error');
                if (statusEl) { statusEl.style.color = '#e74c3c'; statusEl.textContent = 'Please fill in all required fields.'; }
                return;
            }
            if (!isValidEmail(email)) {
                showNotification('Please enter a valid email address', 'error');
                if (statusEl) { statusEl.style.color = '#e74c3c'; statusEl.textContent = 'Enter a valid email address.'; }
                return;
            }

            const original = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span>Sending...</span><i class="fas fa-spinner fa-spin"></i>';

            try {
                // reCAPTCHA v3 token (if loaded)
                let recaptchaToken = null;
                if (window.grecaptcha && typeof window.grecaptcha.execute === 'function') {
                    try {
                        recaptchaToken = await window.grecaptcha.execute('6LcHy-QrAAAAAHruvjgwSVeU5VXZzWh4V3lShWy8', { action: 'contact_submit' });
                    } catch (err) {
                        console.warn('reCAPTCHA execute failed:', err);
                    }
                }

                const res = await fetch('http://localhost:5000/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, phone, subject, message, recaptchaToken })
                });
                const json = await res.json();
                if (!res.ok) throw new Error(json.error || 'Failed to send');

                showNotification('Message sent successfully! I\'ll get back to you soon.', 'success');
                if (statusEl) { statusEl.style.color = '#27ae60'; statusEl.textContent = 'Message sent successfully!'; }
                contactForm.reset();
            } catch (err) {
                showNotification('Error sending message. Please try again later.', 'error');
                if (statusEl) { statusEl.style.color = '#e74c3c'; statusEl.textContent = 'Error: ' + err.message; }
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = original;
            }
        });
    });

    // Floating label behavior
    const formInputs = document.querySelectorAll('.form-group input, .form-group textarea');
    formInputs.forEach(input => {
        input.setAttribute('placeholder', ' ');
        input.addEventListener('focus', function() { this.parentElement.classList.add('focused'); });
        input.addEventListener('blur', function() { if (!this.value) { this.parentElement.classList.remove('focused'); } });
        if (input.value) { input.parentElement.classList.add('focused'); }
    });
}

// ===== UTILITY FUNCTIONS =====
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        transform: translateX(400px);
        transition: transform 0.3s ease;
        max-width: 350px;
        font-family: 'Poppins', sans-serif;
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Close functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        hideNotification(notification);
    });
    
    // Auto close after 5 seconds
    setTimeout(() => {
        hideNotification(notification);
    }, 5000);
}

function hideNotification(notification) {
    notification.style.transform = 'translateX(400px)';
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 300);
}

// ===== SMOOTH SCROLL FOR NAVIGATION LINKS =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        
        if (target) {
            const headerHeight = document.querySelector('.navbar').offsetHeight;
            const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// ===== INTERSECTION OBSERVER FOR ANIMATIONS =====
function observeElements() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
                
                // Add staggered animation for children
                const children = entry.target.querySelectorAll('.animate-child');
                children.forEach((child, index) => {
                    setTimeout(() => {
                        child.classList.add('animate');
                    }, index * 100);
                });
            }
        });
    }, observerOptions);
    
    // Observe elements that need animation
    const elementsToObserve = document.querySelectorAll(
        '.project-card, .skill-card, .service-card, .about-image, .about-text'
    );
    
    elementsToObserve.forEach(element => {
        observer.observe(element);
    });
}

// ===== PERFORMANCE OPTIMIZATIONS =====
// Throttle scroll events
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Debounce resize events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Optimize scroll events
window.addEventListener('scroll', throttle(function() {
    // Scroll-dependent functions here
    if (!isScrolling) {
        window.requestAnimationFrame(function() {
            highlightActiveNavLink();
            isScrolling = false;
        });
        isScrolling = true;
    }
}, 16));

// ===== PRELOADER =====
window.addEventListener('load', function() {
    // Hide preloader if exists
    const preloader = document.querySelector('.preloader');
    if (preloader) {
        preloader.style.opacity = '0';
        setTimeout(() => {
            preloader.style.display = 'none';
        }, 500);
    }
    
    // Initialize intersection observer
    observeElements();
    
    // Add loading class to body for animations
    document.body.classList.add('loaded');
});

// ===== ERROR HANDLING =====
window.addEventListener('error', function(e) {
    console.error('An error occurred:', e.error);
});

// ===== ACCESSIBILITY IMPROVEMENTS =====
// Keyboard navigation
document.addEventListener('keydown', function(e) {
    if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
    }
});

document.addEventListener('mousedown', function() {
    document.body.classList.remove('keyboard-navigation');
});

// Reduced motion preference
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Disable animations for users who prefer reduced motion
    document.documentElement.style.setProperty('--transition', 'none');
    document.documentElement.style.setProperty('--transition-fast', 'none');
}

// ===== AI CHAT WIDGET =====
function initializeAIChat() {
    const root = document.getElementById('ai-chat');
    if (!root) return;
    const toggle = document.getElementById('ai-chat-toggle');
    const closeBtn = document.getElementById('ai-chat-close');
    const messagesEl = document.getElementById('ai-chat-messages');
    const form = document.getElementById('ai-chat-form');
    const input = document.getElementById('ai-chat-text');

    const state = { messages: [{ role: 'assistant', content: 'Hi! I’m Amit’s AI assistant. How can I help you?' }] };

    function appendMessage(role, content) {
        const div = document.createElement('div');
        div.className = `ai-msg ${role === 'user' ? 'ai-msg-user' : 'ai-msg-bot'}`;
        div.textContent = content;
        messagesEl.appendChild(div);
        messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    toggle.addEventListener('click', () => { root.classList.toggle('open'); input?.focus(); });
    closeBtn.addEventListener('click', () => { root.classList.remove('open'); });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        input.value = '';
        appendMessage('user', text);

        // Build last few turns for context
        const recent = Array.from(messagesEl.querySelectorAll('.ai-msg')).slice(-6);
        const msgs = recent.map(el => ({
            role: el.classList.contains('ai-msg-user') ? 'user' : 'assistant',
            content: el.textContent
        }));
        msgs.push({ role: 'user', content: text });

        // Optional: include reCAPTCHA
        let recaptchaToken = null;
        if (window.grecaptcha && typeof window.grecaptcha.execute === 'function') {
            try { recaptchaToken = await window.grecaptcha.execute('6LcRXuUrAAAAAOdCfZMATloEm2ZCvxXYZ_WxnCEb', { action: 'ai_chat' }); } catch {}
        }

        const thinking = document.createElement('div');
        thinking.className = 'ai-msg ai-msg-bot';
        thinking.textContent = 'Thinking…';
        messagesEl.appendChild(thinking);
        messagesEl.scrollTop = messagesEl.scrollHeight;

        try {
            const res = await fetch('http://amitshofficial.42web.io/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: msgs, recaptchaToken })
            });
            const json = await res.json();
            thinking.remove();
            appendMessage('assistant', json.content || 'Sorry, I could not generate a reply.');
        } catch (err) {
            thinking.remove();
            appendMessage('assistant', 'Network error. Please try again later.');
        }
    });
}