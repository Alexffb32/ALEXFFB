// Custom scrollbar, desktop (mouse) only. The native one is hidden (styles/base.css) because it takes width:
// with it, the right margin gets bigger than the left and the page jumps sideways when the panel locks scrolling.
// This one floats on top, with no track: a thread that shows while scrolling and goes away when the page stops; it thickens when the cursor
// passes and can be dragged. On touch the bar is the device's, which already floats without taking width.
export function scrollbar({ lenis }) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const html = document.documentElement;
  const bar = document.createElement('div');
  bar.className = 'scroll';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<div class="rolagem__alca"></div>';
  document.body.append(bar);
  const handle = bar.firstChild;

  let wait;
  let h = 0; // handle height
  const limit = () => Math.max(0, html.scrollHeight - innerHeight);
  const pos = () => (lenis ? lenis.scroll : scrollY);

  function draw() {
    const max = limit();
    bar.classList.toggle('is-idle', max < 2);
    if (max < 2) return;
    const track = bar.clientHeight;
    h = Math.max(40, track * (innerHeight / (max + innerHeight)));
    handle.style.height = `${h}px`;
    handle.style.transform = `translate3d(0, ${(track - h) * Math.min(1, Math.max(0, pos() / max))}px, 0)`;
  }
  // shows while the page scrolls and goes away shortly after it stops
  function wake() {
    draw();
    bar.classList.add('is-on');
    clearTimeout(wait);
    wait = setTimeout(() => {
      if (!bar.classList.contains('is-dragging')) bar.classList.remove('is-on');
    }, 900);
  }

  if (lenis) lenis.on('scroll', wake);
  else addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', draw);
  // the page changes height (fonts, photos): redraws on the next frame, outside the ResizeObserver loop (measuring
  // inside it, with a photo arriving on the same frame, makes Safari report "ResizeObserver loop" in the console)
  let requested = 0;
  new ResizeObserver(() => {
    cancelAnimationFrame(requested);
    requested = requestAnimationFrame(draw);
  }).observe(document.body);
  draw();

  // dragging: the pointer's path becomes scrolling in proportion to the track
  let y0 = 0;
  let s0 = 0;
  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    y0 = e.clientY;
    s0 = pos();
    bar.classList.add('is-dragging', 'is-on');
  });
  handle.addEventListener('pointermove', (e) => {
    if (!bar.classList.contains('is-dragging')) return;
    const y = s0 + ((e.clientY - y0) / Math.max(1, bar.clientHeight - h)) * limit();
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else scrollTo(0, y);
  });
  const release = () => {
    bar.classList.remove('is-dragging');
    wake();
  };
  handle.addEventListener('pointerup', release);
  handle.addEventListener('pointercancel', release);
}
