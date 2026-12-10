document.addEventListener('DOMContentLoaded', () => {
    const html = document.documentElement;
    const body = document.body;
    const header = document.getElementById('header');
    const menuBtn = document.getElementById('menuBtn');
    const navLinks = document.getElementById('navLinks');
    const navBackdrop = document.getElementById('navBackdrop');
    const navAnchors = document.querySelectorAll('.nav-links a');
    const themeToggle = document.getElementById('themeToggle');
    const scrollProgress = document.getElementById('scrollProgress');
    const backToTop = document.getElementById('backToTop');
    const progressRingCircle = document.querySelector('.progress-ring-circle');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Update footer year dynamically
    const yearEl = document.getElementById('currentYear');
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    // =========================================================================
    // Toast Helper
    // =========================================================================
    let toastTimer = null;
    function showToast(message) {
        if (!toast || !toastMessage) return;
        toastMessage.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2600);
    }

    // =========================================================================
    // Dark / Light Theme Toggle
    // =========================================================================
    function getTheme() {
        return html.getAttribute('data-theme') || 'dark';
    }

    function applyTheme(theme) {
        html.setAttribute('data-theme', theme);
        try {
            localStorage.setItem('rb-theme', theme);
        } catch (e) {
            // Ignore storage restrictions
        }
        if (themeToggle) {
            themeToggle.setAttribute(
                'aria-label',
                theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            );
        }
    }

    applyTheme(getTheme());

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const nextTheme = getTheme() === 'dark' ? 'light' : 'dark';
            applyTheme(nextTheme);
            showToast(`Switched to ${nextTheme} mode`);
        });
    }

    // =========================================================================
    // Mobile Menu Drawer
    // =========================================================================
    function setMenuOpen(isOpen) {
        if (!navLinks || !menuBtn) return;
        navLinks.classList.toggle('active', isOpen);
        if (navBackdrop) {
            navBackdrop.classList.toggle('active', isOpen);
        }
        menuBtn.classList.toggle('open', isOpen);
        menuBtn.setAttribute('aria-expanded', String(isOpen));
        body.classList.toggle('no-scroll', isOpen);
    }

    if (menuBtn) {
        menuBtn.addEventListener('click', () => {
            const isOpen = !navLinks.classList.contains('active');
            setMenuOpen(isOpen);
        });
    }

    if (navBackdrop) {
        navBackdrop.addEventListener('click', () => setMenuOpen(false));
    }

    navAnchors.forEach((link) => {
        link.addEventListener('click', () => {
            if (navLinks && navLinks.classList.contains('active')) {
                setMenuOpen(false);
            }
        });
    });

    document.addEventListener('click', (e) => {
        if (
            navLinks &&
            navLinks.classList.contains('active') &&
            !navLinks.contains(e.target) &&
            menuBtn &&
            !menuBtn.contains(e.target)
        ) {
            setMenuOpen(false);
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 1024 && navLinks && navLinks.classList.contains('active')) {
            setMenuOpen(false);
        }
    });

    // =========================================================================
    // Typed.js Hero Role Cycler
    // =========================================================================
    if (window.Typed && document.querySelector('.typed-text')) {
        new Typed('.typed-text', {
            strings: [
                'Software Engineer',
                'Part-Time Freelancer',
                'Next.js & Golang Developer',
                'IoT Smart Monitoring Builder',
                'React.js & REST API Engineer'
            ],
            typeSpeed: 48,
            backSpeed: 28,
            backDelay: 1600,
            startDelay: 350,
            loop: true,
            smartBackspace: true
        });
    }

    // =========================================================================
    // Scroll Progress, Sticky Header, Active Section & Back-to-Top
    // =========================================================================
    const sections = document.querySelectorAll('main section[id]');
    const ringCircumference = 125.66;

    function handleScroll() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

        if (scrollProgress) {
            scrollProgress.style.width = `${(progress * 100).toFixed(2)}%`;
        }

        if (header) {
            header.classList.toggle('scrolled', scrollTop > 20);
        }

        if (backToTop) {
            backToTop.classList.toggle('visible', scrollTop > 360);
        }

        if (progressRingCircle) {
            const offset = ringCircumference * (1 - progress);
            progressRingCircle.style.strokeDashoffset = offset.toFixed(2);
        }

        // Active navigation link
        let currentId = 'home';
        const triggerPoint = scrollTop + 160;
        sections.forEach((sec) => {
            if (triggerPoint >= sec.offsetTop) {
                currentId = sec.getAttribute('id');
            }
        });

        navAnchors.forEach((link) => {
            const href = link.getAttribute('href');
            link.classList.toggle('active', href === `#${currentId}`);
        });
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    // Smooth scroll with header offset for anchor links
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (!targetId || targetId === '#') return;
            const target = document.querySelector(targetId);
            if (!target) return;
            e.preventDefault();
            const headerOffset = header ? header.offsetHeight + 8 : 76;
            const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerOffset;
            window.scrollTo({
                top: Math.max(0, targetPosition),
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });
        });
    });

    // =========================================================================
    // Scroll Reveal, Skill Bars & Stat Counters (IntersectionObserver)
    // =========================================================================
    const revealEls = document.querySelectorAll('[data-reveal]');
    const skillBars = document.querySelectorAll('.skill-bar[data-level]');
    const statCounters = document.querySelectorAll('.stat-value[data-count]');

    function animateCounter(el) {
        if (el.dataset.animated === 'true') return;
        el.dataset.animated = 'true';
        const target = parseFloat(el.dataset.count);
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const suffix = el.dataset.suffix || '';
        if (prefersReducedMotion || isNaN(target)) {
            el.textContent = target.toFixed(decimals) + suffix;
            return;
        }
        const duration = 1100;
        const start = performance.now();
        function frame(now) {
            const elapsed = now - start;
            const t = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            const val = target * eased;
            el.textContent = val.toFixed(decimals) + suffix;
            if (t < 1) {
                requestAnimationFrame(frame);
            } else {
                el.textContent = target.toFixed(decimals) + suffix;
            }
        }
        requestAnimationFrame(frame);
    }

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const delay = parseInt(entry.target.dataset.delay || '0', 10);
                    setTimeout(() => {
                        entry.target.classList.add('revealed');
                    }, delay);
                    obs.unobserve(entry.target);
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );
        revealEls.forEach((el) => revealObserver.observe(el));

        const skillObserver = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const level = entry.target.dataset.level || '0';
                    entry.target.style.width = `${level}%`;
                    obs.unobserve(entry.target);
                });
            },
            { threshold: 0.25 }
        );
        skillBars.forEach((bar) => skillObserver.observe(bar));

        const counterObserver = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    animateCounter(entry.target);
                    obs.unobserve(entry.target);
                });
            },
            { threshold: 0.4 }
        );
        statCounters.forEach((c) => counterObserver.observe(c));
    } else {
        revealEls.forEach((el) => el.classList.add('revealed'));
        skillBars.forEach((bar) => {
            bar.style.width = `${bar.dataset.level || 0}%`;
        });
    }

    // =========================================================================
    // Spotlight Cursor Tracking on Cards
    // =========================================================================
    if (!prefersReducedMotion) {
        document.querySelectorAll('.spotlight-card').forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);
            });
        });
    }

    // =========================================================================
    // Skills Category Filter Tabs
    // =========================================================================
    const filterButtons = document.querySelectorAll('.filter-btn');
    const skillCards = document.querySelectorAll('.skill-card');

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            filterButtons.forEach((b) => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            skillCards.forEach((card) => {
                const match = filter === 'all' || card.dataset.category === filter;
                card.classList.toggle('is-hidden', !match);
                if (match) {
                    card.classList.add('revealed');
                    const bar = card.querySelector('.skill-bar[data-level]');
                    if (bar) {
                        bar.style.width = `${bar.dataset.level}%`;
                    }
                }
            });
        });
    });

    // =========================================================================
    // Copy to Clipboard Buttons
    // =========================================================================
    document.querySelectorAll('.copy-btn[data-copy]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const value = btn.dataset.copy;
            try {
                await navigator.clipboard.writeText(value);
                showToast(`Copied "${value}"`);
            } catch (err) {
                const temp = document.createElement('textarea');
                temp.value = value;
                temp.setAttribute('readonly', '');
                temp.style.position = 'absolute';
                temp.style.left = '-9999px';
                document.body.appendChild(temp);
                temp.select();
                document.execCommand('copy');
                document.body.removeChild(temp);
                showToast(`Copied "${value}"`);
            }
        });
    });

    // =========================================================================
    // Project Details Modal
    // =========================================================================
    const projectDetails = {
        'smart-monitoring': {
            eyebrow: 'Current Project • Abhijeet Technoplast',
            title: 'Smart Monitoring System (IoT)',
            summary:
                'An IoT-based Smart Monitoring System engineered at Abhijeet Technoplast, Pune, combining a responsive Next.js dashboard with high-performance Golang backend services for real-time telemetry and hosted operations.',
            highlights: [
                'Built real-time monitoring dashboards in Next.js and React.js for live device and sensor visibility.',
                'Developed concurrent backend APIs and telemetry pipelines in Golang (Go) with WebSocket and REST support.',
                'Configured and managed production hosting environments using PM2 process orchestration and PuTTY SSH workflows.',
                'Designed for reliable uptime, low-latency status updates, and clean operational oversight.'
            ],
            tech: ['Next.js', 'Golang', 'IoT Systems', 'React.js', 'WebSockets', 'REST APIs', 'PM2', 'PuTTY', 'Hosting'],
            links: [
                {
                    label: 'Open Live App',
                    href: 'https://app.abhijeetplastics.co.in/',
                    icon: 'fas fa-external-link-alt',
                    variant: 'primary-btn'
                },
                {
                    label: 'Enquire About This Work',
                    href: 'mailto:rohanbadhe97@gmail.com?subject=Enquiry%20regarding%20Smart%20Monitoring%20System',
                    icon: 'fas fa-envelope',
                    variant: 'secondary-btn'
                }
            ]
        },
        xoomgrid: {
            eyebrow: 'Freelance Project • xoomgrid.com',
            title: 'XoomGrid — Official Website & AI Assistant',
            summary:
                'A freelance full-stack website and AI assistant platform built for XoomGrid (xoomgrid.com), a Pune-based technology studio specializing in Industrial IoT, Custom Software, Full-Stack Web & Mobile Apps, and UI/UX Design.',
            highlights: [
                'Built 4 multi-section pages (Home, About, Services, Contact) with an animated 4-stage IoT pipeline (Sensors → Edge Gateway → Cloud → Dashboards) and category-filterable Service Explorer across 12 services.',
                'Engineered an interactive waving-robot AI ChatWidget powered by @google/genai streaming live replies via POST /api/chat with automatic model fallback, safe Markdown rendering, and sessionStorage persistence.',
                'Implemented strict shared client/server validation (lib/contactValidation.js) with 10–15 digit phone checks, website honeypot bot protection, and production IP rate limiting.',
                'Integrated Resend HTML + plain-text enquiry notifications (/api/contact) with ?service= URL preset support and mobile-first dvh-aware UI.'
            ],
            tech: ['Next.js 16', 'React 19', 'Tailwind CSS v4', 'Google Gemini AI', 'Resend', 'Turbopack', 'ESLint', 'Freelance'],
            links: [
                {
                    label: 'Live Site',
                    href: 'https://xoomgrid.com/',
                    icon: 'fas fa-external-link-alt',
                    variant: 'primary-btn'
                },
                {
                    label: 'Code',
                    href: 'https://github.com/Rohan-Badhe/xoomgrid-',
                    icon: 'fab fa-github',
                    variant: 'secondary-btn'
                }
            ]
        },
        infomiles: {
            eyebrow: 'Freelance Web Platform • infomiles.in',
            title: 'Infomiles',
            summary:
                'A freelance production web platform deployed live at infomiles.in, built with a responsive layout, clean information architecture, and source code maintained on GitHub.',
            highlights: [
                'Delivered end-to-end as a freelance project with live production deployment accessible at infomiles.in.',
                'Fully responsive interface designed to adapt smoothly across desktop, tablet, and mobile devices.',
                'Structured navigation and clean UI presentation for fast, accessible browsing.',
                'Source code versioned and hosted publicly on GitHub.'
            ],
            tech: ['Web Platform', 'Responsive UI', 'Production Hosting', 'Freelance', 'GitHub'],
            links: [
                {
                    label: 'Live Demo',
                    href: 'https://infomiles.in',
                    icon: 'fas fa-external-link-alt',
                    variant: 'primary-btn'
                },
                {
                    label: 'Code',
                    href: 'https://github.com/Rohan-Badhe/Infomiles-',
                    icon: 'fab fa-github',
                    variant: 'secondary-btn'
                }
            ]
        },
        shop: {
            eyebrow: 'Part-Time Freelance • Live Storefront',
            title: 'New Collection Shop',
            summary:
                'A freelance online shopping web application built and deployed to Vercel, focused on clean product presentation, smooth navigation, and mobile-first responsiveness.',
            highlights: [
                'Designed a modern storefront layout tailored for browsing collections across desktop and mobile viewports.',
                'Delivered end-to-end as a part-time freelance build with fast cloud hosting on Vercel.',
                'Structured clean UI components for effortless navigation and product discovery.'
            ],
            tech: ['Next.js / React', 'Responsive UI', 'CSS3', 'Vercel'],
            links: [
                {
                    label: 'Visit Live Site',
                    href: 'https://new-collection-shopp.vercel.app/',
                    icon: 'fas fa-external-link-alt',
                    variant: 'primary-btn'
                }
            ]
        },
        iq: {
            eyebrow: 'Frontend & Interactive App',
            title: 'IQ Test Online',
            summary:
                'An interactive online cognitive assessment application designed to deliver dynamic IQ questions, instant score computation, and smooth navigation across all screen sizes.',
            highlights: [
                'Dynamic question rendering with real-time score calculation and immediate result breakdown.',
                'Responsive React & JavaScript UI crafted for desktop and mobile browsers.',
                'Clean, distraction-free test flow with user-friendly controls and instant feedback.',
                'Deployed continuously on Vercel with source hosted on GitHub.'
            ],
            tech: ['React', 'JavaScript (ES6+)', 'HTML5', 'CSS3', 'Vercel'],
            links: [
                {
                    label: 'Live Demo',
                    href: 'https://iq-test-online-mini-project-jmxb.vercel.app/',
                    icon: 'fas fa-external-link-alt',
                    variant: 'primary-btn'
                },
                {
                    label: 'View Source on GitHub',
                    href: 'https://github.com/Rohan-Badhe/IQ-Test-Online-Mini-Project-',
                    icon: 'fab fa-github',
                    variant: 'secondary-btn'
                }
            ]
        },
        hostel: {
            eyebrow: 'Full-Stack Web Platform',
            title: 'Hostel Management System',
            summary:
                'A comprehensive web-based hostel administration platform built to streamline student onboarding, room allocation, fee tracking, and leave request workflows.',
            highlights: [
                'Implemented server-side business logic in PHP exposed through clean RESTful APIs.',
                'Integrated MySQL relational database schema for student records, rooms, and fee statuses.',
                'Built student-facing modules to view room details, submit leave applications, and track fees online.',
                'Validated API endpoints with Postman and incorporated Core Java, Angular, and AWS workflows.'
            ],
            tech: ['PHP', 'Core Java', 'MySQL / MySQLi', 'Angular', 'REST APIs', 'Postman', 'AWS'],
            links: [
                {
                    label: 'Visit GitHub Profile',
                    href: 'https://github.com/Rohan-Badhe',
                    icon: 'fab fa-github',
                    variant: 'primary-btn'
                }
            ]
        }
    };

    const projectModal = document.getElementById('projectModal');
    const modalClose = document.getElementById('modalClose');
    const modalEyebrow = document.getElementById('modalEyebrow');
    const modalTitle = document.getElementById('modalTitle');
    const modalSummary = document.getElementById('modalSummary');
    const modalHighlights = document.getElementById('modalHighlights');
    const modalTech = document.getElementById('modalTech');
    const modalLinks = document.getElementById('modalLinks');
    let lastFocusedElement = null;

    function openProjectModal(key) {
        const data = projectDetails[key];
        if (!data || !projectModal) return;

        lastFocusedElement = document.activeElement;
        modalEyebrow.textContent = data.eyebrow;
        modalTitle.textContent = data.title;
        modalSummary.textContent = data.summary;

        modalHighlights.innerHTML = '';
        data.highlights.forEach((item) => {
            const li = document.createElement('li');
            li.textContent = item;
            modalHighlights.appendChild(li);
        });

        modalTech.innerHTML = '';
        data.tech.forEach((t) => {
            const span = document.createElement('span');
            span.textContent = t;
            modalTech.appendChild(span);
        });

        modalLinks.innerHTML = '';
        data.links.forEach((lnk) => {
            const a = document.createElement('a');
            a.href = lnk.href;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.className = `btn ${lnk.variant} small-btn`;
            a.innerHTML = `<i class="${lnk.icon}" aria-hidden="true"></i><span>${lnk.label}</span>`;
            modalLinks.appendChild(a);
        });

        projectModal.classList.add('open');
        projectModal.setAttribute('aria-hidden', 'false');
        body.classList.add('no-scroll');
        if (modalClose) {
            modalClose.focus();
        }
    }

    function closeProjectModal() {
        if (!projectModal) return;
        projectModal.classList.remove('open');
        projectModal.setAttribute('aria-hidden', 'true');
        if (!navLinks || !navLinks.classList.contains('active')) {
            body.classList.remove('no-scroll');
        }
        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
            lastFocusedElement.focus();
            lastFocusedElement = null;
        }
    }

    document.querySelectorAll('.project-detail-btn[data-project]').forEach((btn) => {
        btn.addEventListener('click', () => openProjectModal(btn.dataset.project));
    });

    if (modalClose) {
        modalClose.addEventListener('click', closeProjectModal);
    }

    if (projectModal) {
        projectModal.addEventListener('click', (e) => {
            if (e.target === projectModal) {
                closeProjectModal();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (projectModal && projectModal.classList.contains('open')) {
                closeProjectModal();
            }
            if (navLinks && navLinks.classList.contains('active')) {
                setMenuOpen(false);
            }
        }
    });

    // =========================================================================
    // Contact Form Handling (Enquiry Chips, Validation & Char Count)
    // =========================================================================
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');
    const enquiryChips = document.querySelectorAll('.enquiry-chip');
    const enquiryTypeInput = document.getElementById('enquiryType');
    const messageEl = document.getElementById('message');
    const charCountEl = document.getElementById('charCount');

    enquiryChips.forEach((chip) => {
        chip.addEventListener('click', () => {
            enquiryChips.forEach((c) => c.classList.remove('active'));
            chip.classList.add('active');
            if (enquiryTypeInput) {
                enquiryTypeInput.value = chip.dataset.topic || 'General Enquiry';
            }
        });
    });

    if (messageEl && charCountEl) {
        messageEl.addEventListener('input', () => {
            charCountEl.textContent = `${messageEl.value.length} / 1000`;
        });
    }

    function setFieldError(fieldId, errorId, msg) {
        const field = document.getElementById(fieldId);
        const err = document.getElementById(errorId);
        if (field) field.classList.toggle('invalid', Boolean(msg));
        if (err) err.textContent = msg || '';
    }

    ['name', 'email', 'subject', 'message'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('input', () => setFieldError(id, `${id}Error`, ''));
        }
    });

    if (contactForm) {
        const submitBtn = contactForm.querySelector('.submit-btn');
        const submitBtnSpan = submitBtn ? submitBtn.querySelector('span') : null;
        const submitBtnIcon = submitBtn ? submitBtn.querySelector('i') : null;
        const websiteInput = document.getElementById('website');

        function setSubmitting(loading) {
            if (!submitBtn) return;
            submitBtn.disabled = loading;
            submitBtn.classList.toggle('is-loading', loading);
            if (submitBtnSpan) submitBtnSpan.textContent = loading ? 'Sending...' : 'Send Message';
            if (submitBtnIcon) {
                submitBtnIcon.className = loading ? 'fas fa-spinner fa-spin' : 'fas fa-paper-plane';
            }
        }

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const subject = document.getElementById('subject').value.trim();
            const message = messageEl ? messageEl.value.trim() : '';
            const topic = enquiryTypeInput ? enquiryTypeInput.value : 'General Enquiry';
            const website = websiteInput ? websiteInput.value.trim() : '';

            let hasError = false;
            if (!name || name.length < 2) {
                setFieldError('name', 'nameError', 'Please enter your name.');
                hasError = true;
            }
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!email || !emailPattern.test(email)) {
                setFieldError('email', 'emailError', 'Please enter a valid email address.');
                hasError = true;
            }
            if (!subject || subject.length < 2) {
                setFieldError('subject', 'subjectError', 'Please add a subject.');
                hasError = true;
            }
            if (!message || message.length < 5) {
                setFieldError('message', 'messageError', 'Please write a short message (at least 5 characters).');
                hasError = true;
            }

            if (hasError) {
                if (formStatus) {
                    formStatus.textContent = 'Please fix the highlighted fields above.';
                    formStatus.classList.add('error');
                }
                return;
            }

            if (window.location.protocol === 'file:') {
                if (formStatus) {
                    formStatus.classList.add('error');
                    formStatus.textContent = 'Deploy on Vercel (or run "vercel dev") with RESEND_API_KEY configured to send emails via Resend.';
                }
                return;
            }

            setSubmitting(true);
            if (formStatus) {
                formStatus.classList.remove('error');
                formStatus.textContent = 'Sending your message via Resend...';
            }

            try {
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        enquiryType: topic,
                        name,
                        email,
                        subject,
                        message,
                        website
                    })
                });

                const data = await response.json().catch(() => ({}));

                if (!response.ok) {
                    if (data && data.fieldErrors) {
                        Object.entries(data.fieldErrors).forEach(([field, errMsg]) => {
                            setFieldError(field, `${field}Error`, errMsg);
                        });
                    }

                    const fallbackMsg =
                        response.status === 404 || response.status === 405
                            ? 'Contact API is unavailable here. Deploy on Vercel (or run "vercel dev") with RESEND_API_KEY configured.'
                            : data.error || 'Could not send message. Please try again.';

                    if (formStatus) {
                        formStatus.classList.add('error');
                        formStatus.textContent = fallbackMsg;
                    }
                    showToast('Unable to send message right now.');
                    return;
                }

                if (formStatus) {
                    formStatus.classList.remove('error');
                    formStatus.textContent =
                        data.message || `Thanks, ${name}! Your "${topic}" message was sent successfully.`;
                }
                showToast('Message sent via Resend!');
                contactForm.reset();
                if (charCountEl) charCountEl.textContent = '0 / 1000';
            } catch (err) {
                if (formStatus) {
                    formStatus.classList.add('error');
                    formStatus.textContent = 'Network error. Please check your connection or Vercel deployment and try again.';
                }
                showToast('Network error while sending message.');
            } finally {
                setSubmitting(false);
            }
        });
    }

    // =========================================================================
    // Hero Interactive Particle Constellation Canvas
    // =========================================================================
    const canvas = document.getElementById('heroCanvas');
    if (canvas && !prefersReducedMotion) {
        const ctx = canvas.getContext('2d');
        let width = 0;
        let height = 0;
        let particles = [];
        const mouse = { x: null, y: null, radius: 130 };

        function resizeCanvas() {
            const hero = canvas.parentElement;
            if (!hero) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = hero.clientWidth;
            height = hero.clientHeight;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            initParticles();
        }

        function initParticles() {
            const count = Math.min(Math.floor((width * height) / 18000), 60);
            particles = [];
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * 0.45,
                    vy: (Math.random() - 0.5) * 0.45,
                    r: Math.random() * 1.8 + 1.1
                });
            }
        }

        function drawParticles() {
            ctx.clearRect(0, 0, width, height);
            const isDark = getTheme() === 'dark';
            const dotColor = isDark ? 'rgba(56, 189, 248, 0.55)' : 'rgba(37, 99, 235, 0.45)';
            const lineBase = isDark ? '56, 189, 248' : '37, 99, 235';

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > height) p.vy *= -1;

                if (mouse.x !== null && mouse.y !== null) {
                    const dx = mouse.x - p.x;
                    const dy = mouse.y - p.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < mouse.radius && dist > 0) {
                        const force = (mouse.radius - dist) / mouse.radius;
                        p.x -= (dx / dist) * force * 1.2;
                        p.y -= (dy / dist) * force * 1.2;
                    }
                }

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = dotColor;
                ctx.fill();

                for (let j = i + 1; j < particles.length; j++) {
                    const q = particles[j];
                    const dist = Math.hypot(p.x - q.x, p.y - q.y);
                    if (dist < 130) {
                        const alpha = (1 - dist / 130) * (isDark ? 0.18 : 0.14);
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.strokeStyle = `rgba(${lineBase}, ${alpha.toFixed(3)})`;
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }
            }

            requestAnimationFrame(drawParticles);
        }

        const heroSection = canvas.parentElement;
        if (heroSection) {
            heroSection.addEventListener('mousemove', (e) => {
                const rect = heroSection.getBoundingClientRect();
                mouse.x = e.clientX - rect.left;
                mouse.y = e.clientY - rect.top;
            });
            heroSection.addEventListener('mouseleave', () => {
                mouse.x = null;
                mouse.y = null;
            });
        }

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
        requestAnimationFrame(drawParticles);
    }

    // =========================================================================
    // Gemini AI Portfolio Chatbot Widget
    // =========================================================================
    const chatbotWidget = document.getElementById('chatbotWidget');
    const chatbotPanel = document.getElementById('chatbotPanel');
    const chatbotLauncher = document.getElementById('chatbotLauncher');
    const chatbotClose = document.getElementById('chatbotClose');
    const chatbotClear = document.getElementById('chatbotClear');
    const chatbotMessages = document.getElementById('chatbotMessages');
    const chatbotSuggestions = document.getElementById('chatbotSuggestions');
    const chatbotForm = document.getElementById('chatbotForm');
    const chatbotInput = document.getElementById('chatbotInput');
    const chatbotSend = document.getElementById('chatbotSend');
    const chatbotStatusText = document.getElementById('chatbotStatusText');

    if (chatbotWidget && chatbotPanel && chatbotLauncher && chatbotMessages && chatbotForm && chatbotInput) {
        const CHAT_STORAGE_KEY = 'rb-chat-history';
        const WELCOME_TEXT =
            "Hi! I'm Rohan Badhe's AI portfolio assistant. Ask me about his IoT & Golang work at Abhijeet Technoplast, freelance projects (XoomGrid, Infomiles), skills, or how to get in touch!";

        let chatHistory = [];
        let isChatBusy = false;
        let healthChecked = false;

        function loadChatHistory() {
            try {
                const raw = sessionStorage.getItem(CHAT_STORAGE_KEY);
                const parsed = raw ? JSON.parse(raw) : [];
                return Array.isArray(parsed) ? parsed : [];
            } catch {
                return [];
            }
        }

        function saveChatHistory() {
            try {
                sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatHistory.slice(-20)));
            } catch {
                // Ignore storage errors
            }
        }

        function appendInlineFormatted(container, text) {
            const tokenPattern = /(\*\*[^*]+\*\*|`[^`]+`|https?:\/\/[^\s)]+|mailto:[^\s)]+)/g;
            let lastIndex = 0;
            let match;

            while ((match = tokenPattern.exec(text)) !== null) {
                if (match.index > lastIndex) {
                    container.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
                }

                const token = match[0];
                if (token.startsWith('**') && token.endsWith('**')) {
                    const strong = document.createElement('strong');
                    strong.textContent = token.slice(2, -2);
                    container.appendChild(strong);
                } else if (token.startsWith('`') && token.endsWith('`')) {
                    const code = document.createElement('code');
                    code.textContent = token.slice(1, -1);
                    container.appendChild(code);
                } else {
                    const a = document.createElement('a');
                    a.href = token;
                    a.target = '_blank';
                    a.rel = 'noopener noreferrer';
                    a.textContent = token;
                    container.appendChild(a);
                }

                lastIndex = tokenPattern.lastIndex;
            }

            if (lastIndex < text.length) {
                container.appendChild(document.createTextNode(text.slice(lastIndex)));
            }
        }

        function renderSafeMessageContent(el, text) {
            const lines = String(text || '').split(/\r?\n/);
            let currentList = null;

            lines.forEach((rawLine) => {
                const line = rawLine.trim();
                if (!line) {
                    currentList = null;
                    return;
                }

                if (/^[-*•]\s+/.test(line)) {
                    if (!currentList) {
                        currentList = document.createElement('ul');
                        el.appendChild(currentList);
                    }
                    const li = document.createElement('li');
                    appendInlineFormatted(li, line.replace(/^[-*•]\s+/, ''));
                    currentList.appendChild(li);
                } else {
                    currentList = null;
                    const p = document.createElement('p');
                    appendInlineFormatted(p, line);
                    el.appendChild(p);
                }
            });
        }

        function appendChatBubble(role, text, isError = false) {
            const div = document.createElement('div');
            div.className = `chat-msg ${role === 'user' ? 'chat-msg--user' : 'chat-msg--bot'}${isError ? ' chat-msg--error' : ''}`;
            renderSafeMessageContent(div, text);
            chatbotMessages.appendChild(div);
            chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
            return div;
        }

        function showTypingIndicator() {
            const div = document.createElement('div');
            div.className = 'chat-msg chat-msg--bot';
            div.innerHTML = '<div class="chat-typing" aria-label="AI is typing"><span></span><span></span><span></span></div>';
            chatbotMessages.appendChild(div);
            chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
            return div;
        }

        function renderAllMessages() {
            chatbotMessages.innerHTML = '';
            appendChatBubble('model', WELCOME_TEXT);
            chatHistory.forEach((msg) => {
                appendChatBubble(msg.role, msg.text);
            });
            if (chatbotSuggestions) {
                chatbotSuggestions.style.display = chatHistory.length > 0 ? 'none' : 'flex';
            }
        }

        async function checkChatHealth() {
            if (healthChecked || window.location.protocol === 'file:') return;
            healthChecked = true;
            try {
                const res = await fetch('/api/health');
                if (!res.ok) return;
                const data = await res.json();
                if (chatbotStatusText) {
                    chatbotStatusText.textContent = data.geminiConfigured
                        ? 'Powered by Google Gemini • Online'
                        : 'Add GEMINI_API_KEY in Vercel Env';
                }
            } catch {
                if (chatbotStatusText) {
                    chatbotStatusText.textContent = 'Powered by Google Gemini';
                }
            }
        }

        function setChatbotOpen(open) {
            chatbotWidget.classList.toggle('open', open);
            chatbotPanel.setAttribute('aria-hidden', String(!open));
            chatbotLauncher.setAttribute('aria-expanded', String(open));
            if (open) {
                checkChatHealth();
                setTimeout(() => chatbotInput.focus(), 120);
                chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
            }
        }

        async function sendChatMessage(rawPrompt) {
            const text = String(rawPrompt || '').trim();
            if (!text || isChatBusy) return;

            if (chatbotSuggestions) {
                chatbotSuggestions.style.display = 'none';
            }

            appendChatBubble('user', text);
            chatbotInput.value = '';

            if (window.location.protocol === 'file:') {
                appendChatBubble(
                    'model',
                    'Deploy on Vercel (or run `vercel dev`) with `GEMINI_API_KEY` set in Environment Variables to chat live.',
                    true
                );
                return;
            }

            isChatBusy = true;
            if (chatbotSend) chatbotSend.disabled = true;
            const typingEl = showTypingIndicator();

            try {
                const response = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        message: text,
                        history: chatHistory.slice(-12)
                    })
                });

                const data = await response.json().catch(() => ({}));
                typingEl.remove();

                if (!response.ok || !data.reply) {
                    const errText =
                        response.status === 404 || response.status === 405
                            ? 'Chat API is unavailable here. Deploy on Vercel (or run `vercel dev`) with `GEMINI_API_KEY` configured.'
                            : data.error || 'Sorry, I could not generate a response right now.';
                    appendChatBubble('model', errText, true);
                    return;
                }

                chatHistory.push({ role: 'user', text });
                chatHistory.push({ role: 'model', text: data.reply });
                saveChatHistory();
                appendChatBubble('model', data.reply);
            } catch {
                typingEl.remove();
                appendChatBubble(
                    'model',
                    'Network error. Please check your connection or Vercel deployment and try again.',
                    true
                );
            } finally {
                isChatBusy = false;
                if (chatbotSend) chatbotSend.disabled = false;
                chatbotInput.focus();
            }
        }

        chatHistory = loadChatHistory();
        renderAllMessages();

        chatbotLauncher.addEventListener('click', () => {
            setChatbotOpen(!chatbotWidget.classList.contains('open'));
        });

        if (chatbotClose) {
            chatbotClose.addEventListener('click', () => setChatbotOpen(false));
        }

        if (chatbotClear) {
            chatbotClear.addEventListener('click', () => {
                chatHistory = [];
                saveChatHistory();
                renderAllMessages();
                showToast('Chat history cleared.');
            });
        }

        if (chatbotSuggestions) {
            chatbotSuggestions.querySelectorAll('.chatbot-chip[data-prompt]').forEach((chip) => {
                chip.addEventListener('click', () => {
                    sendChatMessage(chip.dataset.prompt);
                });
            });
        }

        chatbotForm.addEventListener('submit', (e) => {
            e.preventDefault();
            sendChatMessage(chatbotInput.value);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && chatbotWidget.classList.contains('open')) {
                setChatbotOpen(false);
            }
        });
    }
});
