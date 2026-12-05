/* Gráfico do hero: registros soltos (âmbar) se organizam em colunas (azul).
   Uma mão 2D acompanha o cursor e "pega" os quadradinhos próximos; ao se afastar,
   eles voltam ao lugar. Em telas de toque (sem mão), o toque empurra os pontos.
   É ilustrativo: não representa dados reais, por isso não tem eixos nem valores. */

const COLUMNS = [3, 4, 3, 5, 6, 5, 7, 8, 7, 9, 10, 9, 11, 13];
const ROWS = Math.max(...COLUMNS);
const LOOSE = [255, 176, 64];
const SORTED = [41, 151, 255];
const PEAK = [178, 217, 255];
const GRAB_RADIUS = 58;

const mix = (from, to, t) => from.map((value, i) => Math.round(value + (to[i] - value) * t));

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

/* Mão 2D estilizada, desenhada proceduralmente. A origem é a ponta dos dedos:
   é ali que os quadradinhos se agarram. O `grip` (0..1) fecha os dedos. */
function drawHand(ctx, p, t, grip) {
  const s = 52;
  ctx.save();
  ctx.translate(p.x, p.y);

  const bob = Math.sin(t * 1.5) * 1.4;
  const tilt = -0.06 + Math.sin(t * 0.8) * 0.04 - grip * 0.12;
  ctx.rotate(tilt);
  ctx.translate(0, bob);

  // Dedos finos e bem separados: sem brilho difuso, para a silhueta não virar um borrão.
  const fingerW = s * 0.14;
  const gap = s * 0.07;
  const step = fingerW + gap;
  const fingerH = s * 0.56 * (1 - grip * 0.22);
  const fingerXs = [-1.5, -0.5, 0.5, 1.5].map((v) => v * step);
  const palmW = s * 1.02;
  const palmH = s * 0.56;
  const palmTop = fingerH - s * 0.08;

  // Ao segurar, a mão ganha um leve tom âmbar (eco do "solto → resolvido").
  ctx.fillStyle = grip > 0.4
    ? 'rgba(255, 224, 178, 0.96)'
    : 'rgba(242, 246, 252, 0.96)';

  fingerXs.forEach((fx) => {
    roundRectPath(ctx, fx - fingerW / 2, 0, fingerW, fingerH + fingerW / 2, fingerW / 2);
    ctx.fill();
  });

  ctx.save();
  ctx.translate(-palmW / 2 - fingerW * 0.1, palmTop + s * 0.14);
  ctx.rotate(0.6);
  roundRectPath(ctx, -fingerW / 2, -s * 0.22, fingerW, s * 0.48, fingerW / 2);
  ctx.fill();
  ctx.restore();

  roundRectPath(ctx, -palmW / 2, palmTop, palmW, palmH, s * 0.24);
  ctx.fill();

  ctx.restore();
}

export function setupHeroViz() {
  const canvas = document.querySelector('[data-hero-viz]');
  const context = canvas?.getContext('2d');
  if (!canvas || !context) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  const dots = COLUMNS.flatMap((height, column) => Array.from({ length: height }, (_, row) => ({
    column,
    row,
    peak: row === height - 1,
    seedX: Math.random(),
    seedY: Math.random(),
    delay: 450 + column * 85 + row * 18 + Math.random() * 160,
    gx: (Math.random() - 0.5) * 26,
    gy: (Math.random() - 0.5) * 26,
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
  let time = 0;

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

    if (finePointer && pointer) {
      let held = 0;
      dots.forEach((dot) => {
        const dx = dot.x + size / 2 - pointer.x;
        const dy = dot.y + size / 2 - pointer.y;
        if (dx * dx + dy * dy < GRAB_RADIUS * GRAB_RADIUS) held += 1;
      });
      drawHand(context, pointer, time, Math.min(1, held / 6));
    }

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
    time = now;
    let moving = false;

    dots.forEach((dot) => {
      if (now - startedAt < dot.delay) {
        moving = true;
        return;
      }

      dot.vx = (dot.vx + (dot.tx - dot.x) * 0.045) * 0.8;
      dot.vy = (dot.vy + (dot.ty - dot.y) * 0.045) * 0.8;

      if (pointer) {
        const cx = dot.x + size / 2;
        const cy = dot.y + size / 2;
        const dx = cx - pointer.x;
        const dy = cy - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;

        if (finePointer && distance < GRAB_RADIUS) {
          const gx = pointer.x + dot.gx;
          const gy = pointer.y + dot.gy;
          dot.vx = (dot.vx + (gx - cx) * 0.17) * 0.62;
          dot.vy = (dot.vy + (gy - cy) * 0.17) * 0.62;
        } else if (!finePointer && distance < 52) {
          const force = (1 - distance / 52) * 3.4;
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

  if ('ResizeObserver' in window) new ResizeObserver(refresh).observe(canvas);
  else window.addEventListener('resize', refresh, { passive: true });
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
