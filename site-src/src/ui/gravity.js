// The footer's "Gravity" switch: drops the sign-up rings (and lifts them back up)
export function initGravity({ onChange }) {
  const b = document.querySelector('.gravity');
  b.addEventListener('click', () => {
    const on = b.getAttribute('aria-checked') !== 'true';
    b.setAttribute('aria-checked', String(on));
    onChange(on);
  });
}
