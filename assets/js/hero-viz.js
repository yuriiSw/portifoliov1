/* Gráfico do hero: registros soltos (âmbar) se organizam em colunas (azul).
   O cursor bagunça o que estiver por perto e tudo volta para o lugar.
   É ilustrativo: não representa dados reais, por isso não tem eixos nem valores.
   As cores vêm dos tokens CSS (--viz-*): o gráfico acompanha o tema claro/escuro. */

const COLUMNS = [3, 4, 3, 5, 6, 5, 7, 8, 7, 9, 10, 9, 11, 13];
const ROWS = Math.max(...COLUMNS);

function readColor(token, fallback) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  const parts = raw.split(/\s+/).map(Number);
  return parts.length === 3 && parts.every(Number.isFinite) ? parts : fallback;
}

let LOOSE = readColor('--viz-loose', [255, 176, 64]);
let SORTED = readColor('--viz-sorted', [41, 151, 255]);
let PEAK = readColor('--viz-peak', [178, 217, 255]);

const mix = (from, to, t) => from.map((value, i) => Math.round(value + (to[i] - value) * t));

/* Estado compartilhado entre montagens: a troca de idioma recria o canvas
   e o setup roda de novo — os listeners antigos precisam sair de cena. */
let previousThemeListener = null;
let activeResizeObserver = null;
let resizeFallbackBound = false;

export function setupHeroViz() {
  const canvas = document.querySelector('[data-hero-viz]');
  const context = canvas?.getContext('2d');
  if (!canvas || !context) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dots = COLUMNS.flatMap((height, column) => Array.from({ length: height }, (_, row) => ({
    column,
    row,
    peak: row === height - 1,
    seedX: Math.random(),
    seedY: Math.random(),
    delay: 450 + column * 85 + row * 18 + Math.random() * 160,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    tx: 0,
    ty: 0
  })));

  let width = 0;
  let height = 0;
  let size = 0;
  let frame = 0;
  let startedAt = null;
  let seen = !('IntersectionObserver' in window);
  let pointer = null;

  const layout = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;

    const first = width === 0;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const stepX = width / COLUMNS.length;
    const stepY = height / ROWS;
    size = Math.max(3, Math.min(stepX, stepY) - 4);

    dots.forEach((dot) => {
      dot.tx = dot.column * stepX + (stepX - size) / 2;
      dot.ty = height - (dot.row + 1) * stepY + (stepY - size) / 2;

      if (reduced) {
        dot.x = dot.tx;
        dot.y = dot.ty;
      } else if (first) {
        dot.x = dot.seedX * (width - size);
        dot.y = dot.seedY * (height - size);
      }
    });
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);

    dots.forEach((dot) => {
      const distance = Math.hypot(dot.tx - dot.x, dot.ty - dot.y);
      const order = 1 - Math.min(distance / 60, 1);
      const [r, g, b] = mix(LOOSE, dot.peak ? PEAK : SORTED, order);
      const alpha = dot.peak ? 1 : 0.42 + (dot.row / ROWS) * 0.5;

      context.fillStyle = `rgba(${r}, ${g}, ${b}, ${order > 0.5 ? alpha : 0.8})`;
      context.beginPath();
      if (context.roundRect) context.roundRect(dot.x, dot.y, size, size, size * 0.24);
      else context.rect(dot.x, dot.y, size, size);
      context.fill();
    });
  };

  const tick = (now) => {
    frame = 0;
    startedAt ??= now;
    let moving = false;

    dots.forEach((dot) => {
      if (now - startedAt < dot.delay) {
        moving = true;
        return;
      }

      dot.vx = (dot.vx + (dot.tx - dot.x) * 0.045) * 0.8;
      dot.vy = (dot.vy + (dot.ty - dot.y) * 0.045) * 0.8;

      if (pointer) {
        const dx = dot.x + size / 2 - pointer.x;
        const dy = dot.y + size / 2 - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance < 64) {
          const force = (1 - distance / 64) * 4.2;
          dot.vx += (dx / distance) * force;
          dot.vy += (dy / distance) * force;
        }
      }

      dot.x += dot.vx;
      dot.y += dot.vy;

      if (Math.abs(dot.vx) + Math.abs(dot.vy) > 0.03 || Math.abs(dot.tx - dot.x) + Math.abs(dot.ty - dot.y) > 0.3) {
        moving = true;
      }
    });

    draw();
    if (moving || pointer) frame = window.requestAnimationFrame(tick);
  };

  const wake = () => {
    if (seen && !frame && !reduced) frame = window.requestAnimationFrame(tick);
  };

  const track = (event) => {
    const box = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
    wake();
  };

  const release = () => {
    pointer = null;
    wake();
  };

  if (!reduced) {
    canvas.addEventListener('pointermove', track, { passive: true });
    canvas.addEventListener('pointerdown', track, { passive: true });
    canvas.addEventListener('pointerleave', release);
    canvas.addEventListener('pointercancel', release);
  }

  const refresh = () => {
    layout();
    draw();
    wake();
  };

  // Tema trocado: relê os tokens e repinta com as novas cores.
  previousThemeListener?.();
  const onThemeChange = () => {
    LOOSE = readColor('--viz-loose', LOOSE);
    SORTED = readColor('--viz-sorted', SORTED);
    PEAK = readColor('--viz-peak', PEAK);
    refresh();
  };
  window.addEventListener('themechange', onThemeChange);
  previousThemeListener = () => window.removeEventListener('themechange', onThemeChange);

  activeResizeObserver?.disconnect();
  if ('ResizeObserver' in window) {
    activeResizeObserver = new ResizeObserver(refresh);
    activeResizeObserver.observe(canvas);
  } else if (!resizeFallbackBound) {
    resizeFallbackBound = true;
    window.addEventListener('resize', refresh, { passive: true });
  }
  refresh();

  // A montagem só começa quando o gráfico aparece (no celular ele fica abaixo da dobra).
  if (!seen) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen = true;
      observer.disconnect();
      wake();
    }, { threshold: 0.6 });
    observer.observe(canvas);
  }
}
