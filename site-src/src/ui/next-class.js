// "Next class" in the header: the next class on the schedule from now (today, tomorrow or the weekday)
import { SCHEDULE, DAYS, styleName, hour12 } from '../data.js';

const WEEK = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export function nextClass(now = new Date()) {
  const today = now.getDay();
  const minutes = now.getHours() * 60 + now.getMinutes();
  for (let d = 0; d < 7; d++) {
    const day = WEEK[(today + d) % 7];
    const classes = SCHEDULE.filter((a) => a.day === day)
      .map((a) => ({ ...a, min: Number(a.time.slice(0, 2)) * 60 + Number(a.time.slice(3)) }))
      .filter((a) => d > 0 || a.min > minutes)
      .sort((a, b) => a.min - b.min);
    if (classes.length) {
      const a = classes[0];
      const when = d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : DAYS.find((x) => x.id === day).short;
      return `${when} · ${hour12(a.time)} · ${styleName(a.style)}`;
    }
  }
  return '';
}

export function initNextClass() {
  const el = document.querySelector('[data-next]');
  if (!el) return;
  const update = () => { el.textContent = nextClass(); };
  update();
  setInterval(update, 30000);
}
