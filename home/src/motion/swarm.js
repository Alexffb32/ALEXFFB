// The swarm: agents build the page in front of the viewer, like colleagues in a multiplayer editor.
//
// Each [data-layer] is a layer. Building a layer takes two tasks:
//   1. skeleton: an agent goes to its corner and drags the selection box to the opposite corner (live measurement), and the
//      box keeps the gray placeholder;
//   2. content: an agent (sometimes another one) comes back and applies the layer: types the text, lights up the title, shows the
//      block, reveals the photo in gray and then in color, lights up the background.
// Layers are grouped into builds ([data-assembly]; on mobile also [data-part]), which start when they enter the
// screen. Agents pick up skeletons first and then contents, the closest to where they are. A layer inside
// another waits for the outer one; the background (frame) waits for all the others in the build.
//
// Scrolling during the hero build speeds it up (5×); a build that leaves the screen closes immediately. ?ready and reduced
// motion open the page already built.
import { gsap } from 'gsap';
import { COLORS, createAgents, freshAgent, mode, go, stop, click } from './agents.js';
import { box, clearTags } from './boxes.js';
import { split, typeOut, join } from './typing.js';

const root = document.documentElement;
const mobile = matchMedia('(max-width: 760px)');
const rand = (a, b) => a + Math.random() * (b - a);
const clock = () => gsap.globalTimeline.time();
const wait = (s) => new Promise((res) => { gsap.to({}, { duration: s, onComplete: () => res(true), onInterrupt: () => res(false) }); });
const animate = (target, vars) => new Promise((res) => { gsap.to(target, { ...vars, onComplete: () => res(true), onInterrupt: () => res(false) }); });
const rectDoc = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
};
const naScreen = (el) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < innerHeight && r.width > 0;
};

export function swarm(bar) {
  window.__swarm = true;

  const layers = [...document.querySelectorAll('[data-layer]')].map((el, i) => ({
    el, i,
    type: el.dataset.layer,
    shell: !!el.querySelector('[data-layer]'),
    state: 'hide',
    parent: null, group: null, box: null, html: null, div: null, r: null,
  }));
  const byEl = new Map(layers.map((c) => [c.el, c]));
  for (const c of layers) {
    const p = c.el.parentElement?.closest('[data-layer]');
    c.parent = p ? byEl.get(p) : null;
  }
  bar.total(layers.length);

  // page already built: ?ready or reduced motion
  if (!root.classList.contains('build')) {
    bar.agents(mobile.matches ? 8 : 18, COLORS);
    bar.layers(layers.length);
    bar.state('built');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) root.classList.add('without-agents');
    bar.aoRedo(() => {
      const u = new URL(location.href);
      u.searchParams.delete('ready');
      location.href = u.toString();
    });
    bar.aoTour(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' }));
    return;
  }

  const stage = document.createElement('div');
  stage.className = 'swarm';
  stage.setAttribute('aria-hidden', 'true');
  document.body.append(stage);

  const n = mobile.matches ? 8 : 18;
  const { list: ags } = createAgents(n, stage);
  bar.agents(n, COLORS);

  let generation = 0;
  let queue = [];
  let groups = [];
  let done = 0;
  let introAlive = false;
  let firstCarry = false;
  let base = 1;
  let turbo = 1;
  let emTour = false;
  let scrollTour = null;
  let ioEnter = null;
  let ioExit = null;
  let tests = [];       // components an agent tests after building (tabs, filter)
  let testing = 0;
  let finale = null;      // the contact button: at the end, the agents gather around it
  let heading = 0;          // changes when idle agents should switch destination
  let work = 0;      // time (ms) with a build in progress, for the bar at the end
  let since = null;
  const clockTurnOn = () => { if (since == null) since = performance.now(); };
  const clockTurnOff = () => { if (since != null) { work += performance.now() - since; since = null; } };

  // signal that "there is news in the queue": wakes idle agents
  let signal;
  let news = new Promise((r) => (signal = r));
  const notify = () => { const s = signal; news = new Promise((r) => (signal = r)); s(); };
  const applyVel = () => gsap.globalTimeline.timeScale(base * turbo);

  // ---------- builds ----------
  function buildGroups() {
    const sel = mobile.matches ? '[data-assembly], [data-part]' : '[data-assembly]';
    const map = new Map([...document.querySelectorAll(sel)].map((el) => [el, { el, layers: [], state: 'wait', initial: false }]));
    for (const c of layers) {
      const g = map.get(c.el.closest(sel));
      c.group = g ?? null;
      g?.layers.push(c);
    }
    groups = [...map.values()].filter((g) => g.layers.length);
  }

  function begin(g) {
    if (g.state !== 'wait') return;
    g.state = 'building';
    g.initial = firstCarry;
    bar.state('building');
    clockTurnOn();
    arrive(g);
    // out of place: the element is born offset and an agent drags it until it snaps (before measuring any box)
    for (const c of g.layers) {
      if (c.state === 'built' || !c.el.dataset.adjust) continue;
      const k = mobile.matches ? 0.5 : 1;
      const [dx, dy] = c.el.dataset.adjust.split(',').map((n) => Number(n) * k);
      c.adjustment = [dx, dy];
      gsap.set(c.el, { x: dx, y: dy });
    }
    const fresh = [];
    const dups = new Map();
    for (const c of g.layers) {
      if (c.state === 'built') continue;
      const r = rectDoc(c.el);
      if (r.w < 1 || r.h < 1) { finish(c, true); continue; } // hidden at this screen size
      c.r = r;
      // repeated list item: has no skeleton, comes from a copy of a finished item
      const u = unitDup(c.el);
      if (u) {
        if (!dups.has(u)) dups.set(u, []);
        dups.get(u).push(c);
        continue;
      }
      // the marked word has no skeleton: the agent selects it and paints it after the sentence has been typed
      if (c.type === 'brand') queue.push({ phase: 'content', c, g, em: 0, x: r.x, y: r.y });
      else fresh.push({ phase: 'skeleton', c, g, em: 0, x: r.x, y: r.y });
    }
    // parallel build: the cards' boxes go out first, each with one agent
    if (g.el.closest('[data-parallel]')) fresh.sort((a, b) => b.c.shell - a.c.shell);
    queue.push(...fresh);
    for (const [u, cs] of dups) {
      const r = rectDoc(u);
      queue.push({ phase: 'duplicate', u, cs, g, em: 0, x: r.x, y: r.y });
    }
    if (g.state === 'building' && g.layers.every((c) => c.state === 'built')) endDoGroup(g);
    notify();
  }

  function endDoGroup(g) {
    g.state = 'built';
    queue = queue.filter((t) => t.g !== g);
    if (turbo !== 1 && !introAlive && !groups.some((x) => x.initial && x.state === 'building')) { turbo = 1; applyVel(); }
    if (!g.forced) {
      // built in front of the viewer: an agent tests the components; on contact, everyone gathers at the button
      for (const el of g.el.querySelectorAll('[data-test]')) {
        if (!('played' in el.dataset)) tests.push({ phase: 'test', el, g, seq: el.dataset.test === 'drag' ? null : el.dataset.test.split(',').map(Number) });
      }
      if ('finale' in g.el.dataset) { finale = g.el.querySelector('[data-target]') ?? g.el; heading++; }
    }
    if (!groups.some((x) => x.state === 'building')) {
      clockTurnOff();
      if (done >= layers.length) { bar.end(ags.length, Math.round(work / 100) / 10); heading++; } // page done: the queue starts
      else bar.state('halted');
    }
    notify();
  }

  // closes the build immediately (left the screen, window resized)
  function complete(g) {
    if (g.state === 'built') return;
    g.forced = true;
    stripGhosts(g);
    for (const c of g.layers) finish(c, true);
    if (g.state !== 'built') endDoGroup(g);
  }

  function finish(c, fast = false) {
    if (c.state === 'built') return;
    c.state = 'built';
    const el = c.el;
    if (c.div) { join(c.div); c.div = null; }
    if (c.html != null) { el.innerHTML = c.html; c.html = null; }
    if (fast) { el.classList.add('c-ja'); setTimeout(() => el.classList.remove('c-ja'), 80); }
    gsap.killTweensOf(el);
    gsap.set(el, { clearProps: 'opacity,filter,transform' });
    el.classList.remove('c-alive');
    el.classList.add('c-built');
    c.box?.some(fast);
    c.box = null;
    done++;
    bar.layers(done);
    const g = c.group;
    if (g && g.state !== 'built' && g.layers.every((x) => x.state === 'built')) endDoGroup(g);
    else notify();
  }

  // ---------- queue ----------
  // pick order: the title and the background (the flip from sketch to page) jump the queue; then all the
  // skeletons; then the contents
  function available() {
    const t0 = clock();
    const urgent = [];
    const left = [];
    const con = [];
    for (const t of queue) {
      if (t.g.state !== 'building' || t.em > t0) continue;
      if (t.phase === 'skeleton') { left.push(t); continue; }
      if (t.phase === 'duplicate') { if (sourceDe(t.u)) left.push(t); continue; }
      const c = t.c;
      if (c.parent && c.parent.state !== 'built') continue;
      if (c.type === 'frame' && !bgCanTurnOn(t.g)) continue;
      (c.type === 'title' || c.type === 'frame' ? urgent : con).push(t);
    }
    return urgent.length ? urgent : left.length ? left : con;
  }

  // the background lights up right after the title (or, with no title, with half the build done): the gray of the sketch does not
  // last until the end, and the rest finishes coming in over the dark background
  function bgCanTurnOn(g) {
    const others = g.layers.filter((x) => x.type !== 'frame');
    const titles = others.filter((x) => x.type === 'title');
    if (titles.length) return titles.every((x) => x.state === 'built');
    return others.filter((x) => x.state === 'built').length >= others.length * 0.5;
  }

  // a test only goes out when the component is fully on screen (otherwise nobody sees the agent testing)
  const whole = (el) => {
    const r = el.getBoundingClientRect();
    return r.top > 56 && r.bottom < innerHeight - 70;
  };
  const testFree = () => tests.find((t) => whole(t.el));
  const hasWork = () => available().length > 0 || !!testFree();

  // whatever has already gone above the screen (the person scrolled down mid-build) closes immediately: no
  // agent crosses the page back to build a piece nobody is looking at
  function prunePasses() {
    const toClose = [];
    queue = queue.filter((t) => {
      if (t.phase === 'test' || t.g.state !== 'building') return true;
      const el = t.c?.el ?? t.u;
      if (!el || el.getBoundingClientRect().bottom >= 0) return true;
      toClose.push(t);
      return false;
    });
    for (const t of toClose) {
      if (t.phase === 'duplicate') t.cs.forEach((c) => finish(c, true));
      else finish(t.c, true);
    }
  }

  function grab(a) {
    prunePasses();
    const pool = available().slice(0, 5);
    if (!pool.length) {
      const t = testFree();
      if (t) tests.splice(tests.indexOf(t), 1);
      return t ?? null;
    }
    let best = pool[0];
    let md = Infinity;
    for (const t of pool) {
      const d = Math.hypot(t.x - a.x, t.y - a.y);
      if (d < md) { md = d; best = t; }
    }
    queue.splice(queue.indexOf(best), 1);
    return best;
  }

  // ---------- tasks ----------
  async function skeleton(a, { c, g }, gen) {
    const isAlive = () => gen === generation && g.state === 'building' && c.state !== 'built';
    const r = c.r;
    if (!(await go(a, r.x, r.y)) || !isAlive()) return;
    mode(a, 'aim');
    const large = r.w * r.h > 9000;
    const cx = box(stage, r, {
      icon: c.type === 'photo' || c.type === 'title' || c.type === 'frame' || (c.type === 'block' && !c.shell && large),
      bg: c.type === 'frame' ? c.el : null,
      large: r.w * r.h > 60000,
    });
    c.box = cx;
    const p = { k: 0 };
    const dur = Math.min(0.7, Math.max(0.2, 0.16 + Math.sqrt(r.w * r.h) / 1600));
    const ok = await animate(p, {
      k: 1,
      duration: dur,
      ease: 'power2.inOut',
      onUpdate() {
        const w = r.w * p.k, h = r.h * p.k;
        a.x = r.x + w;
        a.y = r.y + h;
        cx.size(w, h);
      },
    });
    mode(a, 'arrow');
    if (!ok || !isAlive()) return;
    cx.fixed();
    c.state = 'skeleton';
    const delay = rand(0.3, 0.9);
    queue.push({ phase: 'content', c, g, em: clock() + delay, x: r.x + Math.min(r.w, 40), y: r.y + Math.min(r.h, 30) });
    gsap.delayedCall(delay, notify);
  }

  async function content(a, { c, g }, gen) {
    const isAlive = () => gen === generation && g.state === 'building' && c.state !== 'built';
    if (c.type === 'text') {
      c.div = split(c.el);
      const u0 = c.div.units.find((u) => u.textContent.trim()) ?? c.div.units[0];
      if (!u0) return finish(c);
      const r0 = u0.getBoundingClientRect();
      if (!(await go(a, r0.left + scrollX + 4, r0.top + scrollY + r0.height * 0.75)) || !isAlive()) return;
      mode(a, 'text');
      c.box?.typing();
      c.el.classList.add('c-alive');
      const source = parseFloat(getComputedStyle(c.el).fontSize) || 16;
      const ok = await typeOut(c.div, a, stage, source);
      mode(a, 'arrow');
      if (ok && isAlive() && c.adjustment) await adjust(a, c, isAlive);
      if (ok && isAlive()) finish(c);
      return;
    }
    if (c.type === 'brand') {
      if ((await applyBrand(a, c, isAlive)) && isAlive()) finish(c);
      return;
    }
    const r = rectDoc(c.el);
    const px = r.x + r.w * rand(0.3, 0.7);
    const py = r.y + Math.min(r.h, innerHeight * 0.8) * rand(0.3, 0.7);
    if (!(await go(a, px, py)) || !isAlive()) return;
    click(a, stage);
    if (c.type === 'title') await lightUpTitle(c);
    else if (c.type === 'photo') await revealPhoto(c);
    else if (c.type === 'frame') await revealFrame(c);
    else await revealBlock(c);
    if (isAlive() && c.adjustment) await adjust(a, c, isAlive);
    if (isAlive()) finish(c);
  }

  // marked word: the agent selects the word (dragged blue box) and paints the red block behind it
  async function applyBrand(a, c, isAlive) {
    const r0 = rectDoc(c.el);
    const r = { x: r0.x - 3, y: r0.y, w: r0.w + 6, h: r0.h };
    if (!(await go(a, r.x, r.y)) || !isAlive()) return false;
    mode(a, 'aim');
    const cx = box(stage, r);
    c.box = cx;
    const p = { k: 0 };
    const ok = await animate(p, {
      k: 1,
      duration: 0.32,
      ease: 'power2.inOut',
      onUpdate() {
        const w = r.w * p.k, h = r.h * p.k;
        a.x = r.x + w;
        a.y = r.y + h;
        cx.size(w, h);
      },
    });
    mode(a, 'arrow');
    if (!ok || !isAlive()) return false;
    cx.el.classList.add('fixed');
    if (!(await wait(0.25)) || !isAlive()) return false;
    click(a, stage);
    c.el.classList.add('c-built');
    cx.some(false, 0.45);
    c.box = null;
    return wait(0.5);
  }

  // test of a finished component: the agent clicks the buttons in sequence and, if something changed, goes back to the
  // first one. Stops if the person touches the component or it leaves the screen.
  async function runTest(a, t, gen) {
    if (!t.seq) return dragTo(a, t, gen);
    const { el, seq } = t;
    testing++;
    const bts = [...el.querySelectorAll('button')];
    const can = () => gen === generation && !('played' in el.dataset) && naScreen(el);
    let moved = false;
    try {
      if (!(await wait(0.3))) return;
      for (const i of seq) {
        const b = bts[i];
        if (!b || !can()) break;
        const r = rectDoc(b);
        if (!(await go(a, r.x + r.w * rand(0.35, 0.65), r.y + r.h * 0.62)) || !can()) break;
        click(a, stage);
        b.click();
        moved = i !== 0;
        if (!(await wait(i === 0 ? 0.3 : 1.3))) break;
      }
    } finally {
      if (moved && gen === generation && !('played' in el.dataset)) bts[0]?.click();
      testing--;
      notify();
    }
  }

  // comparison: the agent grabs the handle, drags it almost to one side, almost to the other and returns it to the middle
  async function dragTo(a, { el }, gen) {
    testing++;
    const can = () => gen === generation && !('played' in el.dataset) && naScreen(el);
    const point = (p) => { const r = rectDoc(el); return [r.x + (r.w * p) / 100, r.y + r.h / 2 + 6]; };
    try {
      if (!(await wait(0.3))) return;
      let [x, y] = point(el.__p ?? 50);
      if (!(await go(a, x, y)) || !can()) return;
      click(a, stage);
      el.classList.add('dragging');
      for (const target of [16, 84, 50]) {
        const o = { p: el.__p ?? 50 };
        const ok = await animate(o, {
          p: target,
          duration: Math.max(0.4, Math.abs(target - o.p) / 55),
          ease: 'power2.inOut',
          onUpdate() {
            if (!can()) return;
            el.__put(o.p);
            [a.x, a.y] = point(o.p);
          },
        });
        if (!ok || !can()) break;
        if (!(await wait(target === 50 ? 0.1 : 0.45))) break;
      }
    } finally {
      el.classList.remove('dragging');
      testing--;
      notify();
    }
  }

  // ---------- duplicate ----------
  // List with data-duplicate: the first item is built from scratch; each of the others comes from a copy. An agent
  // selects a finished item, drags the copy (with the copy cursor) to the new item's spot and drops it; the structure stays
  // (backgrounds, rules, icons) and the content swaps: the texts are typed again and the image is revealed.
  const unitDup = (el) => {
    const u = el.closest('[data-duplicate] > *');
    return u && u !== u.parentElement.firstElementChild ? u : null;
  };
  const layersDe = (u) => [u, ...u.querySelectorAll('[data-layer]')].map((e) => byEl.get(e)).filter(Boolean);
  const unitBuilt = (u) => { const cs = layersDe(u); return cs.length > 0 && cs.every((c) => c.state === 'built'); };
  // the copy source: the closest finished item, preferably the one above
  function sourceDe(u) {
    const siblings = [...u.parentElement.children].filter((e) => e !== u && !e.classList.contains('ghost'));
    const i = siblings.findIndex((e) => e.compareDocumentPosition(u) & Node.DOCUMENT_POSITION_PRECEDING);
    const before = (i < 0 ? siblings : siblings.slice(0, i)).reverse();
    const visible = (e) => e.getBoundingClientRect().bottom > 0;
    return before.find((e) => unitBuilt(e) && visible(e)) ?? siblings.find((e) => unitBuilt(e) && visible(e)) ?? null;
  }
  const ghosts = new Set();
  // the list becomes position: relative while it has copies inside; several copies can be in the same list at the same
  // time, so it only goes back to normal when the last one leaves (otherwise the others lose their reference and jump)
  const emCopy = new Map();
  const holdParent = (parent) => {
    const n = emCopy.get(parent) ?? 0;
    if (n === 0 && getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
    emCopy.set(parent, n + 1);
  };
  const releaseParent = (parent) => {
    const n = (emCopy.get(parent) ?? 1) - 1;
    if (n <= 0) { emCopy.delete(parent); parent.style.position = ''; } else emCopy.set(parent, n);
  };
  function strip(f) {
    if (f.el) { gsap.killTweensOf(f.el); f.el.remove(); }
    f.cx?.some(true);
    if (f.parent) { releaseParent(f.parent); f.parent = null; }
    ghosts.delete(f);
  }
  const stripGhosts = (g) => { for (const f of [...ghosts]) if (!g || f.g === g) strip(f); };
  function copy(src) {
    const el = src.cloneNode(true);
    for (const e of [el, ...el.querySelectorAll('*')]) {
      e.removeAttribute('id');
      e.removeAttribute('data-layer');
      e.removeAttribute('data-test');
      e.removeAttribute('aria-controls');
      e.classList.remove('sel', 'c-alive');
    }
    el.classList.add('ghost');
    el.setAttribute('aria-hidden', 'true');
    el.inert = true;
    return el;
  }

  async function duplicate(a, t, gen) {
    const { u, cs, g } = t;
    const isAlive = () => gen === generation && g.state === 'building';
    const src = sourceDe(u);
    if (!src) { queue.push(t); return; }
    const rs = rectDoc(src), rt = rectDoc(u);
    const ox = Math.min(rs.w * 0.4, 90), oy = Math.min(rs.h * 0.45, 34);
    if (!(await go(a, rs.x + ox, rs.y + oy)) || !isAlive()) { if (isAlive()) queue.push(t); return; }
    // select the source
    const cx = box(stage, rs);
    cx.size(rs.w, rs.h);
    cx.el.classList.add('fixed');
    const f = { g, cx, el: null, parent: null };
    ghosts.add(f);
    if (!(await wait(0.16)) || !isAlive()) return strip(f);
    // the copy, inside the same parent (keeps the styles that depend on it), on top of everything
    mode(a, 'copy');
    click(a, stage);
    const parent = u.parentElement;
    holdParent(parent);
    f.parent = parent;
    const rp = parent.getBoundingClientRect();
    const ghostEl = copy(src);
    Object.assign(ghostEl.style, {
      position: 'absolute',
      left: `${rs.x - scrollX - rp.left - parent.clientLeft + parent.scrollLeft}px`,
      top: `${rs.y - scrollY - rp.top - parent.clientTop + parent.scrollTop}px`,
      width: `${rs.w}px`,
      height: `${rs.h}px`,
      margin: '0',
      zIndex: '5',
      pointerEvents: 'none',
    });
    f.el = ghostEl;
    parent.append(ghostEl);
    const dx = rt.x - rs.x, dy = rt.y - rs.y;
    const p = { k: 0 };
    const ok = await animate(p, {
      k: 1,
      duration: Math.min(1.1, Math.max(0.5, 0.42 + Math.hypot(dx, dy) / 1500)),
      ease: 'power2.inOut',
      onUpdate() {
        const x = dx * p.k, y = dy * p.k;
        ghostEl.style.transform = `translate(${x}px, ${y}px)`;
        cx.el.style.transform = `translate(${rs.x + x}px, ${rs.y + y}px)`;
        a.x = rs.x + x + ox;
        a.y = rs.y + y + oy;
      },
    });
    mode(a, 'arrow');
    if (!ok || !isAlive()) return strip(f);
    click(a, stage);
    // drop: the new item's structure appears under the copy, which disappears; the content goes to the queue
    for (const c of cs) {
      if (c.state === 'built') continue;
      if (c.type === 'text' || c.type === 'photo') {
        c.state = 'skeleton';
        const r = rectDoc(c.el);
        queue.push({ phase: 'content', c, g, em: clock() + rand(0.15, 0.5), x: r.x, y: r.y });
      } else {
        finish(c);
      }
    }
    cx.some(false, 0.3);
    f.cx = null;
    gsap.to(ghostEl, {
      opacity: 0,
      duration: 0.28,
      ease: 'power1.out',
      onComplete: () => strip(f),
    });
    gsap.delayedCall(0.5, notify);
  }

  // ---------- adjust ----------
  // data-adjust="dx,dy": the element is born offset; once built, an agent selects it and drags it back. Near the
  // spot it snaps, and the alignment guide line (pink, as in an editor) flashes on the aligned edge.
  function guide(r, vertical) {
    const el = document.createElement('i');
    el.className = 'guide';
    if (vertical) Object.assign(el.style, { left: `${r.x}px`, top: `${r.y - 70}px`, width: '1px', height: `${r.h + 140}px` });
    else Object.assign(el.style, { left: `${r.x - 90}px`, top: `${r.y}px`, width: `${r.w + 180}px`, height: '1px' });
    stage.append(el);
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.08 });
    gsap.to(el, { opacity: 0, duration: 0.35, delay: 0.55, onComplete: () => el.remove(), onInterrupt: () => el.remove() });
  }

  async function adjust(a, c, isAlive) {
    c.box?.some(false, 0.2);
    c.box = null;
    const el = c.el;
    const [dx, dy] = c.adjustment;
    const r = rectDoc(el); // still offset
    const ox = r.w * rand(0.35, 0.6), oy = Math.min(r.h * 0.5, 60);
    if (!(await wait(rand(0.15, 0.35))) || !isAlive()) return;
    if (!(await go(a, r.x + ox, r.y + oy)) || !isAlive()) return;
    const cx = box(stage, r);
    cx.size(r.w, r.h);
    cx.el.classList.add('fixed');
    if (!(await wait(0.14)) || !isAlive()) return cx.some(true);
    click(a, stage);
    const p = { k: 0 };
    const follow = () => {
      const x = dx * (1 - p.k), y = dy * (1 - p.k);
      gsap.set(el, { x, y });
      cx.el.style.transform = `translate(${r.x - dx * p.k}px, ${r.y - dy * p.k}px)`;
      a.x = r.x - dx * p.k + ox;
      a.y = r.y - dy * p.k + oy;
    };
    // drag almost to the spot...
    let ok = await animate(p, { k: 0.86, duration: Math.min(0.9, 0.45 + Math.hypot(dx, dy) / 400), ease: 'power2.inOut', onUpdate: follow });
    if (!ok || !isAlive()) return cx.some(true);
    // ...and snap, with the guide on the edge that aligned
    const end = { x: r.x - dx, y: r.y - dy, w: r.w, h: r.h };
    if (dx) guide(end, true);
    if (dy) guide(end, false);
    ok = await animate(p, { k: 1, duration: 0.1, ease: 'power1.out', onUpdate: follow });
    cx.some(false, 0.35);
    if (ok && isAlive()) await wait(0.2);
  }

  // reinforcement: when a lower section starts, new agents arrive from the edges of the screen
  function arrive(g) {
    if (!g.el.dataset.reinforce || g.reinforced) return;
    g.reinforced = true;
    const k = mobile.matches ? 1 : Number(g.el.dataset.reinforce);
    for (let j = 0; j < k; j++) {
      const a = freshAgent(ags.length, stage);
      const left = Math.random() < 0.5;
      a.x = scrollX + (left ? -24 : innerWidth + 24);
      a.y = scrollY + innerHeight * rand(0.25, 0.85);
      ags.push(a);
      life(a, generation);
    }
    bar.agents(ags.length, COLORS);
  }

  // title: the letters light up in a loose order, flickering like a neon sign turning on
  function lightUpTitle(c) {
    const el = c.el;
    c.html = el.innerHTML;
    el.innerHTML = [...el.textContent].map((l) => `<span class="letter">${l}</span>`).join('');
    el.classList.add('c-alive');
    c.box?.some(false, 0.5);
    const letters = gsap.utils.shuffle([...el.querySelectorAll('.letter')]);
    const tl = gsap.timeline();
    letters.forEach((l, i) => {
      tl.to(l, {
        keyframes: [
          { opacity: 1, duration: 0.04 },
          { opacity: 0.15, duration: 0.05 },
          { opacity: 1, duration: 0.04 },
          { opacity: 0.5, duration: 0.07 },
          { opacity: 1, duration: 0.12 },
        ],
        ease: 'none',
      }, i * 0.07 + Math.random() * 0.03);
    });
    return new Promise((res) => { tl.eventCallback('onComplete', () => res(true)); tl.eventCallback('onInterrupt', () => res(false)); });
  }

  // photo: comes in gray and dark, then the red of the background lights up
  async function revealPhoto(c) {
    const el = c.el;
    gsap.set(el, { opacity: 0, filter: 'grayscale(1) brightness(0.7) contrast(1.1)' });
    el.classList.add('c-alive');
    c.box?.typing();
    if (!(await animate(el, { opacity: 1, duration: 0.4, ease: 'power1.out' }))) return;
    if (!(await wait(0.45))) return;
    await animate(el, { filter: 'grayscale(0) brightness(1) contrast(1)', duration: 0.8, ease: 'power2.inOut' });
  }

  // hero background: the gray leaves and the red halo lights up under everything
  async function revealFrame(c) {
    c.el.classList.add('c-built');
    c.box?.some(false, 1.1);
    c.box = null;
    await wait(1);
  }

  async function revealBlock(c) {
    c.box?.some(false, 0.3);
    c.box = null;
    if (c.shell) {
      c.el.classList.add('c-built'); // the background and border return through the CSS transition
      await wait(0.3);
      return;
    }
    c.el.classList.add('c-alive');
    await animate(c.el, { startAt: { opacity: 0, scale: 0.94 }, opacity: 1, scale: 1, duration: 0.4, ease: 'expo.out' });
  }

  // ---------- life of each agent ----------
  async function life(a, gen) {
    while (gen === generation) {
      const t = grab(a);
      if (t) {
        try {
          await (t.phase === 'skeleton' ? skeleton(a, t, gen)
            : t.phase === 'duplicate' ? duplicate(a, t, gen)
            : t.phase === 'test' ? runTest(a, t, gen)
            : content(a, t, gen));
        }
        catch (e) { console.error(e); }
        mode(a, 'arrow');
      } else {
        await slot(a, gen);
      }
    }
  }

  // ---------- closing queue ----------
  // With the contact on screen, or with the whole page built (at any point on it), the idle agents enter a
  // single queue that loops freely around the screen, without worrying about the copy. The head steers by curvature, which changes
  // slowly (no corners): it chains S shapes (curvature that swings from one side to the other), figure eights (one
  // turn to each side, switching at the crossing) and open arcs. The radii are wide, never a tight loop. Near
  // the edge of the screen it gradually turns toward the center. The others follow the head's exact trail, each one GAP
  // px behind the previous, so the whole queue draws the same shapes.
  const GAP = 34;
  const charge = { trail: [], tip: null, heading: 0, k: 0, fig: null };
  const queueOn = () => (finale && naScreen(finale)) || done >= layers.length;
  const radius = () => (mobile.matches ? 78 : Math.max(120, Math.min(innerWidth, innerHeight) * 0.16));
  const speed = () => (mobile.matches ? 95 : 160);
  function areaFree() {
    const mx = mobile.matches ? 30 : innerWidth * 0.08;
    return { x0: scrollX + mx, x1: scrollX + innerWidth - mx, y0: scrollY + (mobile.matches ? 100 : 130), y1: scrollY + innerHeight - (mobile.matches ? 130 : 140) };
  }
  function freshFigure(t) {
    const R = radius(), v = speed();
    const side = Math.random() < 0.5 ? 1 : -1;
    const luck = Math.random();
    if (luck < 0.4) {
      // S: the curvature oscillates between the two sides; one or two waves
      const T = (2 * Math.PI * R * 1.25) / v;
      const tStart = t;
      return { type: 'S', until: t + T * (Math.random() < 0.5 ? 1 : 2), k: (tt) => side * (v / (R * 1.25)) * Math.sin((2 * Math.PI * (tt - tStart)) / T) };
    }
    if (luck < 0.75) {
      // 8: a full turn to one side and another to the other
      const lap = (2 * Math.PI * R) / v;
      const tStart = t;
      return { type: '8', until: t + lap * 2, k: (tt) => (tt - tStart < lap ? side : -side) * (v / R) };
    }
    // open arc, almost straight, to cross the screen between one shape and another
    return { type: 'arc', until: t + 1.6 + Math.random() * 1.8, k: () => side * (v / (R * 3.2)) };
  }
  function pilot(t, s) {
    const v = speed(), R = radius();
    const A = areaFree();
    // starts (or restarts, if the screen jumped far away) at any point of the free area
    const far = charge.tip && (charge.tip[1] < scrollY - innerHeight * 0.4 || charge.tip[1] > scrollY + innerHeight * 1.4);
    if (!charge.tip || far) {
      charge.tip = [A.x0 + Math.random() * (A.x1 - A.x0), A.y0 + Math.random() * (A.y1 - A.y0)];
      charge.heading = Math.random() * Math.PI * 2;
      charge.k = 0;
      charge.fig = null;
      charge.trail = [{ x: charge.tip[0], y: charge.tip[1], d: 0 }];
    }
    if (!charge.fig || t > charge.fig.until) charge.fig = freshFigure(t);
    let target = charge.fig.k(t);
    // edge: looks a little ahead; the further outside the free area, the more it turns toward its center
    const [px, py] = charge.tip;
    const fx = px + Math.cos(charge.heading) * v * 1.0, fy = py + Math.sin(charge.heading) * v * 1.0;
    const outside = Math.max(A.x0 - fx, fx - A.x1, A.y0 - fy, fy - A.y1, 0);
    if (outside > 0) {
      const wants = Math.atan2((A.y0 + A.y1) / 2 - py, (A.x0 + A.x1) / 2 - px);
      let dif = wants - charge.heading;
      dif = Math.atan2(Math.sin(dif), Math.cos(dif));
      const w = Math.min(1, outside / (R * 0.55));
      const kEdge = Math.max(-1.4 * v / R, Math.min(1.4 * v / R, dif * 2.2));
      target = target * (1 - w) + kEdge * w;
      // a shape that keeps trying to leave the screen gives way to a new one, which starts already turning inward
      if (w > 0.85 && charge.fig.type !== 'arc') charge.fig = { type: 'arc', until: t + 1.2, k: () => Math.sign(dif || 1) * (v / (R * 1.4)) };
    }
    // curvature changes slowly: the curves join without corners (a little faster when the edge calls)
    charge.bw = outside > 0 ? Math.min(1, outside / (R * 0.55)) : 0;
    charge.k += (target - charge.k) * (1 - Math.exp(-s * (2.4 + 3 * charge.bw)));
    charge.heading += charge.k * s;
    const nx = px + Math.cos(charge.heading) * v * s, ny = py + Math.sin(charge.heading) * v * s;
    charge.tip = [nx, ny];
    const last = charge.trail[charge.trail.length - 1];
    charge.trail.push({ x: nx, y: ny, d: last.d + Math.hypot(nx - last.x, ny - last.y) });
    const max = (ags.length + 2) * GAP;
    while (charge.trail.length > 2 && charge.trail[charge.trail.length - 1].d - charge.trail[1].d > max) charge.trail.shift();
  }
  // point on the trail at a distance behind the head
  function noTrail(behind) {
    const r = charge.trail;
    const target = r[r.length - 1].d - behind;
    if (target <= r[0].d) return [r[0].x, r[0].y];
    let lo = 0, hi = r.length - 1;
    while (hi - lo > 1) { const md = (lo + hi) >> 1; if (r[md].d < target) lo = md; else hi = md; }
    const f = (target - r[lo].d) / (r[hi].d - r[lo].d || 1);
    return [r[lo].x + (r[hi].x - r[lo].x) * f, r[lo].y + (r[hi].y - r[lo].y) * f];
  }
  let queueTick = null;
  function turnOnQueue() {
    if (queueTick) return;
    queueTick = (_, dt) => {
      if (!ags.some((a) => a.naQueue)) { charge.tip = null; return; }
      const s = Math.min(0.05, (dt / 1000) * gsap.globalTimeline.timeScale());
      const t = clock();
      pilot(t, s);
      const f = 1 - Math.exp(-s * 6);
      const step = 520 * s; // whoever is still arriving moves at most this much per frame
      let n = 0;
      for (const a of ags) {
        if (!a.naQueue) continue;
        const [px, py] = noTrail(n++ * GAP);
        let dx = (px - a.x) * f, dy = (py - a.y) * f;
        const d = Math.hypot(dx, dy);
        if (d > step) { dx *= step / d; dy *= step / d; }
        a.x += dx;
        a.y += dy;
      }
    };
    gsap.ticker.add(queueTick);
  }

  async function naQueue(a, gen, r0) {
    stop(a);
    mode(a, 'arrow');
    a.naQueue = true;
    turnOnQueue();
    while (gen === generation && a.naQueue) {
      await Promise.race([news, wait(0.5)]);
      if (hasWork() || heading !== r0 || !queueOn()) break;
    }
    a.naQueue = false;
  }

  const TEXT = 'p, h1, h2, h3, li, a, button, blockquote, figcaption, summary, .section__label, .hero__name, .hero__hello';
  const free = (vx, vy) => {
    for (const [dx, dy] of [[0, 0], [14, 18], [-10, 10]]) {
      const el = document.elementFromPoint(vx + dx, vy + dy);
      if (el?.closest(TEXT) && !el.closest('.hero__title')) return false; // the giant title is background
    }
    return true;
  };

  // no task: wanders slowly through the part of the page on screen; drops it immediately if work appears
  async function slot(a, gen) {
    const r0 = heading;
    if (queueOn()) return naQueue(a, gen, r0);
    // destination outside the text (the idle cursor does not sit on top of the copy)
    const m = 40;
    let x, y;
    for (let k = 0; k < 14; k++) {
      x = scrollX + m + Math.random() * (innerWidth - 2 * m);
      y = scrollY + 70 + Math.random() * Math.max(80, innerHeight - 200);
      if (free(x - scrollX, y - scrollY)) break;
    }
    // whoever is off screen (the person scrolled) returns straight and fast; whoever is already on screen wanders slowly
    const outside = a.y < scrollY - 40 || a.y > scrollY + innerHeight + 40;
    const dur = outside ? Math.min(0.9, Math.max(0.45, Math.hypot(x - a.x, y - a.y) / 1800)) : rand(1.6, 3);
    const walk = go(a, x, y, outside ? { dur, ease: 'power2.inOut', curve: 0.15 } : { dur, ease: 'sine.inOut', curve: 0.45 });
    while (gen === generation) {
      const r = await Promise.race([walk.then(() => 'end'), news.then(() => 'news')]);
      if (r === 'end') break;
      if (hasWork() || heading !== r0) return;
    }
    const pause = wait(rand(0.4, 1.8));
    while (gen === generation) {
      const r = await Promise.race([pause.then(() => 'end'), news.then(() => 'news')]);
      if (r === 'end' || hasWork() || heading !== r0) return;
    }
  }

  // ---------- opening: the agents arrive and circle the symbol while the page loads ----------
  function loaded() {
    const sources = document.fonts
      ? Promise.all([
          document.fonts.load('400 100px "Anton"'),
          document.fonts.load('600 40px "Caveat Variable"'),
          document.fonts.load('400 16px "Manrope Variable"'),
          document.fonts.load('800 16px "Manrope Variable"'),
        ]).then(() => document.fonts.ready)
      : Promise.resolve();
    const imgs = [...document.querySelectorAll('.hero img')].map((img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()));
    return Promise.all([sources, ...imgs]).catch(() => {});
  }

  async function intro(gen) {
    introAlive = true;
    clockTurnOn();
    bar.state('scanning');
    bar.scan(0);
    const cx = scrollX + innerWidth / 2;
    const cy = scrollY + innerHeight * 0.46;
    const logo = document.createElement('div');
    logo.className = 'swarm-logo';
    logo.innerHTML = '<svg class="brand-kairo" viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(50 50)"><path d="M-7-34H7V34H-7Z"/><path transform="rotate(60)" d="M-7-34H7V34H-7Z"/><path transform="rotate(-60)" d="M-7-34H7V34H-7Z"/></g></svg>';
    logo.style.transform = `translate(${cx}px, ${cy}px)`;
    stage.append(logo);
    gsap.fromTo(logo, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'expo.out' });

    const R = Math.hypot(innerWidth, innerHeight) * 0.62;
    const esc = Math.min(1, innerWidth / 1440 + 0.2);
    const slots = ags.map((a, i) => {
      const ang = Math.random() * Math.PI * 2;
      a.x = cx + Math.cos(ang) * R;
      a.y = cy + Math.sin(ang) * R;
      return { th: (i / ags.length) * Math.PI * 2 + rand(-0.3, 0.3), r: rand(70, 150) * esc, w: rand(0.6, 1.2), phase: rand(0, 6) };
    });
    let t = 0;
    const tick = (_, dt) => {
      const k = gsap.globalTimeline.timeScale();
      const s = (dt / 1000) * k;
      t += s;
      const f = 1 - Math.exp(-s * 3.2);
      ags.forEach((a, i) => {
        const sl = slots[i];
        const ang = sl.th + sl.w * t;
        const rr = sl.r + 16 * Math.sin(t * 1.7 + sl.phase);
        a.x += (cx + Math.cos(ang) * rr - a.x) * f;
        a.y += (cy + Math.sin(ang) * rr * 0.8 - a.y) * f;
      });
    };
    gsap.ticker.add(tick);
    const scan = { p: 0 };
    gsap.to(scan, { p: 0.85, duration: 1.6, ease: 'power1.inOut', onUpdate: () => bar.scan(scan.p) });
    await Promise.race([Promise.all([wait(1.8), loaded()]), wait(5)]);
    gsap.ticker.remove(tick);
    if (gen !== generation) return;
    await animate(scan, { p: 1, duration: 0.2, onUpdate: () => bar.scan(scan.p) });
    gsap.to(logo, { opacity: 0, scale: 0.92, duration: 0.3, ease: 'power1.out', onComplete: () => logo.remove(), onInterrupt: () => logo.remove() });
    bar.state('building');
    introAlive = false;
  }

  // ---------- builds enter and leave the screen ----------
  function observe() {
    ioEnter?.disconnect();
    ioExit?.disconnect();
    const byG = new Map(groups.map((g) => [g.el, g]));
    ioEnter = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { const g = byG.get(e.target); if (g) begin(g); }
    }, { rootMargin: '0px 0px -38% 0px' });
    ioExit = new IntersectionObserver((es) => {
      for (const e of es) if (!e.isIntersecting) { const g = byG.get(e.target); if (g?.state === 'building') complete(g); }
    });
    groups.forEach((g) => { ioEnter.observe(g.el); ioExit.observe(g.el); });
  }

  async function start() {
    const gen = generation;
    buildGroups();
    await intro(gen);
    if (gen !== generation) return;
    firstCarry = true;
    observe();
    setTimeout(() => (firstCarry = false), 400);
    ags.forEach((a) => life(a, gen));
  }

  // ---------- visitor scroll, window size ----------
  let scrollOwn = false; // the return to the top from "rebuild" is not the visitor scrolling
  addEventListener('scroll', () => {
    if (tests.length && testFree()) notify();
    if (emTour || scrollOwn) return;
    if ((introAlive || groups.some((g) => g.initial && g.state === 'building')) && turbo === 1) { turbo = 5; applyVel(); }
  }, { passive: true });

  let width = innerWidth;
  let eraMobile = mobile.matches;
  let tRes;
  addEventListener('resize', () => {
    if (innerWidth === width) return; // only the height changed (browser bar on mobile)
    width = innerWidth;
    clearTimeout(tRes);
    tRes = setTimeout(() => {
      const swapped = mobile.matches !== eraMobile;
      eraMobile = mobile.matches;
      for (const g of groups) if (g.state === 'building' || (swapped && g.state === 'wait')) complete(g);
    }, 120);
  });

  // ---------- tour: scrolls the page by itself, waiting for each build to finish ----------
  function stopTour() {
    if (!emTour) return;
    emTour = false;
    scrollTour?.kill();
    bar.tour(false);
  }
  // tour stops: each content block is centered in the gap between the nav and the bar; a block taller than that gap
  // stops with its top just below the nav and then goes down in steps of one screen
  function stops() {
    const sel = mobile.matches ? '.hero [data-part], .section__inside' : '.section__inside';
    const top = 68, pe = 70; // nav and bar
    const gap = innerHeight - top - pe;
    const ys = [];
    for (const el of document.querySelectorAll(sel)) {
      const r = rectDoc(el);
      if (!r.h) continue;
      if (r.h <= gap) ys.push(r.y + r.h / 2 - (top + gap / 2));
      else for (let y = r.y - top - 8; y < r.y + r.h - innerHeight + pe; y += gap * 0.85) ys.push(y);
    }
    return ys.sort((a, b) => a - b);
  }
  function nextHalted() {
    const ys = stops().filter((y) => y > scrollY + 40);
    // stops too close together (two short blocks on the same screen) become one
    return ys.length ? ys.find((y) => y - scrollY > innerHeight * 0.3) ?? ys.at(-1) : Infinity;
  }

  async function tour() {
    if (emTour) return stopTour();
    emTour = true;
    bar.tour(true);
    const gen = generation;
    while (emTour && gen === generation) {
      while (emTour && gen === generation && (introAlive || testFree() || testing || groups.some((g) => g.state === 'building'))) {
        await Promise.race([news, wait(0.3)]);
      }
      if (!emTour || gen !== generation) break;
      await wait(0.6);
      const max = document.documentElement.scrollHeight - innerHeight;
      if (!emTour || scrollY >= max - 2) break;
      const target = Math.min(max, nextHalted());
      const p = { y: scrollY };
      await new Promise((res) => {
        scrollTour = gsap.to(p, {
          y: target,
          duration: Math.max(0.7, ((target - scrollY) / innerHeight) * 1.2),
          ease: 'power2.inOut',
          onUpdate: () => scrollTo(0, p.y),
          onComplete: res,
          onInterrupt: res,
        });
      });
    }
    emTour = false;
    bar.tour(false);
  }
  for (const ev of ['wheel', 'touchstart']) addEventListener(ev, stopTour, { passive: true });
  addEventListener('keydown', (e) => { if (!e.target.closest?.('.bar')) stopTour(); });

  // ---------- controls ----------
  bar.aoTour(tour);
  bar.aoVel(() => {
    base = base === 1 ? 2 : base === 2 ? 4 : 1;
    bar.vel(base);
    applyVel();
  });
  bar.aoRedo(() => {
    stopTour();
    generation++;
    gsap.globalTimeline.getChildren(true, true, true).forEach((t) => t.kill());
    ioEnter?.disconnect();
    ioExit?.disconnect();
    stripGhosts();
    stage.querySelectorAll('.cx, .caret, .click, .swarm-logo, .guide').forEach((e) => e.remove());
    clearTags();
    document.querySelectorAll('.cx__fill').forEach((e) => e.remove());
    for (const c of layers) {
      if (c.div) { join(c.div); c.div = null; }
      if (c.html != null) { c.el.innerHTML = c.html; c.html = null; }
      c.el.classList.add('c-ja');
      c.el.classList.remove('c-built', 'c-alive');
      gsap.set(c.el, { clearProps: 'opacity,filter,transform' });
      c.state = 'hide';
      c.box = null;
      c.adjustment = null;
      setTimeout(() => c.el.classList.remove('c-ja'), 80);
    }
    queue = [];
    tests = [];
    testing = 0;
    finale = null;
    work = 0;
    since = null;
    while (ags.length > n) { const a = ags.pop(); a.mov?.kill(); a.el.remove(); }
    bar.agents(n, COLORS);
    done = 0;
    bar.layers(0);
    turbo = 1;
    applyVel();
    ags.forEach((a) => { mode(a, 'arrow'); a.naQueue = false; });
    scrollOwn = true;
    scrollTo(0, 0);
    setTimeout(() => (scrollOwn = false), 200);
    start();
  });

  if ('scrollRestoration' in history && !location.hash) {
    history.scrollRestoration = 'manual';
    scrollTo(0, 0);
  }
  start();
}
