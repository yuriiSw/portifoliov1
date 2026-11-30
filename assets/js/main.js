import { loadContent, renderPortfolio } from './render.js';

function setupMenu() {
  const button = document.querySelector('[data-menu-button]');
  const menu = document.querySelector('[data-mobile-menu]');
  if (!button || !menu) return;

  const setOpen = (open) => {
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.setAttribute('aria-hidden', String(!open));
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  };

  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });
}

function setupReveal() {
  const items = [...document.querySelectorAll('[data-reveal]')];
  if (!items.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  items.forEach((item) => observer.observe(item));
}

function setupHeroParallax() {
  const halo = document.querySelector('[data-hero-halo]');
  const supportsFinePointer = window.matchMedia('(pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!halo || !supportsFinePointer || reducedMotion) return;

  window.addEventListener('pointermove', (event) => {
    const x = ((event.clientX / window.innerWidth) - 0.5) * 24;
    const y = ((event.clientY / window.innerHeight) - 0.5) * 24;
    halo.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }, { passive: true });
}

function setupActiveNavigation() {
  const links = [...document.querySelectorAll('[data-nav-link]')];
  const sections = links
    .map((link) => document.getElementById(link.dataset.navLink))
    .filter(Boolean);
  if (!links.length || !sections.length || !('IntersectionObserver' in window)) return;

  const clearActiveAtTop = () => {
    if (window.scrollY > Math.min(window.innerHeight * 0.5, 400)) return;
    links.forEach((link) => link.removeAttribute('aria-current'));
  };

  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;

    links.forEach((link) => {
      if (link.dataset.navLink === visible.target.id) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }, { rootMargin: '-40% 0px -45% 0px', threshold: [0, 0.25, 0.5] });

  sections.forEach((section) => observer.observe(section));
  window.addEventListener('scroll', clearActiveAtTop, { passive: true });
  clearActiveAtTop();
}

function setupImageFallbacks() {
  document.querySelectorAll('img').forEach((image) => {
    image.addEventListener('error', () => {
      image.closest('.project-card__media, .about__media')?.setAttribute('data-image-error', 'true');
      image.hidden = true;
    }, { once: true });
  });
}

async function init() {
  const content = await loadContent();
  if (!content) return;

  renderPortfolio(content);
  document.documentElement.classList.add('js-ready');
  setupMenu();
  setupReveal();
  setupHeroParallax();
  setupActiveNavigation();
  setupImageFallbacks();
}

init();
