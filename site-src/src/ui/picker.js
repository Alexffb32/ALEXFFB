// Custom picker in place of the <select> (the system list doesn't match the page). The HTML <select> remains
// the source of truth; on top of it go a button with the chosen text and a card with the options, in <body> (it sits
// above the sheet and the header). Accessible combobox pattern: focus stays on the button; arrows, Home and End move
// through the options, Enter or space pick, Esc closes, a letter jumps to the option.
let serial = 0;

export function createPicker(select, onChange) {
  const label = select.closest('label');
  const name = select.getAttribute('aria-label') || select.name;
  const id = `picker-${++serial}`;

  const box = document.createElement('span');
  box.className = 'picker-box';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'picker';
  button.setAttribute('role', 'combobox');
  button.setAttribute('aria-haspopup', 'listbox');
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', id);
  button.setAttribute('aria-label', name);
  button.innerHTML = '<span class="picker__text"></span><svg class="picker__arrow" viewBox="0 0 12 8" aria-hidden="true"><path d="M1.5 1.5 6 6l4.5-4.5"/></svg>';
  const txt = button.firstChild;

  // the options card lives in <body>: that way it sits above everything (including the objects that come back at the end of the page)
  const list = document.createElement('ul');
  list.className = 'picker__list';
  list.id = id;
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', name);
  list.dataset.lenisPrevent = ''; // the wheel scrolls the list, not the page
  const ops = [...select.options].map((o, i) => {
    const li = document.createElement('li');
    li.className = 'picker__option';
    li.id = `${id}-${i}`;
    li.setAttribute('role', 'option');
    li.textContent = o.text;
    list.append(li);
    return li;
  });

  (label || select).replaceWith(box);
  select.hidden = true;
  box.append(select, button);
  document.body.append(list);

  let isOpen = false, active = 0;
  function paint() {
    txt.textContent = select.options[select.selectedIndex]?.text ?? '';
    ops.forEach((li, i) => li.setAttribute('aria-selected', String(i === select.selectedIndex)));
  }
  function logo(i) {
    active = (i + ops.length) % ops.length;
    ops.forEach((li, k) => li.classList.toggle('is-active', k === active));
    button.setAttribute('aria-activedescendant', ops[active].id);
  }
  // below the button, centered on it; upward if it doesn't fit below; without going off the sides of the screen
  function place() {
    const rb = button.getBoundingClientRect();
    const w = list.offsetWidth, h = list.offsetHeight;
    const above = rb.bottom + 14 + h > innerHeight - 8 && rb.top - 14 - h > 70;
    const x = Math.max(10, Math.min(innerWidth - w - 10, rb.left + rb.width / 2 - w / 2));
    const y = above ? rb.top - 14 - h : rb.bottom + 14;
    list.classList.toggle('is-above', above);
    list.style.left = `${Math.round(x + scrollX)}px`;
    list.style.top = `${Math.round(y + scrollY)}px`;
    // the card grows out of the middle of the button
    list.style.transformOrigin = `${Math.round(rb.left + rb.width / 2 - x)}px ${above ? '100%' : '0'}`;
  }
  function open() {
    if (isOpen) return;
    isOpen = true;
    button.focus({ preventScroll: true }); // Safari doesn't focus a button on click, and it's the button that listens to the keyboard
    logo(select.selectedIndex);
    place();
    list.classList.add('is-open');
    box.classList.add('is-open');
    button.setAttribute('aria-expanded', 'true');
  }
  function close() {
    if (!isOpen) return;
    isOpen = false;
    list.classList.remove('is-open');
    box.classList.remove('is-open');
    button.setAttribute('aria-expanded', 'false');
    button.removeAttribute('aria-activedescendant');
  }
  function pick(i) {
    if (i !== select.selectedIndex) {
      select.selectedIndex = i;
      paint();
      // the new text comes in rising
      txt.animate([{ transform: 'translateY(0.35em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(0.2, 0.7, 0.1, 1)' });
      onChange?.(select);
    }
    close();
  }

  button.addEventListener('click', () => (isOpen ? close() : open()));
  list.addEventListener('pointermove', (ev) => {
    const li = ev.target.closest('.picker__option');
    if (li) logo(ops.indexOf(li));
  });
  // with the mouse, focus stays on the button. On touch you can't hold focus without losing the click: the button loses
  // focus when the finger touches the list, so closing on blur waits for the finger to leave (inList)
  let inList = false;
  list.addEventListener('pointerdown', (ev) => {
    inList = true;
    if (ev.pointerType === 'mouse') ev.preventDefault();
  });
  addEventListener('pointerup', () => setTimeout(() => { inList = false; }, 60));
  addEventListener('pointercancel', () => { inList = false; });
  list.addEventListener('click', (ev) => {
    const li = ev.target.closest('.picker__option');
    if (!li) return;
    pick(ops.indexOf(li));
    button.focus({ preventScroll: true });
  });

  let typed = '', clock = 0;
  button.addEventListener('keydown', (ev) => {
    const k = ev.key;
    if (k === 'ArrowDown' || k === 'ArrowUp') {
      ev.preventDefault();
      if (!isOpen) open(); else logo(active + (k === 'ArrowDown' ? 1 : -1));
    } else if ((k === 'Home' || k === 'End') && isOpen) {
      ev.preventDefault();
      logo(k === 'Home' ? 0 : ops.length - 1);
    } else if (k === 'Enter' || k === ' ') {
      ev.preventDefault();
      if (isOpen) pick(active); else open();
    } else if (k === 'Escape' && isOpen) {
      ev.preventDefault();
      close();
    } else if (k === 'Tab') {
      close();
    } else if (k.length === 1 && /\S/.test(k) && !ev.metaKey && !ev.ctrlKey) {
      // a letter: the option that starts with it
      typed += k.toLowerCase();
      clearTimeout(clock);
      clock = setTimeout(() => { typed = ''; }, 600);
      const i = [...select.options].findIndex((o) => o.text.toLowerCase().startsWith(typed));
      if (i >= 0) { if (isOpen) logo(i); else pick(i); }
    }
  });
  button.addEventListener('blur', () => { if (!inList) close(); });
  document.addEventListener('pointerdown', (ev) => {
    if (isOpen && !box.contains(ev.target) && !list.contains(ev.target)) close();
  });
  addEventListener('resize', () => { if (isOpen) place(); });
  select.addEventListener('change', paint);
  paint();

  return {
    /** picks the option with this value, without opening anything */
    define(val) {
      const i = [...select.options].findIndex((o) => o.value === val);
      if (i < 0) return;
      select.selectedIndex = i;
      paint();
    },
  };
}
