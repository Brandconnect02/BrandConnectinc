// script.js — improved mobile nav + reliable anchor handling
// - fixes: clicking a nav link closes the menu and then smoothly scrolls to the target
// - retains backdrop, focus-trap, scroll-lock, Escape-to-close, resize handling and debug logs

document.addEventListener('DOMContentLoaded', () => {
  try {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.getElementById('primary-navigation') || document.querySelector('.nav-menu');
    let backdrop = document.querySelector('.mobile-nav-backdrop');
    const navLinks = document.querySelectorAll('.nav-menu a');
    const navbar = document.querySelector('.navbar');

    if (!hamburger) {
      console.error('[nav] No .hamburger found in DOM.');
      return;
    }
    if (!navMenu) {
      console.error('[nav] No #primary-navigation or .nav-menu found in DOM.');
      return;
    }

    // Create backdrop if missing
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'mobile-nav-backdrop';
      document.body.appendChild(backdrop);
      console.debug('[nav] Created missing .mobile-nav-backdrop');
    }

    // Initial ARIA
    hamburger.setAttribute('aria-expanded', 'false');
    navMenu.setAttribute('aria-hidden', 'true');

    // Scrollbar compensation var
    function setScrollbarComp() {
      const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.documentElement.style.setProperty('--scrollbar-comp', `${scrollBarWidth}px`);
    }
    setScrollbarComp();
    window.addEventListener('resize', setScrollbarComp);

    // Focusable finder for focus trap
    function getFocusable(container) {
      return Array.from(container.querySelectorAll('a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'))
        .filter(el => el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement);
    }

    function trapTabKey(e) {
      if (e.key !== 'Tab') return;
      const focusable = getFocusable(navMenu);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault(); last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault(); first.focus();
        }
      }
    }

    // Open/close
    function openNav() {
      hamburger.classList.add('active');
      navMenu.classList.add('open', 'active');
      navMenu.classList.remove('closed');
      backdrop.classList.add('visible');
      document.body.classList.add('mobile-nav-open');
      hamburger.setAttribute('aria-expanded', 'true');
      navMenu.setAttribute('aria-hidden', 'false');

      // focus first focusable item inside menu
      const focusable = getFocusable(navMenu);
      if (focusable.length) focusable[0].focus();

      document.addEventListener('keydown', trapTabKey);
    }

    function closeNav() {
      hamburger.classList.remove('active');
      navMenu.classList.remove('open', 'active');
      navMenu.classList.add('closed');
      backdrop.classList.remove('visible');
      document.body.classList.remove('mobile-nav-open');
      hamburger.setAttribute('aria-expanded', 'false');
      navMenu.setAttribute('aria-hidden', 'true');

      // don't immediately refocus hamburger (avoids potential scroll jump)
      // instead, schedule focus after a short delay so scroll can complete
      setTimeout(() => { hamburger.focus(); }, 220);

      document.removeEventListener('keydown', trapTabKey);
    }

    function toggleNav(e) {
      e && e.stopPropagation();
      if (navMenu.classList.contains('open') || navMenu.classList.contains('active')) closeNav();
      else openNav();
    }

    // Smooth scroll helper with navbar offset
    function smoothScrollToHash(hash) {
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;
      const offset = (navbar && navbar.offsetHeight) ? navbar.offsetHeight + 12 : 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }

    // Event listeners
    hamburger.addEventListener('click', toggleNav);
    hamburger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleNav(); }
    });

    backdrop.addEventListener('click', () => {
      if (navMenu.classList.contains('open') || navMenu.classList.contains('active')) closeNav();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && (navMenu.classList.contains('open') || navMenu.classList.contains('active'))) {
        closeNav();
      }
    });

    // NEW: handle nav link clicks defensively
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        // If it's an in-page anchor, prevent default and handle scrolling + close behavior
        if (href && href.startsWith('#')) {
          e.preventDefault();

          // Close the nav immediately for clean UI, then scroll after a short delay
          if (navMenu.classList.contains('open') || navMenu.classList.contains('active')) {
            closeNav();
            // Wait until menu close animation completes (matches CSS transition duration)
            setTimeout(() => smoothScrollToHash(href), 260);
          } else {
            // not open (desktop), just smooth scroll
            smoothScrollToHash(href);
          }
        } else {
          // external link or normal navigation - allow default (but close mobile nav if open)
          if (window.innerWidth <= 768 && (navMenu.classList.contains('open') || navMenu.classList.contains('active'))) {
            setTimeout(closeNav, 120);
          }
        }
      });
    });

    // Click outside menu closes it when open
    document.addEventListener('click', (e) => {
      if (!(navMenu.classList.contains('open') || navMenu.classList.contains('active'))) return;
      if (navMenu.contains(e.target) || hamburger.contains(e.target)) return;
      closeNav();
    });

    // Close on resize to desktop
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && (navMenu.classList.contains('open') || navMenu.classList.contains('active'))) {
        closeNav();
      }
    });

    // Navbar shadow on scroll
    window.addEventListener('scroll', () => {
      if (window.scrollY > 90) navbar.classList.add('scrolled'); else navbar.classList.remove('scrolled');
    });

    // Fade-in observer (unchanged)
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.fade-in').forEach(el => io.observe(el));

    console.debug('[nav] initialized successfully');
  } catch (err) {
    console.error('[nav] initialization error', err);
  }
});