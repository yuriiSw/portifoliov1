import { ui } from './i18n.js';

const SELECTORS = {
  notice: '[data-load-notice]',
  brand: '[data-brand]',
  desktopLinks: '[data-nav-links]',
  mobileLinks: '[data-mobile-links]',
  mobileFooter: '[data-mobile-footer]',
  hero: '[data-hero]',
  heroContent: '[data-hero-content]',
  techSection: '[data-tech-section]',
  techTrack: '[data-tech-track]',
  projectsSection: '[data-projects-section]',
  projectsGrid: '[data-projects-grid]',
  aboutSection: '[data-about-section]',
  aboutMedia: '[data-about-media]',
  aboutContent: '[data-about-content]',
  experienceSection: '[data-experience-section]',
  experienceList: '[data-experience-list]',
  contactSection: '[data-contact-section]',
  contactContent: '[data-contact-content]',
  footer: '[data-footer]',
  footerContent: '[data-footer-content]'
};

function navItems() {
  const labels = ui().nav;
  return [
    { label: labels.projects, url: '#projetos' },
    { label: labels.about, url: '#sobre' },
    { label: labels.experience, url: '#experiencia' },
    { label: labels.contact, url: '#contato', cta: true }
  ];
}

const ICONS = {
  github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.87c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0 1 12 6.82c.85 0 1.7.12 2.5.34 1.9-1.29 2.74-1.02 2.74-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.77c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.5 8.25H3.25V21H6.5V8.25ZM4.88 3A1.88 1.88 0 1 0 4.9 6.75 1.88 1.88 0 0 0 4.88 3ZM21 13.69c0-3.84-2.05-5.63-4.78-5.63-2.2 0-3.19 1.21-3.74 2.06V8.25H9.23V21h3.25v-6.32c0-1.67.32-3.29 2.39-3.29 2.04 0 2.06 1.91 2.06 3.4V21H21v-7.31Z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M3.5 5.5h17v13h-17zM4 6l8 7 8-7"/></svg>',
  chevronLeft: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15 5 8 12l7 7"/></svg>',
  chevronRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="m9 5 7 7-7 7"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M7 17 17 7M8 7h9v9"/></svg>',
  devices: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="11" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7" d="M9 19h6M12 15.5V19"/></svg>',
  table: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path fill="none" stroke="currentColor" stroke-width="1.7" d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15M15 4.5v15"/></svg>',
  server: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4" width="17" height="6.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="3.5" y="13.5" width="17" height="6.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7" d="M7 7.25h.01M7 16.75h.01M10.5 7.25h6.5M10.5 16.75h6.5"/></svg>',
  headset: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7" d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="3.5" height="6" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="17.5" y="13" width="3.5" height="6" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7" d="M19.25 19a3.25 3.25 0 0 1-3.25 3.25h-2.25"/></svg>'
};

function query(selector) {
  return document.querySelector(selector);
}

function element(tag, options = {}) {
  const node = document.createElement(tag);

  if (options.className) node.className = options.className;
  if (options.text !== undefined) node.textContent = options.text;

  Object.entries(options.attributes ?? {}).forEach(([name, value]) => {
    if (value !== undefined && value !== null) {
      node.setAttribute(name, String(value));
    }
  });

  return node;
}

function icon(name) {
  const template = document.createElement('template');
  template.innerHTML = ICONS[name] ?? ICONS.arrow;
  return template.content.firstElementChild;
}

function isExternalUrl(url) {
  return /^https?:\/\//i.test(url);
}

function configureLink(link, url) {
  link.href = url;

  if (isExternalUrl(url)) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }

  return link;
}

function setMeta(selector, value) {
  const node = document.querySelector(selector);
  if (node && value) node.setAttribute('content', value);
}

function absoluteUrl(path, base) {
  try {
    return new URL(path, base).href;
  } catch {
    return path;
  }
}

function renderMeta({ meta, person }) {
  clearGeneratedMeta();
  document.documentElement.lang = meta.locale || 'pt-BR';
  document.documentElement.dataset.lang = String(meta.locale).toLowerCase().startsWith('en') ? 'en' : 'pt';
  document.title = meta.siteTitle;

  setMeta('meta[name="description"]', meta.siteDescription);
  setMeta('meta[property="og:title"]', meta.siteTitle);
  setMeta('meta[property="og:description"]', meta.siteDescription);
  setMeta('meta[property="og:url"]', meta.url);
  setMeta('meta[property="og:image"]', absoluteUrl(meta.ogImage, meta.url));
  setMeta('meta[property="og:locale"]', (meta.locale || 'pt-BR').replace('-', '_'));
  setMeta('meta[name="twitter:title"]', meta.siteTitle);
  setMeta('meta[name="twitter:description"]', meta.siteDescription);
  setMeta('meta[name="twitter:image"]', absoluteUrl(meta.ogImage, meta.url));

  // Cor da barra do navegador por tema: o theme.js lê esses data-* na troca.
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    const themeColors = meta.themeColors ?? {};
    themeMeta.dataset.themeDark = themeColors.dark || '#010409';
    themeMeta.dataset.themeLight = themeColors.light || '#f6f8fb';
    const currentTheme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    themeMeta.setAttribute('content', currentTheme === 'light' ? themeMeta.dataset.themeLight : themeMeta.dataset.themeDark);
  }

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical && meta.url) canonical.href = meta.url;

  if (meta.keywords?.length) {
    const keywords = element('meta', { attributes: { name: 'keywords', content: meta.keywords.join(', '), 'data-generated': '' } });
    document.head.append(keywords);
  }

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        name: person.name,
        jobTitle: person.role,
        url: meta.url,
        email: `mailto:${person.email}`,
        address: { '@type': 'PostalAddress', addressLocality: person.location },
        sameAs: person.socials.filter((item) => isExternalUrl(item.url)).map((item) => item.url)
      },
      {
        '@type': 'WebSite',
        name: meta.siteTitle,
        description: meta.siteDescription,
        url: meta.url,
        inLanguage: meta.locale
      }
    ]
  };
  const script = element('script', { attributes: { type: 'application/ld+json', 'data-generated': '' } });
  script.textContent = JSON.stringify(structuredData);
  document.head.append(script);
}

function clearGeneratedMeta() {
  // Re-render por troca de idioma: remove o que a renderização anterior injetou.
  document.querySelectorAll('meta[data-generated], script[data-generated]').forEach((node) => node.remove());
}

function createNavItem(item, extraClass = '') {
  const classes = ['nav__link', item.cta ? 'nav__cta' : '', extraClass].filter(Boolean).join(' ');
  const link = element('a', {
    className: classes,
    text: item.label,
    attributes: { href: item.url, 'data-nav-link': item.url.startsWith('#') ? item.url.slice(1) : undefined }
  });
  const wrapper = element('li', { className: 'nav__item' });
  wrapper.append(configureLink(link, item.url));
  return wrapper;
}

function renderMobileFooter(person) {
  const footer = query(SELECTORS.mobileFooter);
  if (!footer) return;

  const nodes = [];

  if (person.email) {
    nodes.push(configureLink(
      element('a', { className: 'mobile-menu__mail', text: person.email }),
      `mailto:${person.email}`
    ));
  }

  const socials = element('div', { className: 'mobile-menu__socials' });
  person.socials
    .filter((item) => item.icon !== 'mail' && isExternalUrl(item.url))
    .forEach((item) => {
      socials.append(configureLink(
        element('a', { className: 'mobile-menu__social', text: item.label }),
        item.url
      ));
    });

  if (socials.childElementCount) nodes.push(socials);

  footer.replaceChildren(...nodes);
}

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function renderNavigation({ person }) {
  const brand = query(SELECTORS.brand);
  const mark = element('span', {
    className: 'nav__mark',
    text: initials(person.name),
    attributes: { 'aria-hidden': 'true' }
  });
  const name = element('span', { className: 'nav__name', text: person.name });
  const role = element('span', { className: 'nav__role', text: person.role });
  brand.replaceChildren(mark, name, role);

  const items = navItems();
  if (person.resumeUrl) items.push({ label: ui().resume, url: person.resumeUrl, resume: true });

  const desktop = query(SELECTORS.desktopLinks);
  const mobile = query(SELECTORS.mobileLinks);
  desktop.replaceChildren(...items.map((item) => createNavItem(item, item.resume ? 'nav__resume' : '')));
  mobile.replaceChildren(...items.map((item) => createNavItem(item, item.resume ? 'nav__resume' : '')));

  // Cápsula deslizante da navegação (o destaque deixou de ser uma linha).
  desktop.prepend(element('li', {
    className: 'nav__indicator',
    attributes: { 'aria-hidden': 'true', 'data-nav-indicator': '' }
  }));

  const github = person.socials.find((item) => item.icon === 'github' && isExternalUrl(item.url));
  if (github) {
    const link = element('a', {
      className: 'nav__icon',
      attributes: { 'aria-label': ui().githubAria, title: 'GitHub' }
    });
    link.append(icon('github'));
    const iconItem = element('li', { className: 'nav__item' });
    iconItem.append(configureLink(link, github.url));
    desktop.append(iconItem);
  }

  renderMobileFooter(person);
}

function createButton(data, modifier) {
  return configureLink(element('a', { className: `button ${modifier}`, text: data.label }), data.url);
}

function createHeroViz() {
  const strings = ui().viz;
  const figure = element('figure', { className: 'hero__viz', attributes: { 'data-reveal': '' } });
  const canvas = element('canvas', {
    attributes: {
      'data-hero-viz': '',
      role: 'img',
      'aria-label': strings.aria
    }
  });
  const caption = element('figcaption');
  const key = element('span', { className: 'hero__viz-key' });
  key.append(element('span', { text: strings.loose }), element('span', { text: strings.sorted }));
  caption.append(key, element('span', { text: strings.hint }));
  figure.append(canvas, caption);
  return figure;
}

function renderHero(hero, person) {
  const section = query(SELECTORS.hero);
  const content = query(SELECTORS.heroContent);

  const status = element('p', { className: 'hero__status', attributes: { 'data-reveal': '' } });
  if (person?.availability) {
    status.append(
      element('span', { className: 'hero__status-dot', attributes: { 'aria-hidden': 'true' } }),
      element('span', { text: person.availability })
    );
    if (person.location) {
      status.append(
        element('span', { className: 'hero__status-sep', text: '·', attributes: { 'aria-hidden': 'true' } }),
        element('span', { className: 'hero__status-place', text: person.location })
      );
    }
  }

  const eyebrow = element('p', { className: 'hero__eyebrow', text: hero.eyebrow, attributes: { 'data-reveal': '' } });
  const heading = element('h1', { attributes: { id: 'hero-title', 'data-reveal': '' } });

  hero.headline.split('\n').forEach((line, index, lines) => {
    heading.append(document.createTextNode(line));
    if (index < lines.length - 1) heading.append(element('br'));
  });

  const subheadline = element('p', {
    className: 'hero__subheadline',
    text: hero.subheadline,
    attributes: { 'data-reveal': '' }
  });
  const actions = element('div', { className: 'hero__actions', attributes: { 'data-reveal': '' } });
  actions.append(createButton(hero.primaryCta, 'button--primary'));
  actions.append(createButton(hero.secondaryCta, 'button--ghost'));

  const stats = element('dl', { className: 'hero__stats', attributes: { 'data-reveal': '' } });
  (hero.highlights ?? []).forEach((item) => {
    const group = element('div', { className: 'hero__stat' });
    const value = element('dt', { className: 'hero__stat-value' });

    if (item.icon && ICONS[item.icon]) {
      const badge = element('span', {
        className: 'hero__stat-icon',
        attributes: { 'aria-hidden': 'true' }
      });
      badge.append(icon(item.icon));
      value.append(badge);
    }

    value.append(document.createTextNode(item.value));
    group.append(
      value,
      element('dd', { className: 'hero__stat-label', text: item.label })
    );
    stats.append(group);
  });

  const top = element('div', { className: 'hero__top' });
  if (person?.availability) top.append(status);
  top.append(eyebrow);

  const intro = element('div');
  intro.append(subheadline, actions);
  const viz = createHeroViz();
  const body = element('div', { className: 'hero__body' });
  body.append(intro, viz);

  const nodes = [top, heading, body];
  if (stats.childElementCount) nodes.push(stats);

  // Cascata de entrada por elemento, em vez de depender da posição no DOM.
  [status, eyebrow, heading, subheadline, actions, viz, stats]
    .forEach((node, index) => node.style.setProperty('--reveal-delay', `${60 + index * 70}ms`));

  content.replaceChildren(...nodes);
  section.hidden = false;
}

function createTechGroup(items, hidden = false) {
  const group = element('div', { className: 'tech-strip__group', attributes: hidden ? { 'aria-hidden': 'true' } : {} });
  items.forEach((item) => group.append(element('span', { className: 'tech-strip__item', text: item })));
  return group;
}

function renderTech(items) {
  if (!items?.length) return;
  const section = query(SELECTORS.techSection);
  query(SELECTORS.techTrack).replaceChildren(createTechGroup(items), createTechGroup(items, true));
  section.hidden = false;
}

function createProjectLink(label, url, stretched = false) {
  const attributes = {};
  if (isExternalUrl(url)) attributes['aria-label'] = `${label} (${ui().newTab})`;

  const link = element('a', {
    className: `project-card__link${stretched ? ' project-card__stretched-link' : ''}`,
    text: label,
    attributes
  });
  link.append(document.createTextNode(' ↗'));
  return configureLink(link, url);
}

function projectImageAttributes(project) {
  // Dimensões vêm do JSON: proporções diferentes não geram salto de layout.
  const width = project.imageWidth ?? 1586;
  const height = project.imageHeight ?? 992;

  const attributes = {
    src: project.image,
    alt: project.alt,
    width: String(width),
    height: String(height),
    loading: 'lazy',
    decoding: 'async',
    sizes: project.featured
      ? '(max-width: 760px) 92vw, (max-width: 1240px) 86vw, 1080px'
      : '(max-width: 760px) 92vw, (max-width: 1240px) 44vw, 520px'
  };

  if (project.imageSmall) {
    attributes.srcset = `${project.imageSmall} 800w, ${project.image} ${width}w`;
  }

  return attributes;
}

function fillSectionHeading(container, meta, fallbackTitle, headingId) {
  if (!container) return;

  const kicker = meta?.kicker;
  const title = meta?.heading || fallbackTitle;
  const nodes = [];
  if (kicker) nodes.push(element('p', { className: 'section-kicker', text: kicker }));
  nodes.push(element('h2', { text: title, attributes: { id: headingId } }));
  container.replaceChildren(...nodes);
}

function createProjectCard(project, index) {
  const card = element('article', {
    className: `project-card${project.featured ? ' project-card--featured' : ''}`,
    attributes: { 'data-reveal': '' }
  });
  card.style.setProperty('--reveal-delay', `${index * 60}ms`);

  const media = element('div', { className: 'project-card__media' });
  media.append(element('img', { attributes: projectImageAttributes(project) }));
  media.append(element('span', {
    className: 'project-card__num',
    text: String(index + 1).padStart(2, '0'),
    attributes: { 'aria-hidden': 'true' }
  }));

  const body = element('div', { className: 'project-card__body' });
  const meta = element('div', { className: 'project-card__meta' });
  meta.append(element('span', { className: 'project-card__type', text: project.kind || 'Projeto' }));
  if (project.role) meta.append(element('span', { className: 'project-card__role', text: project.role }));
  if (project.year) meta.append(element('span', { className: 'project-card__year', text: project.year }));

  body.append(meta, element('h3', { text: project.title }));
  body.append(element('p', { className: 'project-card__summary', text: project.summary }));

  const tags = element('ul', { className: 'project-card__tags', attributes: { 'aria-label': ui().tagsAria } });
  project.tags.forEach((tag) => tags.append(element('li', { className: 'project-card__tag', text: tag })));
  body.append(tags);

  const links = [];
  if (project.liveUrl) links.push(createProjectLink(ui().live, project.liveUrl, true));
  if (project.codeUrl) links.push(createProjectLink(ui().code, project.codeUrl, !project.liveUrl));
  if (links.length) {
    const linksContainer = element('div', { className: 'project-card__links' });
    linksContainer.append(...links);
    body.append(linksContainer);
  }

  card.append(media, body);
  return card;
}

function renderProjects(projects, sectionMeta) {
  if (!projects?.length) return;
  const section = query(SELECTORS.projectsSection);
  fillSectionHeading(section.querySelector('.section-heading'), sectionMeta, 'Projetos selecionados', 'projects-heading');
  const sorted = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured));
  query(SELECTORS.projectsGrid).replaceChildren(...sorted.map(createProjectCard));
  section.hidden = false;
}

function renderGallery(items, media) {
  const total = items.length;
  const gallery = element('div', { className: 'gallery', attributes: { 'data-gallery': '' } });
  const track = element('div', { className: 'gallery__track' });

  items.forEach((item, index) => {
    const slide = element('div', {
      className: `gallery__slide${index === 0 ? ' is-active' : ''}`
    });
    slide.append(element('img', {
      attributes: {
        src: item.src,
        alt: item.alt,
        width: '1200',
        height: '1500',
        loading: index === 0 ? 'eager' : 'lazy',
        decoding: 'async'
      }
    }));
    track.append(slide);
  });

  const galleryStrings = ui().gallery;

  const prev = element('button', {
    className: 'gallery__btn gallery__btn--prev',
    attributes: { type: 'button', 'aria-label': galleryStrings.prev, 'data-gallery-prev': '' }
  });
  prev.append(icon('chevronLeft'));

  const next = element('button', {
    className: 'gallery__btn gallery__btn--next',
    attributes: { type: 'button', 'aria-label': galleryStrings.next, 'data-gallery-next': '' }
  });
  next.append(icon('chevronRight'));

  const dots = element('div', {
    className: 'gallery__dots',
    attributes: { role: 'group', 'aria-label': galleryStrings.choose }
  });

  items.forEach((item, index) => {
    dots.append(element('button', {
      className: `gallery__dot${index === 0 ? ' is-active' : ''}`,
      attributes: {
        type: 'button',
        'aria-label': galleryStrings.photo(index + 1, total),
        'aria-current': index === 0 ? 'true' : undefined,
        'data-gallery-dot': String(index)
      }
    }));
  });

  const count = element('p', {
    className: 'gallery__count',
    text: `01 / ${String(total).padStart(2, '0')}`,
    attributes: { 'data-gallery-count': '', 'aria-live': 'polite' }
  });

  gallery.append(track, prev, next, dots, count);
  media.replaceChildren(gallery);
}

function renderAbout(about, person) {
  const lead = about?.lead ?? about?.paragraphs ?? [];
  if (!lead.length && !about?.skillGroups?.length) return;

  const section = query(SELECTORS.aboutSection);
  const media = query(SELECTORS.aboutMedia);
  const content = query(SELECTORS.aboutContent);

  if (person.gallery?.length) {
    renderGallery(person.gallery, media);
  } else if (person.avatar) {
    media.replaceChildren(element('img', {
      attributes: {
        src: person.avatar,
        alt: ui().portrait(person.name),
        width: '1000',
        height: '1250',
        loading: 'lazy',
        decoding: 'async'
      }
    }));
  } else {
    media.hidden = true;
  }

  const heading = element('h2', { text: about.heading, attributes: { id: 'about-heading', 'data-reveal': '' } });
  const kicker = about.kicker
    ? element('p', { className: 'section-kicker', text: about.kicker, attributes: { 'data-reveal': '' } })
    : null;
  const copy = element('div', { className: 'about__copy', attributes: { 'data-reveal': '' } });

  lead.forEach((paragraph) => copy.append(element('p', { text: paragraph })));

  const more = about.details ?? [];
  if (more.length) {
    const details = element('details', { className: 'about__more' });
    const body = element('div', { className: 'about__more-body' });
    more.forEach((paragraph) => body.append(element('p', { text: paragraph })));
    details.append(
      element('summary', { className: 'about__more-summary', text: about.detailsLabel || 'Ler mais' }),
      body
    );
    copy.append(details);
  }

  (about.closing ?? []).forEach((paragraph) => {
    copy.append(element('p', { className: 'about__closing', text: paragraph }));
  });

  const groups = element('div', { className: 'skill-groups' });
  (about.skillGroups ?? []).forEach((group, index) => {
    const wrapper = element('div', { className: 'skill-group', attributes: { 'data-reveal': '' } });
    wrapper.style.setProperty('--reveal-delay', `${index * 60}ms`);
    const stacked = group.items.some((item) => item.length > 30);
    const items = element('ul', { className: `skill-group__items${stacked ? ' skill-group__items--stacked' : ''}` });
    group.items.forEach((item) => items.append(element('li', { text: item })));
    wrapper.append(element('h3', { text: group.title }), items);
    groups.append(wrapper);
  });

  content.replaceChildren(...[kicker, heading, copy, groups].filter(Boolean));
  section.hidden = false;
}

function createExperienceItem(item, index) {
  const entry = element('li', { className: 'timeline__item', attributes: { 'data-reveal': '' } });
  entry.style.setProperty('--reveal-delay', `${index * 60}ms`);
  const identity = element('div');
  identity.append(element('h3', { className: 'timeline__role', text: item.role }));

  const company = element('p', { className: 'timeline__company' });
  if (item.url) {
    company.append(configureLink(element('a', { text: item.company }), item.url));
  } else {
    company.textContent = item.company;
  }
  identity.append(company, element('p', { className: 'timeline__period', text: item.period }));

  // Uma frase por tópico: descrições longas ficam fáceis de escanear.
  const description = element('ul', { className: 'timeline__description' });
  item.description
    .split(/(?<=\.)\s+(?=\p{Lu})/u)
    .forEach((sentence) => description.append(element('li', { text: sentence })));

  entry.append(identity, description);
  return entry;
}

function renderExperience(items, sectionMeta) {
  if (!items?.length) return;
  const section = query(SELECTORS.experienceSection);
  fillSectionHeading(section.querySelector('.section-heading'), sectionMeta, 'Experiência', 'experience-heading');
  query(SELECTORS.experienceList).replaceChildren(...items.map(createExperienceItem));
  section.hidden = false;
}

function renderContact(contact, person) {
  if (!contact?.email) return;
  const section = query(SELECTORS.contactSection);
  const content = query(SELECTORS.contactContent);
  const heading = element('h2', { text: contact.heading, attributes: { id: 'contact-heading', 'data-reveal': '' } });
  const text = element('p', { className: 'contact__text', text: contact.text, attributes: { 'data-reveal': '' } });
  const email = configureLink(element('a', { className: 'contact__email', text: contact.email, attributes: { 'data-reveal': '' } }), `mailto:${contact.email}`);
  const socials = element('div', { className: 'social-links', attributes: { 'data-reveal': '' } });

  person.socials.filter((item) => item.icon !== 'mail').forEach((item) => {
    const link = configureLink(element('a', { className: 'social-link' }), item.url);
    link.append(icon(item.icon), element('span', { text: item.label }), icon('arrow'));
    socials.append(link);
  });

  const reach = element('div', { className: 'contact__reach' });
  reach.append(email, socials);
  const body = element('div', { className: 'contact__body' });
  body.append(text, reach);

  const kicker = contact.kicker
    ? element('p', { className: 'section-kicker', text: contact.kicker, attributes: { 'data-reveal': '' } })
    : null;
  content.replaceChildren(...[kicker, heading, body].filter(Boolean));
  section.hidden = false;
}

function renderFooter(footer) {
  const section = query(SELECTORS.footer);
  const content = query(SELECTORS.footerContent);
  const year = String(new Date().getFullYear());
  const meta = element('div', { className: 'footer__meta' });
  if (footer.note) meta.append(element('span', { text: footer.note }));
  meta.append(element('span', { text: footer.credit.replaceAll('{ano}', year) }));
  const top = element('a', { className: 'footer__top', text: ui().backToTop, attributes: { href: '#top' } });
  content.replaceChildren(meta, top);
  section.hidden = false;
}

export async function loadContent(file = 'content.json', { quiet = false } = {}) {
  const notice = query(SELECTORS.notice);

  try {
    const response = await fetch(`./data/${file}`, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    // A versão em inglês é opcional: só o conteúdo principal gera aviso.
    if (!quiet) {
      const localHint = window.location.protocol === 'file:'
        ? ui().loadFileHint
        : ui().loadFailed;
      notice.textContent = localHint;
      notice.hidden = false;
    }
    console.error('Content loading failed:', error);
    return null;
  }
}

export function renderPortfolio(content) {
  renderMeta(content);
  renderNavigation(content);
  renderHero(content.hero, content.person);
  renderTech(content.techMarquee);
  renderProjects(content.projects, content.sections?.projects);
  renderAbout(content.about, content.person);
  renderExperience(content.experience, content.sections?.experience);
  renderContact(content.contact, content.person);
  renderFooter(content.footer);
}
