/* TODO:
****JavaScript

-HTML DOM manipulation
-Changing the content of elements
-Adding event handlers such as onclick, oninput and onmouseover, etc
-Form validation

-Interactive effects:
Showing and hiding elements based on user actions (e.g., creating a dynamic to-do list).
*/

(function () {
  'use strict';

  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navCollapse = document.getElementById('navbarNav');
  const navLinks = Array.from(document.querySelectorAll('.click-scroll'));
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  // Sticky navbar (replaces jQuery sticky plugin)
  function handleSticky() {
    const offset = 50; // matches .site-header height area
    if (window.scrollY > offset) {
      navbar.classList.add('sticky');
    } else {
      navbar.classList.remove('sticky');
    }
  }
  window.addEventListener('scroll', handleSticky, { passive: true });
  handleSticky();

  // Mobile menu toggle (replaces Bootstrap collapse)
  if (navToggle && navCollapse) {
    navToggle.addEventListener('click', function () {
      const isOpen = navCollapse.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close menu when clicking a nav link
    navCollapse.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth < 992) {
          navCollapse.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      });
    });

    // Reset menu state when resizing to desktop
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 992) {
        navCollapse.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Smooth scroll with navbar offset (replaces custom.js smoothscroll)
  function getNavHeight() {
    return navbar.offsetHeight || 80;
  }

  function smoothScrollTo(target) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.pageYOffset - getNavHeight();
    window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        smoothScrollTo(target);
        // Update hash without jump
        history.pushState(null, '', href);
      }
    });
  });

  // Active link on scroll (replaces click-scroll.js)
  function updateActiveLink() {
    const scrollPos = window.scrollY + getNavHeight() + 40;
    let currentIndex = 0;
    sections.forEach(function (section, index) {
      if (section.offsetTop <= scrollPos) currentIndex = index;
    });
    navLinks.forEach(function (link, index) {
      link.classList.toggle('active', index === currentIndex);
    });
  }
  window.addEventListener('scroll', updateActiveLink, { passive: true });
  window.addEventListener('load', updateActiveLink);
  updateActiveLink();

  // Tabs (replaces Bootstrap tabs)
  const tabButtons = Array.from(document.querySelectorAll('[data-tab-target]'));
  const tabPanes = Array.from(document.querySelectorAll('.tab-pane'));

  function activateTab(button) {
    const targetSelector = button.getAttribute('data-tab-target');
    const target = document.querySelector(targetSelector);
    if (!target) return;

    tabButtons.forEach(function (btn) {
      const isActive = btn === button;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
      btn.setAttribute('tabindex', isActive ? '0' : '-1');
    });

    tabPanes.forEach(function (pane) {
      const isActive = pane === target;
      pane.classList.toggle('active', isActive);
      pane.classList.toggle('show', isActive);
    });
  }

  tabButtons.forEach(function (button) {
    button.addEventListener('click', function () { activateTab(button); });
    button.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const current = tabButtons.indexOf(button);
      const nextIndex = e.key === 'ArrowRight'
        ? (current + 1) % tabButtons.length
        : (current - 1 + tabButtons.length) % tabButtons.length;
      tabButtons[nextIndex].focus();
      activateTab(tabButtons[nextIndex]);
    });
  });

  // Ticket phone: prefill +355
  const phoneInput = document.getElementById('ticket-form-phone');
  if (phoneInput) {
    phoneInput.addEventListener('focus', function () {
      if (!this.value) this.value = '+355 ';
    });
    phoneInput.addEventListener('blur', function () {
      if (this.value.trim() === '+355') this.value = '';
    });
  }

  // Simple demo submit handler (keeps page static-friendly)
  document.querySelectorAll('form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      if (!btn) return;
      const original = btn.textContent;
      btn.textContent = 'Sent!';
      btn.disabled = true;
      setTimeout(function () {
        btn.textContent = original;
        btn.disabled = false;
        form.reset();
      }, 1200);
    });
  });
})();
