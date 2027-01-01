// A class (or event) panel: native <dialog>, with Esc, click outside and focus trap for free. "See it on the schedule"
// closes the panel and goes to the weekly schedule already filtered by the style.
import { SCHEDULE, DAYS, CATEGORIES, SCHOOL,  } from '../data.js';

const dialog = document.querySelector('.panel');
const img = dialog.querySelector('.panel__img');
const cat = dialog.querySelector('.panel__cat');
const title = dialog.querySelector('.panel__title');
const sub = dialog.querySelector('.panel__sub');
const body = dialog.querySelector('.panel__body');
const times = dialog.querySelector('.panel__times');
const list = dialog.querySelector('.panel__list');
const cta = dialog.querySelector('.panel__actions .button:not(.button--line)');
const viewSchedule = dialog.querySelector('.panel__schedule');
const closeBtn = dialog.querySelector('.panel__close');

export function initPanel({ onOpen, onClose, onViewSchedule }) {
  let current = null;
  let origin = null;

  function open(item, image, opener = document.activeElement) {
    current = item;
    origin = opener;
    img.src = image.src;
    img.width = image.width;
    img.height = image.height;
    img.alt = image.alt ?? '';
    cat.textContent = CATEGORIES.find((c) => c.id === item.category)?.name ?? '';
    title.textContent = item.title;
    sub.textContent = item.subtitle;
    body.textContent = item.text;
    const classes = item.style ? SCHEDULE.filter((a) => a.style === item.style) : [];
    times.hidden = !classes.length;
    viewSchedule.hidden = !classes.length;
    list.replaceChildren(...classes.map((a) => {
      const li = document.createElement('li');
      const day = DAYS.find((d) => d.id === a.day).name;
      li.innerHTML = `<b>${day} · ${a.title}</b><span>${a.level}</span><span>${a.where}</span>`;
      return li;
    }));
    cta.textContent = item.href === 'loja/' ? 'Ver a Merch' : item.href && item.href !== 'contacto/' ? 'Ver portfólio' : 'Entrar em contacto';
    cta.href = item.href ?? 'contacto/';
    cta.target = '_self';
    dialog.querySelector('.panel__text').scrollTop = 0;
    dialog.showModal();
    onOpen?.(item);
  }

  function close() { if (dialog.open) dialog.close(); }

  dialog.addEventListener('close', () => {
    onClose?.(current);
    if (origin && document.contains(origin) && origin !== document.body) origin.focus({ preventScroll: true });
  });
  // a click on the dark backdrop (outside the box) closes it
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
  closeBtn.addEventListener('click', close);
  viewSchedule.addEventListener('click', () => {
    const m = current?.style;
    origin = null;
    close();
    if (m) onViewSchedule?.(m);
  });

  return { open, close, get isOpen() { return dialog.open; } };
}
