// Looping clips without sound: each one only downloads and plays while on screen; with reduced motion the visitor starts it.
export function clips() {
  const reduced = document.documentElement.classList.contains('reduced');
  for (const v of document.querySelectorAll('[data-clip]')) {
    v.muted = true;
    if (reduced) { v.controls = true; continue; }
    new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => { v.controls = true; }); else v.pause(); }, { threshold: 0.25 }).observe(v);
  }
}
