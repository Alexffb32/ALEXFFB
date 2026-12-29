// The weekly schedule: the six days in giant type, from margin to margin, and the chosen day's classes in an
// edge-to-edge list (time and style big; level, studio and teacher small). Each row leads to sign up: on hover
// it turns into a red block with "Free class". The style picker filters the list; the days without that
// style dim and each day shows how many classes it has of it. The Styles wave and the panel's "See it on the schedule"
// arrive here already filtered. Opens on today (Sunday opens Monday).
import { SCHEDULE, DAYS, STYLES, styleName, hour12 } from '../data.js';
import { createPicker } from './picker.js';

const ARROW = '<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M8.5 3l5 5-5 5" stroke="currentColor" stroke-width="1.7" fill="none"/></svg>';

export function initSchedule({ reduced = false } = {}) {
  const section = document.querySelector('.schedule');
  const daysEl = section.querySelector('.schedule__days');
  const list = section.querySelector('.schedule__list');
  const which = section.querySelector('.schedule__summary');
  const status = section.querySelector('.schedule__status');
  const select = section.querySelector('.schedule__style');

  const withClasses = STYLES.filter((m) => SCHEDULE.some((a) => a.style === m.id));
  select.innerHTML = [{ id: 'all', name: 'All styles' }, ...withClasses]
    .map((m) => `<option value="${m.id}">${m.name}</option>`).join('');
  const picker = createPicker(select, () => pick(select.value));

  const tabs = DAYS.map((d) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'day';
    b.id = `tab-${d.id}`;
    b.dataset.day = d.id;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-controls', 'schedule-list');
    b.innerHTML = `<span class="day__name">${d.short}</span><span class="day__n"></span>`;
    daysEl.append(b);
    return b;
  });
  list.id = 'schedule-list';

  const today = new Date().getDay(); // 0 = Sunday
  let day = DAYS[today === 0 ? 0 : today - 1].id;
  let style = 'all';

  const ofDay = (d) => SCHEDULE.filter((a) => a.day === d && (style === 'all' || a.style === style));

  function paintTabs() {
    for (const b of tabs) {
      const n = ofDay(b.dataset.day).length;
      const empty = n === 0;
      const sel = b.dataset.day === day;
      b.setAttribute('aria-selected', String(sel));
      b.tabIndex = sel ? 0 : -1;
      b.disabled = empty;
      b.querySelector('.day__n').textContent = empty ? '' : n;
      const d = DAYS.find((x) => x.id === b.dataset.day);
      b.setAttribute('aria-label', `${d.name}, ${n} ${n === 1 ? 'class' : 'classes'}`);
    }
  }

  function paintList(animated) {
    const classes = ofDay(day);
    const d = DAYS.find((x) => x.id === day);
    list.setAttribute('aria-labelledby', `tab-${day}`);
    list.innerHTML = classes.map((a) => {
      const name = styleName(a.style);
      return `<li><a class="session" href="#signup" aria-label="${name}, ${d.name} at ${hour12(a.time)}, ${a.level}, studio ${a.room} with ${a.teacher}. Book a free class">`
        + `<span class="session__time">${hour12(a.time)}</span><span class="session__style">${name}</span>`
        + `<span class="session__level">${a.level}</span><span class="session__where">Studio ${a.room} · ${a.teacher}</span>`
        + `<span class="session__cta">Free class${ARROW}</span></a></li>`;
    }).join('');
    const n = classes.length;
    const suffix = style === 'all' ? '' : `${styleName(style)} `;
    which.textContent = `${d.name} · ${n} ${suffix}${n === 1 ? 'class' : 'classes'}`;
    status.textContent = `${d.name}: ${n} ${suffix}${n === 1 ? 'class' : 'classes'}.`;
    // the new rows rise in a short cascade (only on a change of day or style; the first paint stays still)
    if (animated && !reduced) {
      [...list.children].forEach((li, i) => li.animate(
        [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
        { duration: 520, delay: i * 35, easing: 'cubic-bezier(0.2, 0.7, 0.1, 1)', fill: 'backwards' },
      ));
    }
  }

  function goToDay(id, focusOn = false) {
    if (id === day) return;
    day = id;
    paintTabs();
    paintList(true);
    if (focusOn) tabs.find((b) => b.dataset.day === id)?.focus();
  }

  function pick(id) {
    if (id !== 'all' && !withClasses.some((m) => m.id === id)) id = 'all';
    style = id;
    picker.define(id);
    // the chosen day without that style: goes to the first day that has it
    if (!ofDay(day).length) day = DAYS.find((d) => ofDay(d.id).length)?.id ?? day;
    paintTabs();
    paintList(true);
  }

  daysEl.addEventListener('click', (e) => {
    const b = e.target.closest('.day');
    if (b && !b.disabled) goToDay(b.dataset.day);
  });
  // arrows between the tabs (the empty ones are skipped)
  daysEl.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const free = tabs.filter((b) => !b.disabled);
    const i = free.findIndex((b) => b.dataset.day === day);
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? free.length - 1
      : (i + (e.key === 'ArrowRight' ? 1 : -1) + free.length) % free.length;
    goToDay(free[j].dataset.day, true);
  });

  // the six words take up the exact width of the inner box: measures at 100 px and scales (the class count has a fixed size)
  function fitDays() {
    daysEl.style.fontSize = '100px';
    const width = daysEl.clientWidth;
    let names = 0, numbers = 0;
    for (const b of tabs) {
      names += b.querySelector('.day__name').getBoundingClientRect().width;
      numbers += b.querySelector('.day__n').getBoundingClientRect().width + 4;
    }
    daysEl.style.fontSize = `${Math.floor(((width * 0.95 - numbers) / Math.max(1, names)) * 100)}px`;
  }

  paintTabs();
  paintList(false);
  fitDays();
  addEventListener('resize', fitDays);
  document.fonts?.ready.then(fitDays);

  return { pick, section, get current() { return style; } };
}
