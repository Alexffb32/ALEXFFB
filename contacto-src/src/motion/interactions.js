// Page interactions: the tags and shortcuts, the copy buttons and the contact form
// (sent to the site's own /api/contact). Touch: the same feedback as a click, with a 70 ms delay.

const t = (s) => (window.alexT ? window.alexT(s) : s);

export function switches() {
  document.querySelectorAll('.column .tag').forEach(b => {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')));
  });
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
