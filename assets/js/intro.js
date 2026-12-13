/* ============================================================
   Pré-abertura cyberpunk — boot screen.
   Roda a sequência de inicialização e, ao final, libera o site:
   remove o overlay, destrava o scroll e dispara "intro:exit"
   para o main.js montar o portfólio por trás.
   ============================================================ */

const SHOW_EVERY_VISIT = true; // false → mostra só uma vez por sessão
const SESSION_KEY = 'mahimahi:intro-seen';

const BOOT_LINES = [
  { text: 'INICIANDO SEQUÊNCIA DE ACESSO' },
  { text: 'MÓDULOS DE SUPORTE [N1/N2]', ok: true },
  { text: 'MONTANDO SETOR DE DADOS', ok: true },
  { text: 'NODES: PROCON-SP ▸ MERCADO LIVRE', ok: true },
  { text: 'INJETANDO CAFEÍNA NO STACK', ok: true },
  { text: 'BYPASSANDO MODO POUPANÇA', ok: true },
  { text: 'DECODIFICANDO PORTFÓLIO', ok: true }
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const random = (min, max) => min + Math.random() * (max - min);
const pad = (value) => String(value).padStart(2, '0');

function startClock(host) {
  const tick = () => {
    const now = new Date();
    host.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  };
  tick();
  return window.setInterval(tick, 1000);
}

function startProgress(elements, state) {
  const total = BOOT_LINES.reduce((sum, line) => sum + line.text.length, 0);

  const update = () => {
    if (state.granted) return;
    const raw = state.typed / Math.max(total, 1);
    const value = Math.max(1, Math.min(97, Math.round(raw * 94 + random(-1.5, 1.5))));
    elements.pct.textContent = `${String(value).padStart(3, '0')}%`;
    elements.bar.style.setProperty('--p', `${value}%`);
  };

  update();
  return window.setInterval(update, 90);
}

function makeLine() {
  const line = document.createElement('span');
  line.className = 'intro__line';

  const prompt = document.createElement('span');
  prompt.className = 'intro__prompt';
  prompt.textContent = '>';
  line.append(prompt);

  const text = document.createElement('span');
  text.className = 'intro__line-text';
  line.append(text);

  return { line, text };
}

function exit(overlay, elements, state) {
  if (state.exiting) return;
  state.exiting = true;

  window.clearInterval(state.clockTimer);
  window.clearInterval(state.progressTimer);
  document.removeEventListener('keydown', state.keyHandler);

  document.documentElement.classList.remove('is-intro');
  window.dispatchEvent(new CustomEvent('intro:exit'));

  const finish = () => {
    overlay.remove();
    document.querySelector('.skip-link')?.focus({ preventScroll: true });
  };

  overlay.classList.add('is-exiting');

  if (state.reduced) {
    finish();
    return;
  }

  overlay.addEventListener('animationend', finish, { once: true });
  window.setTimeout(finish, 1400); // rede de segurança
}

function grant(overlay, elements, state) {
  if (state.granted || state.exiting) return;
  state.granted = true;
  overlay.classList.add('is-granted');

  // Qualquer cursor de digitação pendurado some quando o boot é pulado.
  overlay.querySelectorAll('.intro__cursor').forEach((node) => node.remove());

  const { line, text } = makeLine();
  text.textContent = 'SISTEMA PRONTO — ACESSO LIBERADO';
  elements.term.append(line);

  elements.skip.hidden = true;
  elements.granted.hidden = false;
  elements.enter.hidden = false;
  elements.status.textContent = 'SISTEMA PRONTO — AGUARDANDO ACESSO';
  elements.pct.textContent = '100%';
  elements.bar.style.setProperty('--p', '100%');
  elements.enter.focus({ preventScroll: true });
}

async function playBoot(elements, state) {
  for (const item of BOOT_LINES) {
    if (state.granted || state.exiting) return;

    const { line, text } = makeLine();

    const ok = document.createElement('span');
    ok.className = 'intro__ok';

    if (item.ok) {
      const fill = document.createElement('span');
      fill.className = 'intro__fill';
      fill.setAttribute('aria-hidden', 'true');
      line.append(fill, ok);
    }

    elements.term.append(line);
    elements.status.textContent = `${item.text}...`;

    const cursor = document.createElement('span');
    cursor.className = 'intro__cursor';
    cursor.setAttribute('aria-hidden', 'true');
    text.after(cursor);

    if (state.reduced) {
      text.textContent = item.text;
      state.typed += item.text.length;
    } else {
      for (const char of item.text) {
        if (state.granted || state.exiting) return;
        text.textContent += char;
        state.typed += 1;
        await wait(random(8, 17));
      }
    }

    cursor.remove();
    if (item.ok) ok.textContent = '[ OK ]';
    if (!state.reduced) await wait(random(60, 150));
  }
}

function wire(overlay, elements, state) {
  elements.skip.addEventListener('click', () => exit(overlay, elements, state));
  elements.enter.addEventListener('click', () => exit(overlay, elements, state));

  // Clique fora dos botões: durante o boot adianta para o fim; depois, entra.
  overlay.addEventListener('click', (event) => {
    if (event.target.closest('button')) return;
    if (state.granted) exit(overlay, elements, state);
    else grant(overlay, elements, state);
  });

  // Mantém o foco dentro do overlay enquanto ele existir.
  overlay.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const focusables = [...overlay.querySelectorAll('button:not([hidden])')];
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  state.keyHandler = (event) => {
    if (state.exiting) return;
    if (event.key === 'Escape') {
      exit(overlay, elements, state);
      return;
    }
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (state.granted) exit(overlay, elements, state);
    else grant(overlay, elements, state);
  };
  document.addEventListener('keydown', state.keyHandler);
}

(function init() {
  try {
    const overlay = document.querySelector('[data-intro]');
    if (!overlay) return;

    if (!SHOW_EVERY_VISIT) {
      try {
        if (sessionStorage.getItem(SESSION_KEY)) {
          document.documentElement.classList.remove('is-intro');
          window.dispatchEvent(new CustomEvent('intro:exit'));
          overlay.remove();
          return;
        }
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // storage indisponível: mostra a intro mesmo assim
      }
    }

    overlay.dataset.state = 'boot';

    const elements = {
      term: overlay.querySelector('[data-intro-term]'),
      status: overlay.querySelector('[data-intro-status]'),
      pct: overlay.querySelector('[data-intro-pct]'),
      bar: overlay.querySelector('[data-intro-bar]'),
      granted: overlay.querySelector('[data-intro-granted]'),
      enter: overlay.querySelector('[data-intro-enter]'),
      skip: overlay.querySelector('[data-intro-skip]')
    };

    if (Object.values(elements).some((node) => !node)) {
      throw new Error('Nós essenciais da intro ausentes');
    }

    const state = {
      typed: 0,
      granted: false,
      exiting: false,
      reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      clockTimer: 0,
      progressTimer: 0,
      keyHandler: null
    };

    state.clockTimer = startClock(overlay.querySelector('[data-intro-clock]'));
    state.progressTimer = startProgress(elements, state);
    wire(overlay, elements, state);
    overlay.focus({ preventScroll: true });

    playBoot(elements, state).then(() => {
      if (!state.exiting) grant(overlay, elements, state);
    });
  } catch (error) {
    // A pré-abertura nunca pode travar o site.
    console.error('Falha na pré-abertura:', error);
    document.querySelector('[data-intro]')?.remove();
    document.documentElement.classList.remove('is-intro');
    window.dispatchEvent(new CustomEvent('intro:exit'));
  }
})();
