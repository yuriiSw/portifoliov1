/* Fundo orgânico do site.
   Caminho principal: WebGL/GLSL — metaballs com domain warping (ruído FBM),
   movimento fluido e não-periódico calculado por pixel na GPU.
   Fallback: Canvas 2D com gradientes radiais, caso WebGL não esteja disponível.
   Sem assets nem dependências. */

const COLORS_2D = [
  [41, 151, 255],
  [24, 100, 220],
  [255, 176, 64],
  [178, 217, 255]
];

const VERT = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }';

const FRAG = `
precision mediump float;
uniform vec2 u_resolution;
uniform float u_time;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(11.3, 7.1);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 p = (uv - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0);
  float t = u_time * 0.05;

  // Domain warping: o ruído dobra o próprio espaço → fluxo orgânico
  vec2 q = vec2(fbm(p * 1.4 + t), fbm(p * 1.4 - t * 0.8 + 3.1));
  vec2 r = vec2(fbm(p * 1.4 + q * 1.5 + t * 0.5), fbm(p * 1.4 + q * 1.5 - t * 0.4 + 1.7));
  float f = fbm(p * 1.4 + r * 1.7);

  float m = smoothstep(0.32, 1.05, f);

  vec3 black = vec3(0.0);
  vec3 blue  = vec3(0.10, 0.34, 0.85);
  vec3 cyan  = vec3(0.42, 0.75, 1.00);
  vec3 amber = vec3(1.00, 0.69, 0.25);

  vec3 col = mix(black, blue, m * 0.45);
  col = mix(col, cyan, smoothstep(0.55, 0.95, f) * 0.28);
  col = mix(col, amber, smoothstep(0.72, 1.0, q.x * q.y) * 0.16);

  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
  return shader;
}

function tryWebGL(canvas, reduced) {
  const gl = canvas.getContext('webgl', {
    antialias: false,
    depth: false,
    stencil: false,
    alpha: false
  });
  if (!gl) return false;

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return false;

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
  gl.useProgram(program);

  // Triângulo grande que cobre todo o clip space (-1..1)
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  const attrib = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(attrib);
  gl.vertexAttribPointer(attrib, 2, gl.FLOAT, false, 0, 0);

  const uResolution = gl.getUniformLocation(program, 'u_resolution');
  const uTime = gl.getUniformLocation(program, 'u_time');

  let raf = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round((canvas.clientWidth || window.innerWidth) * dpr));
    const h = Math.max(1, Math.round((canvas.clientHeight || window.innerHeight) * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uResolution, w, h);
  };

  const render = (now) => {
    gl.uniform1f(uTime, now * 0.001);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const tick = (now) => {
    render(now);
    raf = requestAnimationFrame(tick);
  };

  resize();

  if (reduced) {
    render(0);
    return true;
  }

  raf = requestAnimationFrame(tick);
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else raf = requestAnimationFrame(tick);
  });

  return true;
}

function fallback2D(canvas, reduced) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const count = window.innerWidth < 760 ? 8 : 12;
  const blobs = Array.from({ length: count }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.16 + Math.random() * 0.24,
    sx: 0.3 + Math.random() * 0.7,
    sy: 0.25 + Math.random() * 0.6,
    phase: Math.random() * Math.PI * 2,
    color: COLORS_2D[i % COLORS_2D.length],
    alpha: 0.05 + Math.random() * 0.07
  }));

  let w = 0;
  let h = 0;
  let raf = 0;

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const draw = (t) => {
    ctx.clearRect(0, 0, w, h);
    const min = Math.min(w, h);

    blobs.forEach((b) => {
      b.x = (b.x + b.sx * 0.0006) % 1;
      b.y = (b.y + b.sy * 0.0005) % 1;

      const nx = Math.sin(t * 0.5 + b.phase);
      const ny = Math.cos(t * 0.4 + b.phase * 1.7);
      const px = (b.x + nx * 0.03 + 1) % 1 * w;
      const py = (b.y + ny * 0.03 + 1) % 1 * h;
      const radius = b.r * min;

      const gradient = ctx.createRadialGradient(px, py, 0, px, py, radius);
      gradient.addColorStop(0, `rgba(${b.color[0]}, ${b.color[1]}, ${b.color[2]}, ${b.alpha})`);
      gradient.addColorStop(1, `rgba(${b.color[0]}, ${b.color[1]}, ${b.color[2]}, 0)`);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  const tick = (now) => {
    draw(now / 1000);
    raf = requestAnimationFrame(tick);
  };

  if (reduced) {
    resize();
    draw(0);
    return;
  }

  resize();
  raf = requestAnimationFrame(tick);

  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else raf = requestAnimationFrame(tick);
  });
}

export function setupOrganicBackground() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.createElement('canvas');
  canvas.className = 'organic-bg';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  try {
    if (!tryWebGL(canvas, reduced)) fallback2D(canvas, reduced);
  } catch {
    fallback2D(canvas, reduced);
  }
}
