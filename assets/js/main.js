import { loadContent, renderPortfolio } from './render.js';
import { setupHeroViz } from './hero-viz.js';
import { setupTheme } from './theme.js';
import { setupLangSwitch, getLang } from './lang.js';
import { ui } from './i18n.js';

/* Conteúdo dos dois idiomas. Português é o principal; o inglês é opcional. */
const contentStore = { pt: null, en: null };

function setupMenu() {
  const button = document.querySelector('[data-menu-button]');
  const menu = document.querySelector('[data-mobile-menu]');
  if (!button || !menu) return;

  // Estado inicial (o HTML estático nasce em português).
  button.setAttribute('aria-label', ui().menuOpen);

  const focusables = () => [...menu.querySelectorAll('a[href], button:not([disabled])')];

  const setOpen = (open, restoreFocus = true) => {
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? ui().menuClose : ui().menuOpen);
    menu.setAttribute('aria-hidden', String(!open));
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);

    if (open) {
      requestAnimationFrame(() => focusables()[0]?.focus());
    } else if (restoreFocus && menu.contains(document.activeElement)) {
      button.focus();
    }
  };

  // Ao alargar a tela o botão some; o menu não pode ficar preso aberto.
  window.matchMedia('(min-width: 1001px)').addEventListener('change', (event) => {
    if (event.matches) setOpen(false, false);
  });

  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));

  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false, false);
  });

  document.addEventListener('keydown', (event) => {
    if (button.getAttribute('aria-expanded') !== 'true') return;

    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }

    if (event.key !== 'Tab') return;

    const items = focusables();
    if (!items.length) return;

    const first = items[0];
    const last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  // Idioma trocado: o rótulo do botão acompanha (aberto/fechado).
  window.addEventListener('langchange', () => {
    button.setAttribute('aria-label', button.getAttribute('aria-expanded') === 'true' ? ui().menuClose : ui().menuOpen);
  });
}

function setupReveal(instant = false) {
  const items = [...document.querySelectorAll('[data-reveal]')];
  if (!items.length) return;

  if (instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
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

function notifyNavChange() {
  window.dispatchEvent(new CustomEvent('nav:active-change'));
}

/* Navegação ativa: o estado vive em escopo de módulo porque a troca de
   idioma recria os links e o setup roda de novo — os listeners globais,
   porém, são registrados uma única vez. */
let activeNav = null;

function setActiveNav(links, id) {
  let changed = false;

  links.forEach((link) => {
    const shouldBeActive = link.dataset.navLink === id;
    const isActive = link.getAttribute('aria-current') === 'location';

    if (shouldBeActive && !isActive) {
      link.setAttribute('aria-current', 'location');
      changed = true;
    } else if (!shouldBeActive && isActive) {
      link.removeAttribute('aria-current');
      changed = true;
    }
  });

  if (changed) notifyNavChange();
}

function setupActiveNavigation() {
  const links = [...document.querySelectorAll('[data-nav-link]')];
  const sections = links
    .map((link) => document.getElementById(link.dataset.navLink))
    .filter(Boolean);
  if (!links.length || !sections.length || !('IntersectionObserver' in window)) {
    activeNav = null;
    return;
  }

  activeNav = { links, sections };

  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;

    setActiveNav(links, visible.target.id);
  }, { rootMargin: '-40% 0px -45% 0px', threshold: [0, 0.25, 0.5] });

  sections.forEach((section) => observer.observe(section));
}

window.addEventListener('scroll', () => {
  if (!activeNav || window.scrollY > Math.min(window.innerHeight * 0.5, 400)) return;
  setActiveNav(activeNav.links, null);
}, { passive: true });

/* Cápsula que acompanha o item ativo e desliza até o item sob o cursor.
   Mesma ideia da navegação ativa: estado em escopo de módulo. */
let navIndicator = null;

function syncNavIndicator() {
  if (!navIndicator) return;
  const { list, indicator } = navIndicator;

  const link = navIndicator.hovered ?? list.querySelector('.nav__link[aria-current="location"]:not(.nav__cta)');

  if (!link) {
    indicator.classList.remove('is-visible');
    return;
  }

  const listBox = list.getBoundingClientRect();
  const box = link.getBoundingClientRect();

  indicator.style.setProperty('--indicator-x', `${box.left - listBox.left}px`);
  indicator.style.setProperty('--indicator-width', `${box.width}px`);
  indicator.classList.add('is-visible');
}

function setupNavIndicator() {
  const list = document.querySelector('[data-nav-links]');
  const indicator = list?.querySelector('[data-nav-indicator]');
  if (!list || !indicator) {
    navIndicator = null;
    return;
  }

  navIndicator = { list, indicator, hovered: null };

  list.addEventListener('pointerover', (event) => {
    const link = event.target.closest('.nav__link');
    navIndicator.hovered = link && !link.classList.contains('nav__cta') ? link : null;
    syncNavIndicator();
  });

  list.addEventListener('pointerleave', () => {
    navIndicator.hovered = null;
    syncNavIndicator();
  });

  syncNavIndicator();
}

window.addEventListener('nav:active-change', syncNavIndicator);
window.addEventListener('resize', syncNavIndicator, { passive: true });

function setupImageFallbacks() {
  document.querySelectorAll('img').forEach((image) => {
    image.addEventListener('error', () => {
      image.closest('.project-card__media, .about__media')?.setAttribute('data-image-error', 'true');
      image.hidden = true;
    }, { once: true });
  });
}

function mountScrollProgress() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);
}

function setupScrollState() {
  const root = document.documentElement;
  const sync = () => root.classList.toggle('is-scrolled', window.scrollY > 24);
  sync();
  window.addEventListener('scroll', sync, { passive: true });
}

function setupSpotlight() {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
      card.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`);
    }, { passive: true });

    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--mx');
      card.style.removeProperty('--my');
    });
  });
}

function setupGallery() {
  const gallery = document.querySelector('[data-gallery]');
  if (!gallery) return;

  const slides = [...gallery.querySelectorAll('.gallery__slide')];
  if (slides.length < 2) return;

  const dots = [...gallery.querySelectorAll('[data-gallery-dot]')];
  const prev = gallery.querySelector('[data-gallery-prev]');
  const next = gallery.querySelector('[data-gallery-next]');
  const counter = gallery.querySelector('[data-gallery-count]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let index = 0;
  let timer = 0;
  const pad = (value) => String(value).padStart(2, '0');

  const show = (value) => {
    index = (value + slides.length) % slides.length;

    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === index));

    dots.forEach((dot, i) => {
      const active = i === index;
      dot.classList.toggle('is-active', active);
      if (active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });

    if (counter) counter.textContent = `${pad(index + 1)} / ${pad(slides.length)}`;
  };

  const stop = () => {
    window.clearInterval(timer);
    timer = 0;
  };

  const start = () => {
    if (reduced || timer || document.hidden) return;
    timer = window.setInterval(() => show(index + 1), 6000);
  };

  const step = (delta) => {
    show(index + delta);
    stop();
    start();
  };

  prev?.addEventListener('click', () => step(-1));
  next?.addEventListener('click', () => step(1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); stop(); start(); }));

  gallery.addEventListener('pointerenter', stop);
  gallery.addEventListener('pointerleave', start);
  gallery.addEventListener('focusin', stop);
  gallery.addEventListener('focusout', (event) => {
    if (!gallery.contains(event.relatedTarget)) start();
  });

  let startX = null;
  gallery.addEventListener('pointerdown', (event) => { startX = event.clientX; });
  gallery.addEventListener('pointerup', (event) => {
    if (startX === null) return;
    const delta = event.clientX - startX;
    startX = null;
    if (Math.abs(delta) < 40) return;
    step(delta < 0 ? 1 : -1);
  });

  gallery.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  start();
}

function safe(fn, ...args) {
  try {
    fn(...args);
  } catch (error) {
    console.error('Falha ao iniciar um módulo da página:', error);
  }
}

/* Setups que dependem do conteúdo: rodam de novo a cada troca de idioma,
   já que a árvore do conteúdo é recriada. */
function runContentSetups(instant) {
  [
    () => setupReveal(instant),
    setupHeroViz,
    setupActiveNavigation,
    setupNavIndicator,
    setupImageFallbacks,
    setupSpotlight,
    setupGallery
  ].forEach((fn) => safe(fn));
}

function renderSite(lang, { instant = false } = {}) {
  const content = contentStore[lang] || contentStore.pt;
  if (!content) return;

  renderPortfolio(content);
  document.documentElement.classList.add('js-ready');

  // Troca de idioma: conteúdo já está em cena, a reentrada escalonada não faz sentido.
  if (instant) {
    document.querySelectorAll('[data-reveal]').forEach((item) => item.classList.add('is-visible'));
  }

  runContentSetups(instant);
}

async function init() {
  // Tema e idioma funcionam mesmo se o conteúdo falhar: os controles são estáticos.
  setupTheme();
  setupLangSwitch({ onSwitch: (lang) => renderSite(lang, { instant: true }) });

  const [ptResult, enResult] = await Promise.allSettled([
    loadContent('content.json'),
    loadContent('content.en.json', { quiet: true })
  ]);

  if (ptResult.status === 'fulfilled') contentStore.pt = ptResult.value;
  if (enResult.status === 'fulfilled') contentStore.en = enResult.value;

  if (!contentStore.pt) {
    // Sem JSON o site ainda precisa comunicar o essencial: mostra o bloco estático.
    document.getElementById('fallback')?.removeAttribute('hidden');
    return;
  }

  [
    mountScrollProgress,
    setupMenu,
    setupHeroParallax,
    setupScrollState
  ].forEach(safe);

  renderSite(getLang());
}

init();
