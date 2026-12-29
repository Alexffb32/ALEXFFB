// Color-swap snow gust: clouds of powder snow (generated photos, with alpha taken from brightness) riding on the edge of the
// new color's circle. The edge leaves the chip (on the right) and crosses the screen to the left without braking, until the cloud has
// fully left on the other side (trail()); the cloud moves with it, covering the border between the old and the new color,
// so no point on the screen goes back to the old color after the snow passes.
// Four clouds at different depths, light blobs at the core and thin snow streaks, all facing the way
// the wind blows.
export function gust(canvas) {
  const ctx = canvas.getContext('2d');
  const loadImg = (src) => { const i = new Image(); i.decoding = 'async'; i.src = src; return i; };
  const photos = [loadImg('img/gust-1.webp'), loadImg('img/gust-2.webp')];
  const ball = document.createElement('canvas');
  ball.width = ball.height = 160;
  const s = ball.getContext('2d');
  const g = s.createRadialGradient(80, 80, 0, 80, 80, 80);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.75)');
  g.addColorStop(0.7, 'rgba(255,255,255,0.2)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  s.fillStyle = g;
  s.fillRect(0, 0, 160, 160);

  let W = 0, H = 0;
  const touch = matchMedia('(hover: none)').matches;
  function measureIt() {
    const dpr = Math.min(1.5, devicePixelRatio || 1); // blurred cloud: lower resolution is enough
    // on touch, the Safari bar hides and comes back while scrolling: a height-only change (< 120 px) doesn't touch the frame
    if (touch && W && canvas.clientWidth === W && Math.abs(canvas.clientHeight - H) < 120) return;
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  measureIt();
  addEventListener('resize', measureIt);

  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  // how far the gust extends behind the center (px): the edge has to go that far past the screen for the snow to fully leave.
  // The biggest cloud is 1.15 of the width and grows up to 10%; the streaks reach half a screen behind, plus their length.
  const trail = () => Math.max(0.64 * W, 0.5 * W + 180, 0.14 * W + 0.28 * H);
  const isReady = (i) => i.complete && i.naturalWidth > 0;
  let run = 0;

  // center(): x of the circle's edge now (canvas px); active(): the edge is still moving; dir: -1 = to the left
  function blow({ center, isActive, midY = 0.55, dir = -1 } = {}) {
    const id = ++run;
    const clouds = [
      { f: 0, w: 1.15, y: midY + 0.02, ox: 0, a: 1, turn: false },
      { f: 1, w: 0.95, y: midY - 0.17, ox: 0.08, a: 0.85, turn: false },
      { f: 0, w: 0.85, y: midY + 0.2, ox: -0.06, a: 0.75, turn: true },
      { f: 1, w: 0.7, y: midY - 0.31, ox: 0.12, a: 0.5, turn: true },
    ];
    const balls = Array.from({ length: 14 }, () => ({ ox: gauss() * W * 0.14, y: H * midY + gauss() * H * 0.22, r: H * (0.13 + Math.random() * 0.15), a: 0.35 + Math.random() * 0.45 }));
    const streaks = Array.from({ length: 80 }, () => ({ ox: gauss() * W * 0.5, y: H * midY + gauss() * H * 0.5, l: 24 + Math.random() * 150, a: 0.2 + Math.random() * 0.55, w: 0.5 + Math.random() * 1.3, d: Math.random() * 0.12 }));
    const t0 = performance.now();
    let endT = 0; // when the edge has stopped (the cloud is already off screen): clear in 0.18 s
    return new Promise((ok) => {
      const frame = (now) => {
        if (id !== run) { ok(); return; }
        const t = (now - t0) / 1000;
        if (!isActive() && !endT) endT = t;
        const hide = endT ? Math.max(0, 1 - (t - endT) / 0.18) : 1;
        const enter = Math.min(1, t / 0.1);
        const env = enter * hide;
        const cx = center();
        const grow = 0.95 + Math.min(0.15, t * 0.15);
        ctx.clearRect(0, 0, W, H);
        ctx.save();
        // everything is drawn as if the wind blew to the right; for the left, the frame flips at the edge's x
        if (dir < 0) { ctx.translate(cx * 2, 0); ctx.scale(-1, 1); }
        for (const n of clouds) {
          const img = photos[n.f];
          if (!isReady(img)) continue;
          const w = W * n.w * grow, h = (w * img.naturalHeight) / img.naturalWidth;
          const x = cx + n.ox * W;
          ctx.globalAlpha = n.a * env;
          if (n.turn) { ctx.save(); ctx.translate(0, H * n.y * 2); ctx.scale(1, -1); }
          ctx.drawImage(img, x - w / 2, H * n.y - h / 2, w, h);
          if (n.turn) ctx.restore();
        }
        for (const b of balls) {
          ctx.globalAlpha = b.a * env;
          ctx.drawImage(ball, cx + b.ox - b.r, b.y - b.r, b.r * 2, b.r * 2);
        }
        ctx.strokeStyle = '#fff';
        ctx.lineCap = 'round';
        for (const r of streaks) {
          const x = cx + r.ox + r.d * W * Math.min(1, t * 2);
          ctx.globalAlpha = r.a * env;
          ctx.lineWidth = r.w;
          ctx.beginPath(); ctx.moveTo(x - r.l, r.y + r.l * 0.05); ctx.lineTo(x, r.y); ctx.stroke();
        }
        ctx.restore();
        ctx.globalAlpha = 1;
        if (hide > 0) requestAnimationFrame(frame);
        else { ctx.clearRect(0, 0, W, H); ok(); }
      };
      requestAnimationFrame(frame);
    });
  }
  return { blow, measureIt, trail };
}
