// T-shirt or hoodie: one switch, remembered while the visitor moves around the store
const KEY = 'alexffb-garment';
export const savedGarment = () => { try { return sessionStorage.getItem(KEY) === 'hoodie' ? 'hoodie' : 'tshirt'; } catch { return 'tshirt'; } };

export function garmentSwitch(root, onChange) {
  const options = [...root.querySelectorAll('[data-value]')];
  let current = savedGarment();
  const show = () => options.forEach((b) => {
    const on = b.dataset.value === current;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-checked', String(on));
    b.tabIndex = on ? 0 : -1;
  });
  const pick = (id) => {
    if (id === current) return;
    current = id;
    try { sessionStorage.setItem(KEY, id); } catch { /* no storage */ }
    show();
    onChange(id);
  };
  options.forEach((b) => b.addEventListener('click', () => pick(b.dataset.value)));
  root.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const other = options.find((b) => b.dataset.value !== current);
    pick(other.dataset.value);
    other.focus();
  });
  show();
  return current;
}
