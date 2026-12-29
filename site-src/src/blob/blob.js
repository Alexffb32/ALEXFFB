// O rasto do rato: o fluido do Blip (fluid.js, gl.js e pointer.js vêm de lá, sem alterações), pintado por trás do
// conteúdo e do personagem. Dentro da mancha o fundo troca de cor: preto → vermelho, e no chão vermelho → preto.
// No percurso, a mancha passa a ser uma janela para a fotografia da linha que está debaixo do cursor.
import { createFluid } from './fluid.js';
import { createPointer } from './pointer.js';
import { VERT_FULLSCREEN, program, hex } from './gl.js';

const FRINGE = 2.2; // px: o desvio de cada canal de cor na margem (a franja)
const CROSSFADE = 0.2; // s: troca de fotografia
const LAG = 0.12; // s: o centro da fotografia chega ao cursor com este atraso
const PHOTO_W = 0.3; // largura da fotografia em relação ao ecrã (são ao alto)

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uInk, uPhotoA, uPhotoB;
uniform vec4 uField;   // uv do campo = px * xy + zw
uniform vec2 uPoints, uRes, uMid, uScaleA, uScaleB;
uniform float uDpr, uFringe, uLens, uMix;
uniform vec3 uOutside, uInside;
out vec4 o;

float inkAt(vec2 uv) {
  vec2 p = uv * uPoints - 0.5;
  vec2 i = floor(p), f = p - i;
  vec2 f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 g0 = w0 + w1, g1 = 1.0 - g0;
  vec2 h0 = (i - 0.5 + w1 / g0) / uPoints;
  vec2 h1 = (i + 1.5 + w3 / g1) / uPoints;
  return g0.y * (g0.x * texture(uInk, vec2(h0.x, h0.y)).x + g1.x * texture(uInk, vec2(h1.x, h0.y)).x)
       + g1.y * (g0.x * texture(uInk, vec2(h0.x, h1.y)).x + g1.x * texture(uInk, vec2(h1.x, h1.y)).x);
}
vec3 blob(vec2 px) {
  float t = inkAt(px * uField.xy + uField.zw);
  vec2 g = vec2(dFdx(t), dFdy(t));
  float m = max(length(g), 1e-5);
  float s = (t - 1.0) / m;
  vec2 n = g / m;
  vec3 offset = vec3(dot(n, vec2(0.0, 1.0)), dot(n, vec2(-0.866, -0.5)), dot(n, vec2(0.866, -0.5)));
  return clamp(s + offset * (uFringe * uDpr) + 0.5, 0.0, 1.0);
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec3 m = blob(px);
  float a = max(m.r, max(m.g, m.b));
  vec3 inside = uInside;
  if (uLens > 0.0) {
    vec3 A = textureLod(uPhotoA, 0.5 + (px - uMid) / uScaleA, 0.0).rgb;
    vec3 B = textureLod(uPhotoB, 0.5 + (px - uMid) / uScaleB, 0.0).rgb;
    inside = mix(inside, mix(A, B, uMix), uLens);
  }
  o = vec4(mix(uOutside, inside, m) * a, a);
}`;

export function createBlob({ reduced }) {
  if (reduced) return null;
  const canvas = document.createElement('canvas');
  canvas.className = 'blob';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  const fluid = gl && createFluid(gl);
  if (!fluid) return null;
  document.querySelector('.backdrop').after(canvas);
  const prog = program(gl, VERT_FULLSCREEN, FRAG);
  const vao = gl.createVertexArray();
  const pointer = createPointer();

  // os painéis escuros (percurso e portas) são opacos: cada um leva uma cópia da mancha por trás do seu texto
  const sheets = [...document.querySelectorAll('.sheet')].map((el) => {
    const c = document.createElement('canvas');
    c.className = 'blob';
    c.setAttribute('aria-hidden', 'true');
    el.append(c);
    return { el, c, ctx: c.getContext('2d'), lens: el.classList.contains('schedule') };
  });

  let w = 0, h = 0, dpr = 1, ok = true;
  function measure() {
    w = document.documentElement.clientWidth;
    h = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    for (const c of [canvas, ...sheets.map((s) => s.c)]) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      c.style.width = `${w}px`;
      c.style.height = `${h}px`;
    }
    ok = fluid.measure(w, h);
  }
  measure();
  addEventListener('resize', measure);

  // a janela: duas texturas que se revezam
  const lens = { strength: 0, target: 0, mix: 0, front: 0, mid: [0, 0], src: '', photos: new Map() };
  const sides = [0, 1].map(() => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) {
      gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${k}`], gl[v]);
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    return { tex, ratio: 1 };
  });
  function load(src) {
    if (!lens.photos.has(src)) {
      lens.photos.set(src, fetch(src).then((r) => (r.ok ? r.blob() : null)).then((b) => b && createImageBitmap(b)).catch(() => null));
    }
    return lens.photos.get(src);
  }
  async function open(src) {
    lens.src = src;
    const bmp = await load(src);
    if (!bmp || lens.src !== src) return;
    const fresh = lens.strength <= 0;
    if (fresh) lens.mid = [pointer.raw.x, pointer.raw.y];
    else if (Math.abs(lens.mix - lens.front) < 0.5) lens.front = 1 - lens.front;
    const side = sides[lens.front];
    side.ratio = bmp.height / bmp.width;
    gl.bindTexture(gl.TEXTURE_2D, side.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
    if (fresh) lens.mix = lens.front;
    lens.target = 1;
  }
  const list = document.querySelector('.schedule__list');
  if (list && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    list.addEventListener('pointerover', (e) => {
      const row = e.target.closest('.session');
      if (row?.dataset.photo) open(`img/cards/${row.dataset.photo}.webp`);
    });
    list.addEventListener('pointerout', (e) => {
      if (e.relatedTarget?.closest?.('.session')) return;
      lens.src = '';
      lens.target = 0;
    });
  }

  const dark = hex('#0b0b0d'), red = hex('#f01810');
  function draw(outside, inside, strength) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.BLEND);
    gl.useProgram(prog.p);
    gl.bindVertexArray(vao);
    const u = prog.u, a = fluid.sample;
    [a.tex, sides[0].tex, sides[1].tex].forEach((tex, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex); });
    gl.uniform1i(u.uInk, 0);
    gl.uniform1i(u.uPhotoA, 1);
    gl.uniform1i(u.uPhotoB, 2);
    gl.uniform4f(u.uField, a.scale[0], a.scale[1], a.offset[0], a.offset[1]);
    gl.uniform2f(u.uPoints, a.points[0], a.points[1]);
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform1f(u.uDpr, dpr);
    gl.uniform1f(u.uFringe, FRINGE);
    gl.uniform3fv(u.uOutside, outside);
    gl.uniform3fv(u.uInside, inside);
    gl.uniform1f(u.uLens, strength);
    gl.uniform1f(u.uMix, lens.mix);
    gl.uniform2f(u.uMid, lens.mid[0], lens.mid[1]);
    const pw = w * PHOTO_W;
    gl.uniform2f(u.uScaleA, pw, pw * sides[0].ratio);
    gl.uniform2f(u.uScaleB, pw, pw * sides[1].ratio);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    gl.activeTexture(gl.TEXTURE0);
  }

  let last = null, clock = 0, wasLive = false;
  // o cursor vira pinceladas, medidas na PÁGINA (parado no ecrã com a página a deslizar, também pinta)
  function stroke(pageY, dt) {
    if (!pointer.active) { last = null; return; }
    const now = { cx: pointer.x, cy: pointer.y, px: pointer.x, py: pointer.y + pageY };
    const before = last;
    last = now;
    if (!before) return;
    let dx = now.px - before.px, dy = now.py - before.py;
    const onScreen = Math.hypot(now.cx - before.cx, now.cy - before.cy);
    if (onScreen > Math.hypot(dx, dy)) { dx = now.cx - before.cx; dy = now.cy - before.cy; }
    const len = Math.hypot(dx, dy);
    if (len < 0.12 || len > 0.7 * Math.hypot(w, h)) return;
    fluid.stroke(now.px - dx, now.py - dy, now.px, now.py, dx / dt, dy / dt);
  }

  return {
    /** Um passo, chamado pelo ciclo da página. */
    frame(dt, pageY) {
      if (!ok || dt <= 0) return;
      clock += dt;
      pointer.step(clock, dt);
      fluid.move(pageY);
      stroke(pageY, dt);
      const live = fluid.step(clock, dt);
      if (!live && !wasLive) return;
      wasLive = live;

      const toward = (v, t) => (v < t ? Math.min(t, v + dt / CROSSFADE) : Math.max(t, v - dt / CROSSFADE));
      lens.strength = toward(lens.strength, lens.target);
      lens.mix = toward(lens.mix, lens.front);
      const k = 1 - Math.exp(-dt / LAG);
      lens.mid[0] += (pointer.raw.x - lens.mid[0]) * k;
      lens.mid[1] += (pointer.raw.y - lens.mid[1]) * k;

      // primeiro as cópias dos painéis (o percurso com a janela), depois o fundo da página
      for (const s of sheets) {
        const r = s.el.getBoundingClientRect();
        s.ctx.clearRect(0, 0, s.c.width, s.c.height);
        if (!live || r.bottom < 0 || r.top > h) continue;
        draw(dark, red, s.lens ? lens.strength : 0);
        s.ctx.drawImage(canvas, 0, 0);
      }
      const onRed = document.documentElement.classList.contains('red-floor');
      if (live) draw(onRed ? red : dark, onRed ? dark : red, 0);
      else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    },
  };
}
