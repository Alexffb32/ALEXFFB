// The page background: a 2D canvas pinned to the screen, behind everything (the man and the sections pass over it). Paints the
// floor color, flat, and swaps the color in pixel blocks that sweep the screen, with a band of ink at the border. The swap is timed (~0.8 s), triggered by a scroll milestone (main.js).
const INK = '#f2f2ee'; // the border band, in the text color
const smooth = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function createBackdrop(canvas, { reduced }) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const touch = matchMedia('(hover: none)').matches;
  let w = 0, h = 0, dpr = 1, side = 18, cols = 0, rows = 0;
  let noise = new Float32Array(0);
  let color = '#0b0b0d';
  let swap = null;
  let dirty = true;

  function measure() {
    const newW = innerWidth, newH = canvas.clientHeight || innerHeight;
    // on touch, the browser bar that hides and comes back doesn't rebuild the canvas (only the height changes, and only a little)
    if (touch && newW === w && Math.abs(newH - h) < 120) return;
    w = newW;
    h = newH;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    side = w < 760 ? 14 : 18;
    cols = Math.ceil(w / side);
    rows = Math.ceil(h / side);
    // fixed randomness per block: the border comes out jagged, always the same
    noise = new Float32Array(cols * rows);
    let s = 7;
    for (let i = 0; i < noise.length; i++) noise[i] = (s = (s * 16807) % 2147483647) / 2147483647;
    dirty = true;
  }
  measure();
  addEventListener('resize', measure);

  // swaps the floor color: dir 1 = the blocks rise from the foot of the screen (scrolling down); -1 = they come down from the top
  function swapTo(to, { dir = 1, instant = false, toMid } = {}) {
    if (swap) {
      // a swap in the middle of another: the previous one finishes right away
      color = swap.to;
      swap.toMid?.();
      swap = null;
    }
    if (to === color) { toMid?.(); return; }
    if (instant || reduced) {
      color = to;
      toMid?.();
      dirty = true;
      return;
    }
    swap = { opener: color, to, t0: performance.now(), dur: 820, dir, toMid, mid: false };
  }

  function frame() {
    if (!swap && !dirty) return;
    dirty = false;

    const W = canvas.width, H = canvas.height;
    let k = 1;
    if (swap) {
      k = Math.min((performance.now() - swap.t0) / swap.dur, 1);
      if (!swap.mid && k >= 0.5) { swap.mid = true; swap.toMid?.(); }
    }
    ctx.fillStyle = swap ? swap.opener : color;
    ctx.fillRect(0, 0, W, H);

    if (swap) {
      const band = 0.09;
      const K = smooth(k) * (1 + band);
      for (let j = 0; j < rows; j++) {
        const s = swap.dir > 0 ? (rows - 1 - j) / Math.max(1, rows - 1) : j / Math.max(1, rows - 1);
        const y0 = Math.round(j * side * dpr), y1 = Math.round((j + 1) * side * dpr);
        for (let i = 0; i < cols; i++) {
          const th = s * 0.8 + noise[j * cols + i] * 0.2;
          if (th >= K) continue;
          ctx.fillStyle = th < K - band ? swap.to : INK;
          const x0 = Math.round(i * side * dpr), x1 = Math.round((i + 1) * side * dpr);
          ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        }
      }
      if (k >= 1) {
        color = swap.to;
        swap = null;
        dirty = true;
      }
    }
  }

  return {
    swapTo,
    frame,
    get color() { return swap ? swap.to : color; },
    get swapping() { return !!swap; },
  };
}
