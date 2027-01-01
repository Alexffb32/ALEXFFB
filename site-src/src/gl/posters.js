// The school's posters, drawn in code (canvas): they go into the cards spinning around the man as if
// they were photos. Red, ink and white, in Mona Sans (wide in the labels, narrow in the titles).
const RED = '#ff5a1f';
const INK = '#0b0b0d';
const WHITE = '#ffffff';
const ICE = '#f3f3f1';
const FAMILY = '"Mona Sans Variable", "Mona Sans", system-ui, sans-serif';

// letter width: Mona Sans goes from 75% to 125%. In the canvas, the width comes from ctx.fontStretch (WebKit ignores it and
// draws at normal width; the full line measures and adjusts the size, so the poster stays right)
const FONTS = {
  narrow: { weight: 820, width: 'condensed' },
  wide: { weight: 700, width: 'expanded' },
  medium: { weight: 580, width: 'semi-expanded' },
};
function use(ctx, kind, px) {
  const f = FONTS[kind];
  ctx.font = `${f.weight} ${px}px ${FAMILY}`;
  if ('fontStretch' in ctx) ctx.fontStretch = f.width;
}

// the visitor's language (assets/i18n.js)
const say = (t) => (window.alexT || String)(t);

// writes a line, stretching the size until it fills the requested width
function fullLine(ctx, words, kind, x, y, width, color) {
  const line = say(words);
  use(ctx, kind, 100);
  const px = (100 * width) / ctx.measureText(line).width;
  use(ctx, kind, px);
  ctx.fillStyle = color;
  ctx.fillText(line, x, y);
  return px;
}
function text(ctx, t, kind, px, x, y, color, align = 'left') {
  use(ctx, kind, px);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(say(t), x, y);
  ctx.textAlign = 'left';
}
// the logo ring (the ellipse with the hole above center, like a ball squashed on the bounce)
function ring(ctx, cx, cy, rx, ry, color, thickness = 0.36) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.ellipse(cx, cy - ry * 0.18, rx * (1 - thickness * 0.9), ry * (1 - thickness * 1.55), 0, 0, Math.PI * 2);
  ctx.fill('evenodd');
  ctx.restore();
}
function logo(ctx, x, y, color) {
  ring(ctx, x + 30, y + 18, 30, 18, color);
  text(ctx, 'alexffb', 'wide', 40, x + 72, y + 32, color);
}
function pixels(ctx, x0, y0, cols, rows, side, color, seed) {
  ctx.fillStyle = color;
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    if (rand() < 0.42 - (j / rows) * 0.3) ctx.fillRect(x0 + i * side, y0 + j * side, side - 2, side - 2);
  }
}

const POSTERS = {
  openClass: { w: 1024, h: 1536, draw(ctx, W, H) {
    ctx.fillStyle = RED;
    ctx.fillRect(0, 0, W, H);
    pixels(ctx, 0, 1040, 16, 8, 64, 'rgba(11,11,13,0.1)', 7);
    logo(ctx, 64, 64, WHITE);
    text(ctx, 'NOVA', 'wide', 34, W - 64, 96, INK, 'right');
    fullLine(ctx, 'A LOJA', 'narrow', 56, 560, W - 112, WHITE);
    fullLine(ctx, 'ONLINE', 'narrow', 56, 900, W - 112, WHITE);
    ctx.fillStyle = INK;
    ctx.fillRect(64, 1010, W - 128, 4);
    text(ctx, 'COLEÇÃO 01 · EM MONTRA', 'wide', 44, 64, 1110, INK);
    text(ctx, 'T-SHIRTS E HOODIES', 'medium', 32, 64, 1170, WHITE);
    ring(ctx, W - 190, H - 170, 130, 78, INK);
  } },
  showcase: { w: 1024, h: 1536, draw(ctx, W, H) {
    ctx.fillStyle = ICE;
    ctx.fillRect(0, 0, W, H);
    ring(ctx, W * 0.62, H * 0.6, 640, 390, RED, 0.3);
    logo(ctx, 64, 64, INK);
    text(ctx, '2026', 'wide', 40, W - 64, 98, INK, 'right');
    fullLine(ctx, 'O MEU', 'narrow', 56, 470, W - 112, INK);
    fullLine(ctx, 'PORTFÓLIO', 'narrow', 56, 800, W - 112, INK);
    text(ctx, 'ALEX', 'narrow', 170, 64, 1250, INK);
    text(ctx, 'BENTO · 2026', 'wide', 40, 64, 1320, INK);
    text(ctx, 'O QUE ESTOU A CONSTRUIR', 'medium', 30, 64, 1460, INK);
  } },
  intensive: { w: 1024, h: 1024, draw(ctx, W) {
    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, W, W);
    pixels(ctx, 0, 0, 16, 16, 64, 'rgba(255, 90, 31,0.55)', 31);
    logo(ctx, 64, 64, WHITE);
    fullLine(ctx, 'MÉDIA 18', 'narrow', 56, 560, W - 112, WHITE);
    text(ctx, 'ZERO CURSOS', 'wide', 76, 60, 680, RED);
    ctx.fillStyle = WHITE;
    ctx.fillRect(64, 760, W - 128, 4);
    text(ctx, 'NÃO ME CANDIDATEI', 'medium', 36, 64, 840, WHITE);
    text(ctx, 'ESCOLHI CONSTRUIR', 'medium', 36, 64, 892, WHITE);
  } },
  battle: { w: 1024, h: 1536, draw(ctx, W) {
    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, W, 1536);
    logo(ctx, 64, 64, WHITE);
    text(ctx, 'NEGÓCIOS', 'wide', 34, W - 64, 96, RED, 'right');
    fullLine(ctx, 'ANTES', 'narrow', 56, 520, W - 112, WHITE);
    text(ctx, '10K+', 'narrow', 400, 50, 1000, RED);
    ctx.fillStyle = RED;
    ctx.fillRect(0, 1180, W, 150);
    text(ctx, 'DE RECEITA', 'wide', 50, W / 2, 1276, WHITE, 'center');
    text(ctx, 'LAYOUT AGENCY · CO-FUNDADOR', 'medium', 32, 64, 1430, WHITE);
  } },
};

// the font has to be loaded before drawing (otherwise the canvas uses the system one)
export function waitFonts() {
  const weights = [580, 700, 820];
  return Promise.all(weights.map((p) => document.fonts.load(`${p} 100px ${FAMILY}`, 'A×&'))).catch(() => {});
}

export function drawPoster(name, scale = 1) {
  const c = POSTERS[name];
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(c.w * scale);
  canvas.height = Math.round(c.h * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.textBaseline = 'alphabetic';
  c.draw(ctx, c.w, c.h);
  return canvas;
}
