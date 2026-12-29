// Hero snow in two layers. "back": small flakes behind the model, falling slowly with a sideways sway.
// "front": a few big, blurred flakes in front of her, faster (close to the camera). Density follows
// the active color (little on light, more on dark); blow(v): sideways wind, so the swap gust drags the flakes.
// Stops when the hero leaves the screen.
import { gsap } from './ease.js';

const TYPES = {
  bg: { area: 7600, near: 0.06, r: [0.6, 1.6], rNear: [2.2, 3.4], v: [14, 42], vNear: [40, 62], a: [0.45, 0.95], aNear: [0.25, 0.5], dpr: 2 },
  front: { area: 52000, near: 1, r: [0, 0], rNear: [5, 13], v: [0, 0], vNear: [64, 120], a: [0, 0], aNear: [0.16, 0.42], dpr: 1 },
};

export function snow(canvas, kind = 'bg') {
  const T = TYPES[kind];
  const ctx = canvas.getContext('2d');
  const blur = document.createElement('canvas');
  blur.width = blur.height = 64;
  const b = blur.getContext('2d');
  const g = b.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.5)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  b.fillStyle = g;
  b.fillRect(0, 0, 64, 64);

  const between = ([a, c]) => a + Math.random() * (c - a);
  let W = 0, H = 0, flakes = [], visible = true, idle = false;
  const state = { density: 0, wind: 0 };
  const isNew = (header) => {
    const near = Math.random() < T.near;
    return {
      x: Math.random() * W, y: header ? -16 : Math.random() * H,
      r: between(near ? T.rNear : T.r), v: between(near ? T.vNear : T.v), a: between(near ? T.aNear : T.a),
      f: Math.random() * 6.28, w: 0.3 + Math.random() * 0.9, near, k: Math.random(),
    };
  };
  const touch = matchMedia('(hover: none)').matches;
  function measureIt() {
    const dpr = Math.min(T.dpr, devicePixelRatio || 1);
    // on touch, the Safari bar hides and comes back while scrolling: a height-only change (< 120 px) doesn't rebuild the snow
    if (touch && W && canvas.clientWidth === W && Math.abs(canvas.clientHeight - H) < 120) return;
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({ length: Math.max(6, Math.round((W * H) / T.area)) }, () => isNew(false));
  }
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible || idle || !W) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    for (const f of flakes) {
      f.f += dt * f.w;
      f.y += f.v * dt;
      f.x += (Math.sin(f.f) * (f.near ? 22 : 14) + state.wind * (f.near ? 1.35 : 1)) * dt;
      if (f.y > H + 20) Object.assign(f, isNew(true));
      if (f.x > W + 24) { f.x = -20; f.y = Math.random() * H; }
      if (f.x < -24) f.x = W + 20;
      if (f.k > state.density) continue;
      ctx.globalAlpha = f.a;
      if (f.near) ctx.drawImage(blur, f.x - f.r * 2, f.y - f.r * 2, f.r * 4, f.r * 4);
      else { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  measureIt();
  requestAnimationFrame(frame);
  addEventListener('resize', measureIt);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

  return {
    pause(yes) { idle = yes; if (yes) ctx.clearRect(0, 0, W, H); },
    density(d, dur = 0.9) { gsap.to(state, { density: d, duration: dur, ease: 'n-io', overwrite: 'auto' }); },
    puff(strength = 900, dur = 1.1) {
      gsap.timeline()
        .to(state, { wind: strength, duration: dur * 0.32, ease: 'n-out', overwrite: 'auto' })
        .to(state, { wind: 0, duration: dur * 0.68, ease: 'n-io' });
    },
  };
}
