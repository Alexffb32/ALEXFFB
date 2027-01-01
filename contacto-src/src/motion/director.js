// The director: every frame it reads the scroll, advances the film (with a speed cap and a cut through fog when the scroll
// jumps far), applies the continuous state (window, camera, dispersal, columns) and swaps the text groups by milestone.
// On the desktop wheel, transitions between scenes are guided: one gesture takes the whole trip, in a fixed time.
import { gsap } from 'gsap';
import Lenis from 'lenis';
import { POSES, track, state, easeSine } from './screenplay.js';

const VMAX = 0.85;   // screens per second
const JUMP = 1.6;   // screens: above this the film cuts through fog
const QUIET = 180;  // ms without wheel = gesture over
const EPS = 0.02;
const timeFor = (dist) => Math.min(3.4, 1.5 + dist * 1.4); // ~2.9 s per one-screen transition

export class Director {
  constructor({ stage, groups, columns, reduced, mobile }) {
    this.stage = stage;
    this.groups = groups;
    this.columns = columns;
    this.reduced = reduced;
    this.mobile = mobile;
    this.P = POSES[mobile ? 'mobile' : 'desktop'];
    this.world = document.querySelector('.world');
    this.pane = document.querySelector('.pane');
    this.paper = document.querySelector('.world__paper');
    this.glow = document.querySelector('.pane__glow');
    this.trackEl = document.querySelector('.track');
    this.links = [...document.querySelectorAll('.nav__links a')];
    this.f = 0;
    this.cut = 0; // 0..1, cut fog
    this.cutting = false;
    this.assemble = { v: 0 };
    this.measure();
    addEventListener('resize', () => this.measure());
  }

  measure() {
    this.H = innerHeight;
    // each close-up scene lasts half a screen per step (text and cards swap by milestone)
    const lasts = (c) => c.steps * 0.5;
    this.T = track({ colMemory: lasts(this.columns.memory), colAgents: lasts(this.columns.agents) });
    this.trackEl.style.height = `${(this.T.F + 1) * this.H}px`;
    for (const [id, f] of Object.entries(this.T.anchors)) {
      const a = document.getElementById(id);
      if (a?.classList.contains('anchor')) a.style.top = `${f * this.H}px`;
    }
    this.stage.resize();
  }

  scrollPos() { return this.lenis ? this.lenis.scroll : scrollY; }

  start() {
    if (!this.reduced && !this.mobile) {
      this.lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false });
      gsap.ticker.add(t => this.lenis.raf(t * 1000));
      this.guide();
    }
    gsap.ticker.lagSmoothing(0);
    this.f = this.scrollPos() / this.H;
    this.last = performance.now();
    gsap.ticker.add(() => this.frame());

    // internal links: near, the guided transition; far, the cut
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      const f = this.T.anchors[id];
      if (f === undefined) return;
      e.preventDefault();
      this.goTo(f);
    });
    // opening: the dots arrive from the cloud and assemble the bust
    gsap.to(this.assemble, { v: 1, duration: this.reduced ? 0 : 2.6, ease: 'power2.out', delay: 0.15 });
  }

  goTo(f) {
    const y = f * this.H;
    const dist = Math.abs(f - this.scrollPos() / this.H);
    if (this.lenis) {
      if (dist > JUMP) this.lenis.scrollTo(y, { immediate: true, force: true });
      else this.lenis.scrollTo(y, { duration: timeFor(dist), easing: easeSine, lock: true, force: true });
    } else scrollTo({ top: y, behavior: dist > JUMP || this.reduced ? 'instant' : 'smooth' });
  }

  // guided transitions (wheel): same logic as Colina — arriving by free scroll stops at the end, the next gesture makes the trip
  guide() {
    const lenis = this.lenis;
    let busy = false, lastT = 0, lastAbs = 0, tail = false;
    const go = (u) => {
      busy = true;
      tail = true;
      const dist = Math.abs(u * this.H - lenis.targetScroll) / this.H;
      lenis.scrollTo(u * this.H, { duration: timeFor(dist), easing: easeSine, lock: true, force: true, onComplete: () => { busy = false; } });
    };
    lenis.options.virtualScroll = ({ deltaY, event }) => {
      if (event.type !== 'wheel' || event.ctrlKey || !deltaY) return true;
      const now = performance.now();
      const abs = Math.abs(deltaY);
      const isNew = now - lastT > QUIET || (abs > lastAbs * 1.6 && abs > 12);
      lastT = now;
      lastAbs = abs;
      if (isNew && !busy) tail = false;
      if (busy || tail) { if (event.cancelable) event.preventDefault(); return false; }
      const t = lenis.targetScroll / this.H;
      const tn = t + deltaY / this.H;
      for (const [a, b] of this.T.passages) {
        let target = null;
        if (t < a - EPS && tn > a) target = a;
        else if (t > b + EPS && tn < b) target = b;
        else if (t >= a - EPS && t <= b + EPS) {
          if (deltaY > 0 && t < b - EPS) target = isNew ? b : Math.max(t, a);
          else if (deltaY < 0 && t > a + EPS) target = isNew ? a : Math.min(t, b);
        }
        if (target === null) continue;
        if (event.cancelable) event.preventDefault();
        go(target);
        return false;
      }
      return true;
    };
  }

  // reduced motion: the film only settles on the scenes (inside the close-ups it moves normally), swapping by a fade
  discrete(ft) {
    const T = this.T;
    if (ft >= T.M0 && ft <= T.M1) return ft;
    if (ft >= T.A0 && ft <= T.A1) return ft;
    if (ft < 0.5) return 0;
    if (ft < 1.5) return 1;
    if (ft < T.M0) return T.M0;
    if (ft < T.A0) return ft < (T.M1 + T.A0) / 2 ? T.M1 : T.A0;
    return ft < (T.A1 + T.F) / 2 ? T.A1 : T.F;
  }

  frame() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const T = this.T;
    let ft = Math.min(T.F, Math.max(0, this.scrollPos() / this.H));
    if (this.reduced) ft = this.discrete(ft);

    // the film moves with a cap; too far, it cuts through fog
    const dist = ft - this.f;
    if (Math.abs(dist) > (this.reduced ? 0.25 : JUMP) && !this.cutting) this.cutTo(ft);
    if (!this.cutting) {
      const step = VMAX * dt;
      this.f += Math.abs(dist) <= step ? dist : Math.sign(dist) * step;
    }
    const f = this.f;
    const e = state(f, T, this.P, this.mobile);

    // window that becomes a card
    const j = e.pane;
    const ty = -j.k * (this.mobile ? 3.5 : 1.6) * this.H / 100;
    this.pane.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0) scale(${j.scale.toFixed(4)})`;
    const W = innerWidth, wv = W * j.scale, hv = this.H * j.scale;
    this.stage.viewport((W - wv) / 2, (this.H - hv) / 2 + ty, wv, hv);
    this.pane.style.borderRadius = `${(j.k * 22 / j.scale).toFixed(2)}px`;
    this.pane.style.setProperty('--k', j.k.toFixed(3));
    this.paper.style.opacity = j.paper.toFixed(3);

    // camera and bust
    this.stage.applyPose(e.pose, { disperse: this.reduced ? 0 : e.disperse, assemble: this.assemble.v, gaze: e.gaze });
    const c = this.stage.projectHead();
    this.glow.style.setProperty('--gx', `${c.x.toFixed(2)}%`);
    this.glow.style.setProperty('--gy', `${c.y.toFixed(2)}%`);
    this.glow.style.setProperty('--gs', Math.min(3.2, 2.3 / c.dist).toFixed(3));
    this.glow.style.setProperty('--gb', (1 - e.close * 0.75 - e.disperse * 0.2).toFixed(3));

    // columns: pinned, the step changes by milestone according to progress in the scene
    const { memory, agents } = this.columns;
    const prog = (a, b) => Math.min(0.999, Math.max(0, (f - a) / (b - a)));
    memory.update(prog(T.M0, T.M1), f > T.M0 - 0.12 && f < T.M1 + 0.03, this.cutting);
    agents.update(prog(T.A0, T.A1), f > T.A0 - 0.12 && f < T.A1 + 0.03, this.cutting);

    // groups by milestone
    const g = this.groups;
    const inst = this.cutting;
    g.hero.forEach(x => x.show(f < 0.1 && this.assemble.v > 0.35, { instant: inst }));
    g.cardText.show(f > 0.8 && f < 1.22, { instant: inst });
    g.pieces.show(f > 0.74 && f < 1.2, { instant: inst });
    g.end.forEach(x => x.show(f > T.F - 0.14, { instant: inst }));

    // nav: link of the current scene
    const here = f < T.card + 0.5 ? 'chat' : f < T.A0 - 0.5 ? 'memory' : f < T.F - 0.5 ? 'agents' : '';
    for (const a of this.links) a.classList.toggle('is-here', f > 0.5 && a.getAttribute('href') === `#${here}`);

    this.stage.frame(now / 1000, dt, { comb: this.reduced ? 0 : 1 });
  }

  cutTo(ft) {
    this.cutting = true;
    const n = { v: 0 };
    const draw = () => {
      this.world.style.filter = this.reduced || n.v < 0.01 ? 'none' : `blur(${(n.v * 14).toFixed(1)}px)`;
      this.world.style.opacity = (1 - n.v * (this.reduced ? 1 : 0.85)).toFixed(3);
    };
    gsap.timeline({ onComplete: () => { this.world.style.filter = 'none'; } })
      .to(n, { v: 1, duration: 0.28, ease: 'power2.in', onUpdate: draw })
      .add(() => { this.f = Math.min(this.T.F, Math.max(0, this.reduced ? this.discrete(this.scrollPos() / this.H) : this.scrollPos() / this.H)); })
      .add(() => { this.cutting = false; }, '+=0.06')
      .to(n, { v: 0, duration: 0.5, ease: 'power2.out', onUpdate: draw });
  }
}
