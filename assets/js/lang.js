/* Troca de idioma PT-BR ⇄ EN, no mesmo espírito "orgânico" do tema:
   1. Português é o padrão e nunca muda; a escolha do visitante fica salva.
   2. A nova versão se revela em círculo a partir do seletor PT | EN
      (View Transitions API); sem suporte, a troca é instantânea.
   3. Os rótulos estáticos (skip link, navegação etc.) vêm do dicionário i18n. */

import { ui } from './i18n.js';

const STORAGE_KEY = 'portifolio-lang';

export const getLang = () => (document.documentElement.lang === 'en' ? 'en' : 'pt');

const storedLang = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Textos estáticos marcados com data-i18n / data-i18n-aria no index.html. */
function applyStaticStrings(lang) {
  const dict = ui(lang);

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    node.textContent = dict[node.dataset.i18n] ?? '';
  });

  document.querySelectorAll('[data-i18n-aria]').forEach((node) => {
    node.setAttribute('aria-label', dict[node.dataset.i18nAria] ?? '');
  });
}

export function setupLangSwitch({ onSwitch } = {}) {
  const root = document.documentElement;
  const control = document.querySelector('.lang-switch');
  const buttons = {
    pt: document.querySelector('[data-lang-pt]'),
    en: document.querySelector('[data-lang-en]')
  };
  if (!control || !buttons.pt || !buttons.en) return;

  const apply = (lang, { notify = true } = {}) => {
    root.lang = lang === 'en' ? 'en' : 'pt-BR';
    root.dataset.lang = lang;
    buttons.pt.setAttribute('aria-pressed', String(lang === 'pt'));
    buttons.en.setAttribute('aria-pressed', String(lang === 'en'));
    applyStaticStrings(lang);

    if (notify) {
      window.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
    }
  };

  const commit = (lang) => {
    const next = lang === 'en' ? 'en' : 'pt';
    if (next === getLang()) return;

    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* Armazenamento indisponível: vale só para esta visita. */
    }

    const swap = () => {
      onSwitch?.(next);
      apply(next);
    };

    const startViewTransition =
      typeof document.startViewTransition === 'function'
        ? document.startViewTransition.bind(document)
        : null;

    if (startViewTransition && !prefersReducedMotion()) {
      const rect = control.getBoundingClientRect();
      root.style.setProperty('--reveal-x', `${rect.left + rect.width / 2}px`);
      root.style.setProperty('--reveal-y', `${rect.top + rect.height / 2}px`);

      const transition = startViewTransition(swap);
      transition.finished?.finally?.(() => {
        root.style.removeProperty('--reveal-x');
        root.style.removeProperty('--reveal-y');
      });
      return;
    }

    swap();
  };

  buttons.pt.addEventListener('click', () => commit('pt'));
  buttons.en.addEventListener('click', () => commit('en'));

  // Sincroniza o estado inicial (aria-pressed, rótulos estáticos).
  apply(getLang(), { notify: false });
}
