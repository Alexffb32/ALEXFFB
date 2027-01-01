// Page interactions: the tags and shortcuts, the request box of the card scene, the copy buttons and the contact form
// (sent to the site's own /api/contact). Touch: the same feedback as a click, with a 70 ms delay.
import { gsap } from 'gsap';

const t = (s) => (window.alexT ? window.alexT(s) : s);

export function switches() {
  document.querySelectorAll('.column .tag').forEach(b => {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')));
  });
  document.querySelectorAll('.commands button').forEach(b => b.addEventListener('click', () => {
    b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('is-on', x === b));
  }));
}

export function channels() {
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const label = b.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch { return; }
    b.textContent = t('Copiado');
    setTimeout(() => { b.textContent = label; }, 1600);
  }));
}

// touch: click state visible on a finger too (a direct pointerdown jitters on a drag: wait 70 ms)
export function touch() {
  if (!document.documentElement.classList.contains('touch')) return;
  let t;
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest('button, a, .photo');
    if (!el) return;
    clearTimeout(t);
    t = setTimeout(() => {
      el.classList.add('is-touch');
      setTimeout(() => el.classList.remove('is-touch'), 180);
    }, 70);
  }, { passive: true });
  document.addEventListener('pointermove', () => clearTimeout(t), { passive: true });
}

// hover does not light up on its own when the page scrolls with the cursor still
export function scrolling() {
  const html = document.documentElement;
  let x = -1, y = -1;
  addEventListener('scroll', () => html.classList.add('is-scrolling'), { passive: true });
  addEventListener('wheel', () => html.classList.add('is-scrolling'), { passive: true });
  addEventListener('pointermove', e => {
    if (e.clientX === x && e.clientY === y) return;
    x = e.clientX; y = e.clientY;
    html.classList.remove('is-scrolling');
  }, { passive: true });
}

// request box: when the scene arrives it types an example; whatever the visitor writes goes on to the form at the end
export function composer() {
  const form = document.querySelector('.composer');
  const area = form.querySelector('textarea');
  const notice = document.querySelector('.notice');
  const noticeText = notice.querySelector('.notice__text');
  const EXAMPLE = t('Olá Alex, tenho um projeto para ti');
  let timers = [];
  let touched = false;
  const clearAll = () => { timers.forEach(clearTimeout); timers = []; };
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  const showNotice = () => {
    gsap.killTweensOf(notice);
    gsap.fromTo(notice, { opacity: 0, y: 14, scale: 0.96, filter: 'blur(8px)' }, { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.9, ease: 'expo.out' });
  };

  const take = () => { touched = true; clearAll(); if (area.value && area.dataset.example) { area.value = ''; form.classList.remove('is-ready'); } delete area.dataset.example; };
  area.addEventListener('focus', take);
  area.addEventListener('input', () => form.classList.toggle('is-ready', area.value.trim().length > 0));
  area.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = area.dataset.example ? '' : area.value.trim();
    if (!text) { area.focus(); return; }
    const message = document.querySelector('.end__form [name="message"]');
    message.value = text;
    area.value = '';
    form.classList.remove('is-ready');
    noticeText.textContent = t('Falta o teu nome e email para enviar.');
    showNotice();
    later(900, () => document.querySelector('a.composer__next').click());
  });

  return {
    play() {
      clearAll();
      if (touched) return;
      gsap.set(notice, { opacity: 0 });
      area.value = '';
      area.dataset.example = '1';
      let i = 0;
      const typeNext = () => {
        area.value = EXAMPLE.slice(0, ++i);
        form.classList.add('is-ready');
        if (i < EXAMPLE.length) later(34 + Math.random() * 40, typeNext);
        else later(520, showNotice);
      };
      later(1300, typeNext);
    },
    stop() {
      clearAll();
      gsap.killTweensOf(notice);
      gsap.to(notice, { opacity: 0, x: 40, filter: 'blur(10px)', duration: 0.38, ease: 'power2.in', onComplete: () => gsap.set(notice, { x: 0 }) });
      if (touched) return;
      later(400, () => { area.value = ''; form.classList.remove('is-ready'); });
    },
  };
}

// contact form: the same endpoint as the portfolio's form
export function waitlist() {
  const form = document.querySelector('.end__form');
  const msg = form.querySelector('.end__msg');
  const btn = form.querySelector('.btn');
  const fail = (text) => {
    form.classList.remove('is-error');
    void form.offsetWidth;
    form.classList.add('is-error');
    msg.textContent = t(text);
  };
  form.addEventListener('input', () => { form.classList.remove('is-error'); msg.textContent = ''; });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = new FormData(form);
    const name = String(d.get('name')).trim();
    const email = String(d.get('email')).trim();
    const message = String(d.get('message')).trim();
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !message) return fail('Preenche o nome, um email válido e a mensagem.');
    if (d.get('consent') !== 'on') return fail('Marca que leste a Política de Privacidade.');
    btn.disabled = true;
    msg.textContent = t('A enviar…');
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message, consent: true, company: d.get('company') }),
      });
      if (!r.ok) throw new Error(String(r.status));
      form.classList.add('is-sent');
      msg.textContent = t('Mensagem enviada. Respondo em 24 horas.');
    } catch {
      btn.disabled = false;
      fail('Não foi possível enviar. Escreve para contacto@alexffb.com.');
    }
  });
}
