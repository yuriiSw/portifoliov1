/* Textos de interface por idioma.
   pt-BR: idênticos ao que já existia — nada do português muda.
   en: tradução da interface estática (o conteúdo vem de data/content.en.json). */

export const UI = {
  pt: {
    skip: 'Ir para o conteúdo',
    navAria: 'Navegação principal',
    brandAria: 'Voltar ao início',
    langAria: 'Idioma',
    scrollCue: 'Ir para tecnologias',
    menuOpen: 'Abrir menu',
    menuClose: 'Fechar menu',
    themeAria: {
      label: 'Alternar tema claro/escuro',
      toDark: 'Mudar para tema escuro',
      toLight: 'Mudar para tema claro'
    },
    nav: {
      projects: 'Projetos',
      about: 'Sobre',
      experience: 'Experiência',
      contact: 'Contato'
    },
    resume: 'Currículo',
    newTab: 'abre em nova aba',
    githubAria: 'GitHub (abre em nova aba)',
    viz: {
      aria: 'Ilustração: pontos soltos se organizam em um gráfico de colunas crescente',
      loose: 'Solto',
      sorted: 'Resolvido',
      hint: 'Passe o cursor ou toque para bagunçar'
    },
    live: 'Ver site',
    code: 'Código',
    tagsAria: 'Tecnologias e temas',
    gallery: {
      prev: 'Foto anterior',
      next: 'Próxima foto',
      choose: 'Escolher foto',
      photo: (index, total) => `Foto ${index} de ${total}`
    },
    portrait: (name) => `Retrato de ${name}`,
    backToTop: 'Voltar ao topo ↑',
    loadFailed: 'Não foi possível carregar o conteúdo do portfólio.',
    loadFileHint: 'Abra o site por um servidor local para carregar data/content.json.'
  },

  en: {
    skip: 'Skip to content',
    navAria: 'Main navigation',
    brandAria: 'Back to top',
    langAria: 'Language',
    scrollCue: 'Go to technologies',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    themeAria: {
      label: 'Toggle light/dark theme',
      toDark: 'Switch to dark theme',
      toLight: 'Switch to light theme'
    },
    nav: {
      projects: 'Projects',
      about: 'About',
      experience: 'Experience',
      contact: 'Contact'
    },
    resume: 'Résumé',
    newTab: 'opens in a new tab',
    githubAria: 'GitHub (opens in a new tab)',
    viz: {
      aria: 'Illustration: loose dots organizing into a growing bar chart',
      loose: 'Loose',
      sorted: 'Resolved',
      hint: 'Move the cursor or tap to scatter'
    },
    live: 'View site',
    code: 'Code',
    tagsAria: 'Technologies and topics',
    gallery: {
      prev: 'Previous photo',
      next: 'Next photo',
      choose: 'Choose photo',
      photo: (index, total) => `Photo ${index} of ${total}`
    },
    portrait: (name) => `Portrait of ${name}`,
    backToTop: 'Back to top ↑',
    loadFailed: 'The portfolio content could not be loaded.',
    loadFileHint: 'Open the site through a local server to load data/content.json.'
  }
};

export function ui(lang) {
  const resolved = lang ?? (document.documentElement.lang === 'en' ? 'en' : 'pt');
  return UI[resolved] ?? UI.pt;
}
