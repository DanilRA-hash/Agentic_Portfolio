/* ============================================================
   ENGINEERING HARNESS — script.js
   Danil's Portfolio Interactive Logic
   ============================================================ */

'use strict';

/* ──────────────────────────────────────────────────────────────
   1. LOADING SCREEN
   ────────────────────────────────────────────────────────────── */
(function initLoadingScreen() {
  const screen = document.getElementById('loading-screen');
  if (!screen) return;

  // Lock scroll during loading
  document.body.style.overflow = 'hidden';

  // Dissolve screen after CSS animations complete (~2.6s total animation time)
  setTimeout(() => {
    screen.classList.add('fade-out');
  }, 2600);

  // Restore scroll and cleanup after transition completes
  setTimeout(() => {
    document.body.style.overflow = '';
    // Optionally remove the element to keep the DOM clean and accessible
    screen.style.display = 'none';
  }, 3300);
})();


/* ──────────────────────────────────────────────────────────────
   2. THEME TOGGLE (Dark / Light)
   ────────────────────────────────────────────────────────────── */
(function initThemeToggle() {
  const btn  = document.getElementById('btn-theme-toggle');
  const html = document.documentElement;
  const LS_KEY = 'danil-portfolio-theme';

  // Restore saved preference
  const saved = localStorage.getItem(LS_KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = saved || (prefersDark ? 'dark' : 'light');
  applyTheme(initialTheme);

  btn.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next    = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(LS_KEY, next);
  });

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    btn.textContent = theme === 'dark' ? '🌙' : '☀️';
    btn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
  }
})();


/* ──────────────────────────────────────────────────────────────
   3. NAVBAR — Scroll Blur & Active State
   ────────────────────────────────────────────────────────────── */
(function initNavbar() {
  const navbar = document.getElementById('navbar');

  function onScroll() {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run on init
})();


/* ──────────────────────────────────────────────────────────────
   4. MOBILE HAMBURGER MENU
   ────────────────────────────────────────────────────────────── */
(function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobile-nav');

  hamburger.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen.toString());
  });

  // Close on link click
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !mobileNav.contains(e.target)) {
      mobileNav.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  });
})();


/* ──────────────────────────────────────────────────────────────
   5. INTERSECTION OBSERVER — Fade-in sections & Timeline
   ────────────────────────────────────────────────────────────── */
(function initScrollAnimations() {
  // General fade-in elements
  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        fadeObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  document.querySelectorAll('.fade-in').forEach(el => fadeObserver.observe(el));

  // Timeline items (slide from left)
  const timelineObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger delay per item
        const delay = Array.from(
          entry.target.parentElement.children
        ).indexOf(entry.target) * 120;

        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);

        timelineObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -30px 0px'
  });

  document.querySelectorAll('.timeline-item').forEach(el => timelineObserver.observe(el));
})();


/* ──────────────────────────────────────────────────────────────
   6. SMOOTH SCROLLING for nav links
   ────────────────────────────────────────────────────────────── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const navHeight = 60; // navbar height
      const targetY = target.getBoundingClientRect().top + window.scrollY - navHeight;

      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  });
})();


/* ──────────────────────────────────────────────────────────────
   7. CONTACT FORM — Submission Handler
   ────────────────────────────────────────────────────────────── */
(function initContactForm() {
  const form    = document.getElementById('contact-form');
  const btn     = document.getElementById('btn-send-message');
  const toast   = document.getElementById('toast');
  const toastMsg  = document.getElementById('toast-msg');
  const toastIcon = document.getElementById('toast-icon');

  let toastTimer = null;

  function showToast(message, success = true) {
    toastMsg.textContent  = message;
    toastIcon.textContent = success ? '✓' : '✕';
    toastIcon.style.color = success ? 'var(--success)' : '#EF4444';
    toast.classList.add('show');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3800);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name    = document.getElementById('contact-name').value.trim();
    const email   = document.getElementById('contact-email').value.trim();
    const subject = document.getElementById('contact-subject').value.trim();
    const message = document.getElementById('contact-message').value.trim();

    // Basic validation
    if (!name || !email || !subject || !message) {
      showToast('Please fill in all fields.', false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast('Please enter a valid email address.', false);
      return;
    }

    // Simulate sending
    btn.disabled = true;
    btn.style.opacity = '0.7';
    btn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="animation: spinRing 1s linear infinite">
        <path d="M21 12a9 9 0 11-6.219-8.56"/>
      </svg>
      Sending…
    `;

    await new Promise(r => setTimeout(r, 1500));

    btn.disabled = false;
    btn.style.opacity = '1';
    btn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
      </svg>
      Send Message
    `;

    form.reset();
    showToast('Message sent! I\'ll respond within 24 hours. ✦', true);
  });
})();


/* ──────────────────────────────────────────────────────────────
   8. RESUME DOWNLOAD — Mock download with toast
   ────────────────────────────────────────────────────────────── */
(function initResumeDownload() {
  const resumeBtn = document.getElementById('btn-download-resume');
  const heroBtn   = document.getElementById('btn-hero-resume');
  const navBtn    = document.getElementById('nav-resume-btn');
  const toast     = document.getElementById('toast');
  const toastMsg  = document.getElementById('toast-msg');
  const toastIcon = document.getElementById('toast-icon');

  let toastTimer = null;

  function showToast(msg) {
    toastMsg.textContent  = msg;
    toastIcon.textContent = '↓';
    toastIcon.style.color = 'var(--accent)';
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
  }

  function onDownload(e) {
    // If you have an actual PDF, replace '#' in href and remove this handler
    // For demo, we just show a toast
    e.preventDefault();
    showToast('Resume download would start here — replace "#" with your PDF URL.');
  }

  if (resumeBtn) resumeBtn.addEventListener('click', onDownload);
})();


/* ──────────────────────────────────────────────────────────────
   9. PROJECT IMAGES — Generate placeholder schematics if missing
   ────────────────────────────────────────────────────────────── */
(function initProjectPlaceholders() {
  const palettes = [
    ['#0F172A', '#020617'],   // deep slate
    ['#064E3B', '#022C22'],   // deep emerald
    ['#78350F', '#451A03'],   // deep amber
    ['#4C1D95', '#2E1065'],   // deep violet
    ['#831843', '#500724'],   // deep pink
    ['#1E3A8A', '#172554'],   // deep blue
  ];

  const labels = [
    'NeuroRoute', 'SysMesh', 'ObserveKit',
    'DocuForge', 'ContextCache', 'FlowScript'
  ];

  const motifs = [
    // NeuroRoute
    `<g stroke="rgba(59,130,246,0.22)" stroke-width="1" fill="none">
      <circle cx="80" cy="112" r="6" fill="#3b82f6" fill-opacity="0.15"/>
      <circle cx="160" cy="62" r="6" fill="#3b82f6" fill-opacity="0.15"/>
      <circle cx="160" cy="112" r="6" fill="#3b82f6" fill-opacity="0.15"/>
      <circle cx="160" cy="162" r="6" fill="#3b82f6" fill-opacity="0.15"/>
      <circle cx="240" cy="62" r="6" fill="#3b82f6" fill-opacity="0.15"/>
      <circle cx="240" cy="112" r="6" fill="#3b82f6" fill-opacity="0.15"/>
      <circle cx="240" cy="162" r="6" fill="#3b82f6" fill-opacity="0.15"/>
      <circle cx="320" cy="112" r="6" fill="#3b82f6" fill-opacity="0.15"/>
      <line x1="86" y1="112" x2="154" y2="62"/>
      <line x1="86" y1="112" x2="154" y2="112"/>
      <line x1="86" y1="112" x2="154" y2="162"/>
      <line x1="166" y1="62" x2="234" y2="62"/>
      <line x1="166" y1="62" x2="234" y2="112"/>
      <line x1="166" y1="112" x2="234" y2="62"/>
      <line x1="166" y1="112" x2="234" y2="112"/>
      <line x1="166" y1="112" x2="234" y2="162"/>
      <line x1="166" y1="162" x2="234" y2="112"/>
      <line x1="166" y1="162" x2="234" y2="162"/>
      <line x1="246" y1="62" x2="314" y2="112"/>
      <line x1="246" y1="112" x2="314" y2="112"/>
      <line x1="246" y1="162" x2="314" y2="112"/>
    </g>`,
    // SysMesh
    `<g stroke="rgba(16,185,129,0.22)" stroke-width="1" fill="none">
      <circle cx="200" cy="112" r="40" stroke-dasharray="3,3"/>
      <circle cx="200" cy="112" r="60" stroke-dasharray="6,4"/>
      <circle cx="200" cy="52" r="8" fill="#10B981" fill-opacity="0.1"/>
      <circle cx="140" cy="142" r="8" fill="#10B981" fill-opacity="0.1"/>
      <circle cx="260" cy="142" r="8" fill="#10B981" fill-opacity="0.1"/>
      <circle cx="200" cy="112" r="10" fill="#10B981" fill-opacity="0.25"/>
      <line x1="200" y1="60" x2="200" y2="102"/>
      <line x1="148" y1="138" x2="190" y2="116"/>
      <line x1="252" y1="138" x2="210" y2="116"/>
    </g>`,
    // ObserveKit
    `<g stroke="rgba(245,158,11,0.22)" stroke-width="1.2" fill="none">
      <line x1="60" y1="170" x2="340" y2="170" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
      <line x1="60" y1="50" x2="60" y2="170" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
      <path d="M60,130 Q90,70 120,120 T180,90 T240,140 T300,80 T340,100" stroke="#F59E0B" stroke-width="1.5"/>
      <path d="M60,140 Q90,90 120,130 T180,110 T240,150 T300,100 T340,110" stroke="rgba(245,158,11,0.15)" stroke-width="1" stroke-dasharray="2,2"/>
    </g>`,
    // DocuForge
    `<g stroke="rgba(139,92,246,0.22)" stroke-width="1" fill="none">
      <rect x="90" y="45" width="220" height="135" rx="4" stroke="rgba(255,255,255,0.08)"/>
      <line x1="110" y1="65" x2="200" y2="65" stroke="rgba(139,92,246,0.3)" stroke-width="3"/>
      <rect x="110" y="80" width="80" height="60" stroke-dasharray="2,2"/>
      <line x1="210" y1="80" x2="290" y2="80"/>
      <line x1="210" y1="95" x2="290" y2="95"/>
      <line x1="210" y1="110" x2="270" y2="110"/>
      <line x1="210" y1="125" x2="280" y2="125"/>
      <line x1="80" y1="112" x2="320" y2="112" stroke="#8B5CF6" stroke-width="1.5" stroke-opacity="0.7"/>
    </g>`,
    // ContextCache
    `<g stroke="rgba(236,72,153,0.22)" stroke-width="1.5" fill="none">
      <rect x="80" y="55" width="240" height="30" rx="3" stroke-dasharray="2,2"/>
      <rect x="80" y="95" width="240" height="30" rx="3"/>
      <rect x="80" y="135" width="240" height="30" rx="3"/>
      <circle cx="120" cy="110" r="4" fill="#EC4899" fill-opacity="0.6"/>
      <circle cx="200" cy="110" r="4" fill="#EC4899" fill-opacity="0.6"/>
      <circle cx="280" cy="110" r="4" fill="#EC4899" fill-opacity="0.6"/>
      <path d="M120,70 L120,95 M200,70 L200,95 M280,70 L280,95" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
    </g>`,
    // FlowScript
    `<g stroke="rgba(59,130,246,0.22)" stroke-width="1.2" fill="none">
      <rect x="70" y="92" width="60" height="40" rx="3"/>
      <rect x="170" y="92" width="60" height="40" rx="3"/>
      <polygon points="300,92 330,112 300,132 270,112"/>
      <line x1="130" y1="112" x2="170" y2="112" stroke="#3B82F6" stroke-opacity="0.5"/>
      <polygon fill="rgba(59,130,246,0.5)" points="168,109 174,112 168,115"/>
      <line x1="230" y1="112" x2="270" y2="112" stroke="#3B82F6" stroke-opacity="0.5"/>
      <polygon fill="rgba(59,130,246,0.5)" points="268,109 274,112 268,115"/>
      <circle cx="100" cy="112" r="3" fill="#3B82F6" fill-opacity="0.6"/>
      <circle cx="200" cy="112" r="3" fill="#3B82F6" fill-opacity="0.6"/>
    </g>`
  ];

  document.querySelectorAll('.project-image-wrapper img').forEach((img, i) => {
    img.addEventListener('error', () => {
      const [c1, c2] = palettes[i % palettes.length];
      const label    = labels[i] || 'Project';
      const motif    = motifs[i % motifs.length] || '';
      
      const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 400 225">
          <defs>
            <linearGradient id="g${i}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${c1}"/>
              <stop offset="100%" stop-color="${c2}"/>
            </linearGradient>
          </defs>
          <rect width="400" height="225" fill="url(#g${i})"/>
          
          <!-- background coordinate grid -->
          <line x1="0" y1="56" x2="400" y2="56" stroke="rgba(255,255,255,0.03)" stroke-width="0.75"/>
          <line x1="0" y1="112" x2="400" y2="112" stroke="rgba(255,255,255,0.03)" stroke-width="0.75"/>
          <line x1="0" y1="168" x2="400" y2="168" stroke="rgba(255,255,255,0.03)" stroke-width="0.75"/>
          <line x1="100" y1="0" x2="100" y2="225" stroke="rgba(255,255,255,0.03)" stroke-width="0.75"/>
          <line x1="200" y1="0" x2="200" y2="225" stroke="rgba(255,255,255,0.03)" stroke-width="0.75"/>
          <line x1="300" y1="0" x2="300" y2="225" stroke="rgba(255,255,255,0.03)" stroke-width="0.75"/>
          
          <!-- custom schematic details -->
          ${motif}
          
          <!-- corner brackets -->
          <path d="M16,16 L16,8 L8,8" stroke="rgba(255,255,255,0.12)" stroke-width="1.2" fill="none"/>
          <path d="M384,16 L384,8 L392,8" stroke="rgba(255,255,255,0.12)" stroke-width="1.2" fill="none"/>
          <path d="M16,209 L16,217 L8,217" stroke="rgba(255,255,255,0.12)" stroke-width="1.2" fill="none"/>
          <path d="M384,209 L384,217 L392,217" stroke="rgba(255,255,255,0.12)" stroke-width="1.2" fill="none"/>
          
          <!-- metadata text labels -->
          <text x="24" y="200" font-family="JetBrains Mono, monospace" font-size="14" font-weight="600" fill="rgba(255,255,255,0.75)" letter-spacing="0.5">${label}</text>
          <text x="376" y="200" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" fill="rgba(255,255,255,0.2)" letter-spacing="1.5">SYS_REF_0${i+1}</text>
        </svg>
      `;
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      const url  = URL.createObjectURL(blob);
      img.src    = url;
      img.style.objectFit = 'cover';
    });

    if (!img.complete || img.naturalWidth === 0) {
      img.dispatchEvent(new Event('error'));
    }
  });
})();


/* ──────────────────────────────────────────────────────────────
   10. ACTIVE NAV LINK — Highlight based on scroll position
   ────────────────────────────────────────────────────────────── */
(function initActiveNavHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  if (!navLinks.length) return;

  function updateActive() {
    let currentId = '';
    const scrollY = window.scrollY + 80;

    sections.forEach(section => {
      const top    = section.offsetTop;
      const bottom = top + section.offsetHeight;
      if (scrollY >= top && scrollY < bottom) {
        currentId = section.id;
      }
    });

    navLinks.forEach(link => {
      const href = link.getAttribute('href').replace('#', '');
      if (href === currentId) {
        link.style.color = 'var(--text)';
        link.style.background = 'rgba(255,255,255,0.06)';
      } else {
        link.style.color = '';
        link.style.background = '';
      }
    });
  }

  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();
})();


/* ──────────────────────────────────────────────────────────────
   11. SKILL PILLS — Subtle hover color accent
   ────────────────────────────────────────────────────────────── */
(function initSkillPillHover() {
  document.querySelectorAll('.skill-pill').forEach(pill => {
    pill.addEventListener('mouseenter', () => {
      pill.style.color = 'var(--accent)';
      pill.style.borderColor = 'rgba(59,130,246,0.3)';
      pill.style.background  = 'rgba(59,130,246,0.06)';
    });
    pill.addEventListener('mouseleave', () => {
      pill.style.color = '';
      pill.style.borderColor = '';
      pill.style.background  = '';
    });
  });
})();


/* ──────────────────────────────────────────────────────────────
   12. KEYBOARD ACCESSIBILITY — Escape closes mobile menu
   ────────────────────────────────────────────────────────────── */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const mobileNav = document.getElementById('mobile-nav');
    const hamburger = document.getElementById('hamburger');
    if (mobileNav.classList.contains('open')) {
      mobileNav.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.focus();
    }
  }
});


/* ──────────────────────────────────────────────────────────────
   13. SCROLL TO TOP on logo click
   ────────────────────────────────────────────────────────────── */
document.querySelector('.nav-logo').addEventListener('click', (e) => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ──────────────────────────────────────────────────────────────
   14. EXPANDABLE CARDS (Minimal Sections Toggle)
   ────────────────────────────────────────────────────────────── */
(function initExpandableCards() {
  const cards = document.querySelectorAll('.expandable-card, .project-expandable, .achievement-expandable, .skill-expandable');

  function toggleCard(card) {
    const isExpanded = card.getAttribute('aria-expanded') === 'true';
    const nextState = !isExpanded;

    card.setAttribute('aria-expanded', nextState.toString());

    // Toggle aria-hidden on inner expanded content panels
    const panelClasses = ['.expandable-content', '.project-card-expanded', '.achievement-expanded', '.skill-pills-wrap'];
    panelClasses.forEach(cls => {
      const panel = card.querySelector(cls);
      if (panel) {
        panel.setAttribute('aria-hidden', (!nextState).toString());
      }
    });

    // Update expand hint text if it exists
    const hint = card.querySelector('.project-expand-hint span');
    if (hint) {
      hint.textContent = nextState ? 'Tap to collapse' : 'Tap to explore';
    }
  }

  cards.forEach(card => {
    // Click listener
    card.addEventListener('click', (e) => {
      // Prevent toggling if the user clicked an external link or button
      if (e.target.closest('a') || e.target.closest('button')) {
        return;
      }
      toggleCard(card);
    });

    // Keyboard navigation (Enter / Space)
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        // Prevent space key from scrolling the page
        if (e.key === ' ') {
          e.preventDefault();
        }
        toggleCard(card);
      }
    });
  });
})();


/* ──────────────────────────────────────────────────────────────
   15. SKILLS SPARKLINES
   ────────────────────────────────────────────────────────────── */
(function initSparklines() {
  const canvases = document.querySelectorAll('.sparkline-canvas');
  canvases.forEach((canvas, index) => {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    // High DPI scaling for crisp visuals
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.scale(dpr, dpr);

    const datasets = [
      [8, 12, 10, 18, 15, 22, 24],  // Languages
      [6, 11, 9, 16, 14, 19, 23],   // AI/ML
      [10, 15, 12, 20, 16, 18, 22], // Web Dev
      [5, 9, 7, 13, 16, 12, 20],    // Databases
      [8, 10, 15, 12, 18, 15, 21],  // Cloud/DevOps
      [12, 14, 11, 17, 16, 19, 23]  // Tools
    ];

    const data = datasets[index] || datasets[0];

    function draw(progress = 1) {
      ctx.clearRect(0, 0, w, h);

      // Create gradient under trace line
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(59, 130, 246, 0.22)');
      grad.addColorStop(1, 'rgba(59, 130, 246, 0)');

      ctx.beginPath();
      const step = w / (data.length - 1);
      
      // Draw smooth bezier curve
      ctx.moveTo(0, h - (data[0] / 26) * (h - 4) - 2);
      for (let i = 1; i < data.length; i++) {
        const x = i * step;
        const y = h - (data[i] / 26) * (h - 4) - 2;
        const prevX = (i - 1) * step;
        const prevY = h - (data[i - 1] / 26) * (h - 4) - 2;
        const targetX = prevX + (x - prevX) * progress;
        const targetY = prevY + (y - prevY) * progress;
        ctx.bezierCurveTo(prevX + step/2, prevY, targetX - step/2, targetY, targetX, targetY);
        if (i >= data.length * progress) break;
      }
      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Fill area under bezier line
      const currentLastIndex = Math.min(data.length - 1, Math.ceil(data.length * progress - 1));
      ctx.lineTo(currentLastIndex * step, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          let startTime = null;
          const duration = 800; // ms
          function animate(time) {
            if (!startTime) startTime = time;
            const elapsed = time - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Ease out cubic
            const ease = 1 - Math.pow(1 - progress, 3);
            draw(ease);

            if (progress < 1) {
              requestAnimationFrame(animate);
            }
          }
          requestAnimationFrame(animate);
          observer.unobserve(canvas);
        }
      });
    }, { threshold: 0.1 });

    observer.observe(canvas);
  });
})();


/* ──────────────────────────────────────────────────────────────
   16. EXPERIENCE SYSTEM TRACE VISUALIZATION
   ────────────────────────────────────────────────────────────── */
(function initExperienceTrace() {
  const canvas = document.getElementById('experience-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let w = canvas.clientWidth;
  let h = canvas.clientHeight;

  // High DPI scaling
  const dpr = window.devicePixelRatio || 1;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  // Experience nodes
  const nodes = [
    { x: 50, y: 180, label: 'OSS_SYS', desc: 'OSS CONTRIB', color: '#3B82F6' },
    { x: 150, y: 120, label: 'SWE_DEV', desc: 'SWE INTERN', color: '#10B981' },
    { x: 250, y: 60, label: 'AI_LAB', desc: 'RESEARCH ENG', color: '#F59E0B' }
  ];

  // Moving signal pulses
  let pulses = [
    { pathIndex: 0, progress: 0, speed: 0.008 },
    { pathIndex: 1, progress: 0.4, speed: 0.006 }
  ];

  let frame = 0;

  function drawTrace() {
    ctx.clearRect(0, 0, w, h);

    // 1. Background grid overlay
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 0.5;
    const gridSize = 30;
    
    for (let x = 0; x < w; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // 2. Connector paths
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.15)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(nodes[0].x, nodes[0].y);
    for (let i = 1; i < nodes.length; i++) {
      ctx.lineTo(nodes[i].x, nodes[i].y);
    }
    ctx.stroke();

    // 3. Move signal pulses along connections
    pulses.forEach(p => {
      p.progress += p.speed;
      if (p.progress >= 1) {
        p.progress = 0;
        p.pathIndex = (p.pathIndex + 1) % (nodes.length - 1);
      }

      const startNode = nodes[p.pathIndex];
      const endNode = nodes[p.pathIndex + 1];

      const px = startNode.x + (endNode.x - startNode.x) * p.progress;
      const py = startNode.y + (endNode.y - startNode.y) * p.progress;

      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(59, 130, 246, 0.25)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#3B82F6';
      ctx.fill();
    });

    // 4. Draw node details
    nodes.forEach((n, idx) => {
      const pulseSize = 2 + Math.abs(Math.sin(frame * 0.03 + idx)) * 4;
      
      // Node glowing boundary
      ctx.beginPath();
      ctx.arc(n.x, n.y, 7 + pulseSize * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = `${n.color}15`;
      ctx.fill();

      // Node core
      ctx.beginPath();
      ctx.arc(n.x, n.y, 6, 0, Math.PI * 2);
      ctx.strokeStyle = n.color;
      ctx.lineWidth = 1.5;
      ctx.fillStyle = '#060606';
      ctx.fill();
      ctx.stroke();

      // Node labels
      ctx.fillStyle = '#F5F5F5';
      ctx.font = '9px JetBrains Mono, Fira Code, monospace';
      ctx.fillText(n.label, n.x - 18, n.y - 12);

      ctx.fillStyle = 'var(--text-subtle)';
      ctx.font = '7px JetBrains Mono, Fira Code, monospace';
      ctx.fillText(n.desc, n.x - 22, n.y + 16);
    });

    // 5. Digital telemetry overlay status text
    ctx.fillStyle = 'rgba(59, 130, 246, 0.4)';
    ctx.font = '7px JetBrains Mono, Fira Code, monospace';
    ctx.fillText('STATUS: RUNNING', 12, 16);
    ctx.fillText(`FRM: ${frame}`, 12, 26);
    ctx.fillText('RATE: 2.4 MS/S', w - 75, 16);

    frame++;
    requestAnimationFrame(drawTrace);
  }

  // Handle resizing dynamically
  window.addEventListener('resize', () => {
    if (!canvas || canvas.clientWidth === 0) return;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
  });

  drawTrace();
})();
