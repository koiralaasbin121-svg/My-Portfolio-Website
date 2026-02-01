document.addEventListener('DOMContentLoaded', () => {
    // --- Scroll Animations (Intersection Observer) ---
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, observerOptions);

    const elementsToAnimate = document.querySelectorAll('.fade-in');
    elementsToAnimate.forEach(el => observer.observe(el));

    // --- Dynamic Year in Footer ---
    const yearSpan = document.getElementById('year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    // --- Contact Form Handling ---
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = contactForm?.querySelector('.btn-text');
    const btnLoader = contactForm?.querySelector('.btn-loader');
    const successContainer = document.getElementById('form-success');
    const errorContainer = document.getElementById('form-error');
    const errorText = document.getElementById('error-text');
    const retryBtn = document.getElementById('retry-btn');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // 1. Loading State
            submitBtn.disabled = true;
            btnText.style.opacity = '0.5';
            btnLoader.style.display = 'inline-block';

            const formData = new FormData(contactForm);
            const action = contactForm.action;
            const isPlaceholder = action.includes('YOUR_FORMSPREE_ID');

            // 2. Mock Submission for Demo Mode
            if (isPlaceholder) {
                setTimeout(() => {
                    showResult(successContainer);
                    console.log("Formspree Demo Mode: Placeholder ID detected.");
                }, 1500);
                return;
            }

            // 3. Real AJAX Submission
            try {
                const response = await fetch(action, {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });

                if (response.ok) {
                    showResult(successContainer);
                    contactForm.reset();
                } else {
                    const data = await response.json();
                    const msg = data.errors ? data.errors.map(err => err.message).join(', ') : "Something went wrong.";
                    showError(msg);
                }
            } catch (err) {
                showError("Could not connect to the server. Please check your internet.");
            }
        });

        function showResult(container) {
            contactForm.style.display = 'none';
            container.style.display = 'block';
        }

        function showError(msg) {
            submitBtn.disabled = false;
            btnText.style.opacity = '1';
            btnLoader.style.display = 'none';

            if (errorContainer && errorText) {
                contactForm.style.display = 'none';
                errorText.textContent = msg;
                errorContainer.style.display = 'block';
            }
        }

        retryBtn?.addEventListener('click', () => {
            errorContainer.style.display = 'none';
            contactForm.style.display = 'block';
        });
    }

    // --- Smooth Scrolling for Anchor Links (Polyfill-ish) ---
    // Note: CSS html { scroll-behavior: smooth; } handles most cases, 
    // but this ensures correct focus management for accessibility.
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
                // Update focus for screen readers
                targetElement.setAttribute('tabindex', '-1');
                targetElement.focus();
            }
        });
    });
});
