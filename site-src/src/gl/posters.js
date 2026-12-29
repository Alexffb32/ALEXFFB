// The school's posters, drawn in code (canvas): they go into the cards spinning around the man as if
// they were photos. Red, ink and white, in Mona Sans (wide in the labels, narrow in the titles).
const RED = '#f01810';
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

// writes a line, stretching the size until it fills the requested width
function fullLine(ctx, text, kind, x, y, width, color) {
  use(ctx, kind, 100);
  const px = (100 * width) / ctx.measureText(text).width;
  use(ctx, kind, px);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  return px;
}
function text(ctx, t, kind, px, x, y, color, align = 'left') {
  use(ctx, kind, px);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(t, x, y);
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
  text(ctx, 'bounce', 'wide', 40, x + 72, y + 32, color);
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
    text(ctx, 'FREE', 'wide', 34, W - 64, 96, INK, 'right');
    fullLine(ctx, 'OPEN', 'narrow', 56, 560, W - 112, WHITE);
    fullLine(ctx, 'CLASS', 'narrow', 56, 900, W - 112, WHITE);
    ctx.fillStyle = INK;
    ctx.fillRect(64, 1010, W - 128, 4);
    text(ctx, 'EVERY SATURDAY · 12:30 PM', 'wide', 44, 64, 1110, INK);
    text(ctx, 'HOUSE DANCE · ALL LEVELS', 'medium', 32, 64, 1170, WHITE);
    text(ctx, 'BRING A FRIEND', 'medium', 32, 64, 1222, WHITE);
    ring(ctx, W - 190, H - 170, 130, 78, INK);
  } },
  showcase: { w: 1024, h: 1536, draw(ctx, W, H) {
    ctx.fillStyle = ICE;
    ctx.fillRect(0, 0, W, H);
    ring(ctx, W * 0.62, H * 0.6, 640, 390, RED, 0.3);
    logo(ctx, 64, 64, INK);
    text(ctx, '2026', 'wide', 40, W - 64, 98, INK, 'right');
    fullLine(ctx, 'BOUNCE', 'narrow', 56, 470, W - 112, INK);
    fullLine(ctx, 'SHOWCASE', 'narrow', 56, 800, W - 112, WHITE);
    text(ctx, '12 & 13', 'narrow', 170, 64, 1250, INK);
    text(ctx, 'DECEMBER · 8 PM', 'wide', 40, 64, 1320, INK);
    text(ctx, 'EVERY CLASS ON STAGE', 'medium', 30, 64, 1460, INK);
  } },
  intensive: { w: 1024, h: 1024, draw(ctx, W) {
    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, W, W);
    pixels(ctx, 0, 0, 16, 16, 64, 'rgba(240,24,16,0.55)', 31);
    logo(ctx, 64, 64, WHITE);
    fullLine(ctx, 'SUMMER', 'narrow', 56, 560, W - 112, WHITE);
    text(ctx, 'INTENSIVE', 'wide', 76, 60, 680, RED);
    ctx.fillStyle = WHITE;
    ctx.fillRect(64, 760, W - 128, 4);
    text(ctx, 'JULY · MORNINGS & AFTERNOONS', 'medium', 36, 64, 840, WHITE);
    text(ctx, 'GUEST TEACHERS', 'medium', 36, 64, 892, WHITE);
  } },
  battle: { w: 1024, h: 1536, draw(ctx, W) {
    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, W, 1536);
    logo(ctx, 64, 64, WHITE);
    text(ctx, 'BREAKING', 'wide', 34, W - 64, 96, RED, 'right');
    fullLine(ctx, 'BATTLE', 'narrow', 56, 520, W - 112, WHITE);
    text(ctx, '1V1', 'narrow', 560, 50, 1020, RED);
    ctx.fillStyle = RED;
    ctx.fillRect(0, 1180, W, 150);
    text(ctx, 'REGISTRATION OPEN', 'wide', 50, W / 2, 1276, WHITE, 'center');
    text(ctx, 'KIDS & ADULTS · DJ & JUDGES', 'medium', 32, 64, 1430, WHITE);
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
