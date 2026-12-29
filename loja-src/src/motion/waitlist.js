// Formulários da lista (próxima coleção e rodapé): o mesmo /api/waitlist do resto do site, com consentimento.
import { gsap } from './ease.js';

export function lists() {
  const ok = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
  for (const f of document.querySelectorAll('[data-list]')) {
    const field = f.querySelector('input[name="email"]');
    const consent = f.querySelector('input[name="consent"]');
    const msg = f.querySelector('[data-msg]');
    const txt = f.querySelector('.btn__txt');
    const fail = (t, el) => {
      f.classList.add('is-error');
      msg.textContent = t;
      gsap.fromTo(f, { x: -6 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)', clearProps: 'transform' });
      el?.focus();
    };
    let busy = false;
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (busy || f.classList.contains('is-ok')) return;
      if (!ok(field.value.trim())) return fail('Confirma o email: falta qualquer coisa.', field);
      if (!consent.checked) return fail('Tens de aceitar a Política de Privacidade e os Termos.', consent);
      f.classList.remove('is-error');
      busy = true;
      msg.textContent = 'A enviar…';
      try {
        const r = await fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: field.value.trim(), list: 'newsletter', consent: true, company: f.querySelector('[name="company"]').value }) });
        if (!r.ok) throw new Error(r.status);
        f.classList.add('is-ok');
        msg.textContent = 'Estás dentro. Avisamos assim que a próxima coleção sair.';
        txt.textContent = 'Na lista ✓';
        field.disabled = true;
      } catch { fail('Algo correu mal. Tenta novamente daqui a instantes.'); }
      busy = false;
    });
  }
}
