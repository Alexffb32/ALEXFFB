// The pointer: where the cursor (or the finger) is on the SCREEN. The stage reads x and y every frame to stroke the blob.
// The position follows the cursor with a hint of lag (a spring with no bounce, of LAG seconds): the mouse jumps
// become a continuous path and the stroke still moves for an instant after the cursor stops. raw.x and raw.y are the
// position without lag (the device uses them).
// On touch, the pointer is the finger; when it lifts, the position still counts for an instant, so the momentum
// scroll keeps stroking the page.
const LAG = 0.035; // s
const AFTER_TOUCH = 1.3; // s

export function createPointer() {
  const p = { x: 0, y: 0, active: false, type: 'mouse', raw: { x: 0, y: 0 } };
  let targetX = 0, targetY = 0, released = -1, touching = false, clock = 0;

  const arrive = (x, y, type) => {
    targetX = p.raw.x = x; targetY = p.raw.y = y;
    if (!p.active || p.type !== type) { p.x = x; p.y = y; }
    p.active = true;
    p.type = type;
  };
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') arrive(e.clientX, e.clientY, 'mouse'); }, { passive: true });
  addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') arrive(e.clientX, e.clientY, 'mouse'); }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { if (p.type === 'mouse') p.active = false; });
  addEventListener('blur', () => { if (p.type === 'mouse') p.active = false; });

  const finger = (e) => {
    const t = e.touches[0];
    if (!t) return;
    touching = true;
    released = -1;
    arrive(t.clientX, t.clientY, 'touch');
  };
  addEventListener('touchstart', (e) => { p.active = false; finger(e); }, { passive: true });
  addEventListener('touchmove', finger, { passive: true });
  const release = (e) => { if (!e.touches.length) { touching = false; released = clock; } };
  addEventListener('touchend', release, { passive: true });
  addEventListener('touchcancel', release, { passive: true });

  /** One clock step. Returns true while the position is still reaching its target. */
  p.step = (time, dt) => {
    clock = time;
    if (!p.active) return false;
    if (p.type === 'touch' && !touching && released >= 0 && time - released > AFTER_TOUCH) { p.active = false; return false; }
    const k = 1 - Math.exp(-dt / LAG);
    p.x += (targetX - p.x) * k;
    p.y += (targetY - p.y) * k;
    const remaining = Math.abs(targetX - p.x) + Math.abs(targetY - p.y);
    if (remaining < 0.05) { p.x = targetX; p.y = targetY; }
    return remaining >= 0.05 || (p.type === 'touch' && !touching);
  };
  return p;
}
