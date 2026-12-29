// Custom scrollbar, desktop only (mouse). The native one is hidden (styles/base.css) because it takes up width:
// with it, the hero card and the panels get a bigger right margin than left, and the page jumps sideways
// when the reading sheet locks the scroll. This one floats on top, with no track: a hairline that appears while scrolling and fades
// when the page is still; it thickens when the cursor passes and can be dragged. On touch the bar is the device's, which already
// floats without taking up width.
export function scrollbar({ lenis }) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const html = document.documentElement;
  const bar = document.createElement('div');
  bar.className = 'scroll';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<div class="scroll__thumb"></div>';
  document.body.append(bar);
  const strap = bar.firstChild;

  let wait;
  let h = 0; // thumb height
  const limit = () => Math.max(0, html.scrollHeight - innerHeight);
  const pos = () => (lenis ? lenis.scroll : scrollY);

  function draw() {
    const max = limit();
    bar.classList.toggle('is-empty', max < 2);
    if (max < 2) return;
    const rail = bar.clientHeight;
    h = Math.max(40, rail * (innerHeight / (max + innerHeight)));
    strap.style.height = `${h}px`;
    strap.style.transform = `translate3d(0, ${(rail - h) * Math.min(1, Math.max(0, pos() / max))}px, 0)`;
  }
  // shows while the page scrolls and fades shortly after it stops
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
  // the page changes height (fonts, photos): redraw on the next frame, outside the ResizeObserver loop (measuring
  // inside it, with a photo arriving on the same frame, makes Safari log "ResizeObserver loop" in the console)
  let order = 0;
  new ResizeObserver(() => {
    cancelAnimationFrame(order);
    order = requestAnimationFrame(draw);
  }).observe(document.body);
  draw();

  // dragging: the pointer's path becomes scroll in proportion to the track
  let y0 = 0;
  let s0 = 0;
  strap.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    strap.setPointerCapture(e.pointerId);
    y0 = e.clientY;
    s0 = pos();
    bar.classList.add('is-dragging', 'is-on');
  });
  strap.addEventListener('pointermove', (e) => {
    if (!bar.classList.contains('is-dragging')) return;
    const y = s0 + ((e.clientY - y0) / Math.max(1, bar.clientHeight - h)) * limit();
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else scrollTo(0, y);
  });
  const release = () => {
    bar.classList.remove('is-dragging');
    wake();
  };
  strap.addEventListener('pointerup', release);
  strap.addEventListener('pointercancel', release);
}
