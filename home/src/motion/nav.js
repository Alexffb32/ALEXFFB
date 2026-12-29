// Nav: darker background after the top; the link of the section on screen gets the red dot. While the page
// scrolls, hover does not light up (html.scrolling), so the idle cursor does not select whatever passes under it.
export function nav() {
  const el = document.querySelector('.nav');
  const root = document.documentElement;
  const links = [...el.querySelectorAll('.nav__links a[href^="#"]')];
  for (const a of links) {
    const p = document.createElement('i');
    p.className = 'nav__point';
    p.setAttribute('aria-hidden', 'true');
    a.prepend(p);
  }
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  let t;
  const active = () => {
    const line = innerHeight * 0.4;
    let current = null;
    for (const s of sections) if (s.getBoundingClientRect().top <= line) current = s;
    links.forEach((a) => {
      const on = !!current && a.getAttribute('href') === `#${current.id}`;
      a.classList.toggle('isActive', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  };
  const aoScroll = () => {
    el.classList.toggle('scrolled', scrollY > 24);
    root.classList.add('scrolling');
    clearTimeout(t);
    t = setTimeout(() => root.classList.remove('scrolling'), 140);
    active();
  };
  addEventListener('scroll', aoScroll, { passive: true });
  el.classList.toggle('scrolled', scrollY > 24);
  active();
}
