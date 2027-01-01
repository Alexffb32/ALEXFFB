// Text and pieces by milestone: each group has a window in the film and enters/leaves by time (never tied to the scroll).
// One tween per element, with the delay computed: scrolling fast means kill + final state, no text that comes back on its own.
import { gsap } from 'gsap';

const ENTER = { duration: 1.05, ease: 'expo.out' };
const EXIT = { duration: 0.38, ease: 'power2.in' };

export class TextGroup {
  // els: elements; options.from(el, i) returns the starting point (x, y, scale, blur)
  constructor(els, { from, step = 0.06, delay = 0, onEnter, onLeave, live } = {}) {
    this.els = [...els];
    this.from = from || (() => ({ x: 0, y: 16, s: 1, b: 10 }));
    this.step = step;
    this.delay = delay;
    this.onEnter = onEnter;
    this.onLeave = onLeave;
    this.live = live; // element that gets .is-live while the group is in view (visibility and clicks)
    this.shown = false;
    this.els.forEach((el, i) => this.park(el, i));
  }

  park(el, i) {
    const d = this.from(el, i);
    gsap.set(el, { x: d.x, y: d.y, scale: d.s, opacity: 0, filter: `blur(${d.b}px)` });
  }

  show(on, { instant = false } = {}) {
    if (on === this.shown) return;
    this.shown = on;
    gsap.killTweensOf(this.els);
    clearTimeout(this.tLive);
    if (on) {
      if (this.live) this.live.classList.add('is-live');
      this.els.forEach((el, i) => {
        if (instant) { gsap.set(el, { x: 0, y: 0, scale: 1, opacity: 1, filter: 'blur(0px)' }); return; }
        gsap.to(el, { ...ENTER, x: 0, y: 0, scale: 1, opacity: 1, filter: 'blur(0px)', delay: this.delay + i * this.step });
      });
      this.onEnter?.();
    } else {
      this.els.forEach((el, i) => {
        if (instant) { this.park(el, i); return; }
        const d = this.from(el, i);
        gsap.to(el, { ...EXIT, x: d.x * 1.15, y: d.y === 16 ? -10 : d.y * 1.15, scale: d.s, opacity: 0, filter: `blur(${Math.max(8, d.b)}px)` });
      });
      if (this.live) this.tLive = setTimeout(() => !this.shown && this.live.classList.remove('is-live'), instant ? 0 : EXIT.duration * 1000 + 40);
      this.onLeave?.();
    }
  }
}

// pieces around the card: they arrive from outside (in the direction from the center to the piece), blurred and larger,
// as if coming from close to the camera
export function fromOutside(el) {
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2 - innerWidth / 2;
  const cy = r.top + r.height / 2 - innerHeight / 2;
  const len = Math.hypot(cx, cy) || 1;
  const force = Math.min(innerWidth, 1400) * 0.11;
  return { x: (cx / len) * force, y: (cy / len) * force, s: 1.08, b: 14 };
}

// columns beside the face: pinned to the screen, they swap by milestone. On desktop the text stays and the cards take
// turns in a stack (the new one rises out of the blur, the previous one steps back); on mobile the text goes into the stack too.
const HIDDEN = { y: 44, scale: 0.97, opacity: 0, filter: 'blur(12px)' };
const FRONT = { y: 0, scale: 1, opacity: 1, filter: 'blur(0px)' };
const behind = (d) => ({ y: -16 * d, scale: 1 - 0.05 * d, opacity: d === 1 ? 0.42 : 0.14, filter: `blur(${2 * d}px)` });

export class Column {
  constructor(section, { mobile }) {
    this.section = section;
    this.text = section.querySelector('.column__text');
    this.cards = [...section.querySelectorAll('.column__stack .card')];
    this.stack = section.querySelector('.column__stack');
    this.mobile = mobile;
    // the sequence of steps: on mobile the text is the first of the stack
    this.seq = mobile ? [this.text, ...this.cards] : this.cards;
    this.steps = mobile ? this.seq.length : this.cards.length + 1;
    [this.text, ...this.cards].forEach(el => gsap.set(el, HIDDEN));
    this.step = -1;
    this.measure();
    addEventListener('resize', () => this.measure());
  }

  measure() {
    if (this.mobile) return;
    this.stack.style.height = `${Math.max(...this.cards.map(c => c.offsetHeight))}px`;
  }

  // p: progress 0..1 in the scene; live: the scene is in view
  update(p, live, instant) {
    this.section.classList.toggle('is-live', !!(live || this.leaving));
    const step = live ? Math.min(this.steps - 1, Math.floor(p * this.steps)) : -1;
    if (step === this.step) return;
    const prev = this.step;
    this.step = step;
    const moveTo = (el, target, delay = 0) => {
      gsap.killTweensOf(el);
      if (instant) { gsap.set(el, target); return; }
      const entering = target === FRONT;
      gsap.to(el, { ...target, duration: entering ? 1.05 : target === HIDDEN ? 0.42 : 0.8, ease: entering ? 'expo.out' : target === HIDDEN ? 'power2.in' : 'power3.out', delay: delay });
    };
    if (step < 0) {
      // the scene is gone: everything vanishes together (and the section only hides afterwards)
      this.leaving = true;
      [this.text, ...this.cards].forEach(el => { el.classList.remove('is-front'); moveTo(el, HIDDEN); });
      clearTimeout(this.tLeave);
      this.tLeave = setTimeout(() => { this.leaving = false; if (this.step < 0) this.section.classList.remove('is-live'); }, instant ? 0 : 480);
      return;
    }
    this.leaving = false;
    if (!this.mobile) {
      if (prev < 0) moveTo(this.text, FRONT);
      this.text.classList.add('is-front');
    }
    // step k: on desktop, k cards on show (the last one in front); on mobile, the k-th of the sequence in front
    const front = this.mobile ? step : step - 1;
    this.seq.forEach((el, i) => {
      const d = front - i;
      el.classList.toggle('is-front', d === 0);
      const target = d === 0 ? FRONT : d > 0 ? behind(Math.min(d, 2)) : HIDDEN;
      // when the scene arrives, the first card waits for the text to enter
      moveTo(el, target, d === 0 && prev < 0 && !this.mobile ? 0.25 : 0);
    });
  }
}
