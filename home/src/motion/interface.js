// Section components: project filter and search, tools strip, sketch → live comparison, experience
// accordion, replay. They work on their own, with or without the swarm. When the person touches one (pointer or keyboard),
// the group gets data-played and the agents no longer test it.
import { gsap } from 'gsap';

const root = document.documentElement;
const brandTouch = (el) => {
  const f = () => { el.dataset.played = ''; };
  el.addEventListener('pointerdown', f);
  el.addEventListener('keydown', f);
};
const without = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

// tabbed filter + search: the tab fades out the ones outside it without moving the layout; the search removes non-matching ones from the grid
function projects(sec) {
  const group = sec.querySelector('.filter');
  const bts = [...group.querySelectorAll('[data-filter]')];
  const cards = [...sec.querySelectorAll('.project')];
  const field = sec.querySelector('.search__field');
  const empty = sec.querySelector('.projects__empty');
  let filter = 'all';
  const apply = () => {
    const q = without(field.value);
    let some = false;
    for (const c of cards) {
      const hit = !q || without(c.dataset.search + ' ' + c.textContent).includes(q);
      c.classList.toggle('some', !hit);
      c.classList.toggle('outside', hit && filter !== 'all' && c.dataset.type !== filter);
      some ||= hit;
    }
    empty.hidden = some;
  };
  bts.forEach((b) => b.addEventListener('click', () => {
    filter = b.dataset.filter;
    bts.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    apply();
  }));
  field.addEventListener('input', apply);
  sec.querySelector('.projects__clear').addEventListener('click', () => { field.value = ''; apply(); field.focus(); });
  brandTouch(group);
}

// tools strip: scrolls slowly to the left; pause, arrows (one logo at a time) and "see all" (becomes a grid).
// While the agents are still building the logos, it stays still (the boxes are measured in place).
function tools(el) {
  const rail = el.querySelector('.tools__rail');
  const orig = [...rail.children];
  for (const li of orig) {
    const c = li.cloneNode(true);
    c.removeAttribute('data-layer');
    c.setAttribute('aria-hidden', 'true');
    rail.append(c);
  }
  const pause = el.querySelector('.tools__pause');
  const all = el.querySelector('.tools__all');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let x = 0;
  let stopped = reduce;
  let push = null;
  const width = () => rail.scrollWidth / 2;
  const step = () => orig[0].getBoundingClientRect().width;
  const ready = () => !root.classList.contains('build') || orig.every((li) => li.classList.contains('c-built'));
  const visible = { v: false };
  new IntersectionObserver(([e]) => (visible.v = e.isIntersecting)).observe(el);
  const put = () => {
    const w = width();
    x = ((x % w) + w) % w;
    rail.style.transform = `translate3d(${-x}px, 0, 0)`;
  };
  gsap.ticker.add((_, dt) => {
    if (!visible.v || el.classList.contains('all') || push || stopped || !ready()) return;
    x += (dt / 1000) * 28;
    put();
  });
  if (reduce) pause.setAttribute('aria-pressed', 'true');
  pause.addEventListener('click', () => {
    stopped = !stopped;
    pause.setAttribute('aria-pressed', String(stopped));
    pause.setAttribute('aria-label', stopped ? 'Resume the strip' : 'Pause the strip');
  });
  el.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
    const o = { x };
    push?.kill();
    push = gsap.to(o, {
      x: x + Number(b.dataset.step) * step(),
      duration: 0.5,
      ease: 'power3.out',
      onUpdate: () => { x = o.x; put(); },
      onComplete: () => (push = null),
    });
  }));
  all.addEventListener('click', () => {
    const open = !el.classList.contains('all');
    el.classList.toggle('all', open);
    all.setAttribute('aria-expanded', String(open));
    all.querySelector('.tools__all-t').textContent = open ? 'See less' : 'See all (12)';
    if (!open) put();
  });
}

// comparison: range input on top of everything (drag, click, keyboard arrows); el.__put(p) lets the agent drag
function comparator(el) {
  const range = el.querySelector('.comp__range');
  el.__p = 50;
  el.__put = (p) => {
    el.__p = Math.max(0, Math.min(100, p));
    el.style.setProperty('--p', `${el.__p}%`);
    range.value = String(Math.round(el.__p));
  };
  range.addEventListener('input', () => el.__put(Number(range.value)));
  brandTouch(el);
}

// accordion: one open at a time; clicking the open one closes it
function accordion(list) {
  const heads = [...list.querySelectorAll('.accordion__head')];
  heads.forEach((head) => head.addEventListener('click', () => {
    const open = head.getAttribute('aria-expanded') !== 'true';
    for (const c of heads) {
      const on = c === head && open;
      c.setAttribute('aria-expanded', String(on));
      const body = document.getElementById(c.getAttribute('aria-controls'));
      if (on && body.hidden) {
        body.hidden = false;
        body.classList.remove('enter');
        void body.offsetWidth;
        body.classList.add('enter');
      } else if (!on) body.hidden = true;
    }
  }));
  brandTouch(list);
}

// wireForm: sends the message to the site's own /api/contact; if that fails, offers the email address
function wireForm(form) {
  const status = form.querySelector('.form__status');
  const send = form.querySelector('.form__send');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = new FormData(form);
    send.disabled = true;
    status.textContent = 'A enviar…';
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: d.get('name'), email: d.get('email'), message: d.get('message'), consent: d.get('consent') === 'on', company: d.get('company') }),
      });
      if (!r.ok) throw new Error(String(r.status));
      form.reset();
      status.textContent = 'Mensagem enviada. Respondo em 24 horas.';
    } catch {
      status.textContent = 'Não foi possível enviar. Escreve para contacto@alexffb.com.';
    }
    send.disabled = false;
  });
}

export function interface_() {
  document.querySelectorAll('.projects').forEach(projects);
  document.querySelectorAll('.tools').forEach(tools);
  document.querySelectorAll('.comp').forEach(comparator);
  document.querySelectorAll('.accordion').forEach(accordion);
  document.querySelectorAll('.form__body').forEach(wireForm);
  // the play button on the contact card is the bar's "rebuild"
  document.querySelector('.replay__play')?.addEventListener('click', () => document.querySelector('.bar__redo')?.click());
}
