/* Troca de tema clara/escura com três camadas de "orgânico":
   1. Estado guardado no localStorage; sem escolha salva, segue o sistema.
   2. O ícone sol/lua gira e troca de lugar (CSS) durante a troca.
   3. A cor nova se revela em círculo a partir do botão (View Transitions API),
      com degradez suave de cores como alternativa quando não há suporte. */

import { ui } from './i18n.js';

const STORAGE_KEY = 'portifolio-theme';

const systemPrefersLight = () =>
  window.matchMedia('(prefers-color-scheme: light)').matches;

const storedTheme = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* A escolha explícita vence; sem ela, o tema acompanha o sistema. */
const resolveTheme = () => {
  const stored = storedTheme();
  if (stored === 'light' || stored === 'dark') return stored;
  return systemPrefersLight() ? 'light' : 'dark';
};

function syncThemeColor(theme) {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;

  const palette = {
    dark: meta.dataset.themeDark || '#010409',
    light: meta.dataset.themeLight || '#f6f8fb'
  };

  meta.setAttribute('content', palette[theme] ?? palette.dark);
}

export function setupTheme() {
  const root = document.documentElement;
  const toggle = document.querySelector('[data-theme-toggle]');
  if (!toggle) return;

  const currentTheme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');

  const apply = (theme, { notify = true } = {}) => {
    root.dataset.theme = theme;
    const labels = ui().themeAria;
    toggle.setAttribute('aria-checked', String(theme === 'light'));
    toggle.setAttribute('aria-label', theme === 'light' ? labels.toDark : labels.toLight);
    toggle.setAttribute('title', labels.label);
    syncThemeColor(theme);

    if (notify) {
      window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
    }
  };

  const commit = (theme) => {
    const next = theme === 'light' ? 'light' : 'dark';
    if (next === currentTheme()) return;

    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* Armazenamento indisponível: a troca funciona só para esta visita. */
    }

    const startViewTransition =
      typeof document.startViewTransition === 'function'
        ? document.startViewTransition.bind(document)
        : null;

    if (startViewTransition && !prefersReducedMotion()) {
      const rect = toggle.getBoundingClientRect();
      root.style.setProperty('--reveal-x', `${rect.left + rect.width / 2}px`);
      root.style.setProperty('--reveal-y', `${rect.top + rect.height / 2}px`);

      const transition = startViewTransition(() => apply(next));
      transition.finished?.finally?.(() => {
        root.style.removeProperty('--reveal-x');
        root.style.removeProperty('--reveal-y');
      });
      return;
    }

    root.classList.add('theme-anim');
    apply(next);
    window.setTimeout(() => root.classList.remove('theme-anim'), 520);
  };

  // Sincroniza o estado inicial (aria, label, cor da barra do navegador).
  apply(currentTheme(), { notify: false });

  // Idioma trocado: só os rótulos mudam, o tema continua o mesmo.
  window.addEventListener('langchange', () => apply(currentTheme(), { notify: false }));

  toggle.addEventListener('click', () => {
    commit(currentTheme() === 'light' ? 'dark' : 'light');
  });

  // Se o visitante nunca escolheu, o site segue o sistema em tempo real.
  const systemQuery = window.matchMedia('(prefers-color-scheme: light)');
  systemQuery.addEventListener?.('change', (event) => {
    if (storedTheme()) return;
    commit(event.matches ? 'light' : 'dark');
  });
}
