// Bounce: a scrolling landing page with the 3D man pinned to the middle of the screen from start to finish. Each section builds the world
// around him: the class cards in orbit (hero), the manifesto that parts around him (About), the red floor with the names
// in a wave (Styles), the schedule and plans on a dark sheet that rises over him, and the chrome rings of
// sign up at the end. A single requestAnimationFrame loop: scroll, backdrop, man, stage and interface.
import { Stage } from './gl/stage.js';
import { loadMan } from './gl/man.js';
import { createEmber } from './gl/ember.js';
import { createOrbit } from './gl/orbit.js';
import { createRings } from './gl/rings.js';
import { createTrail } from './gl/trail.js';
import { drawPoster, waitFonts } from './gl/posters.js';
import { createBackdrop } from './backdrop.js';
import { createScroll } from './scroll.js';
import { download, nextFrame } from './loader.js';
import { CARDS } from './data.js';
import { pill } from './ui/pill.js';
import { initNextClass } from './ui/next-class.js';
import { initPanel } from './ui/panel.js';
import { initClassesUI } from './ui/classes.js';
import { initAbout } from './ui/about.js';
import { initWave } from './ui/wave.js';
import { initSchedule } from './ui/schedule.js';
import { initPlans } from './ui/plans.js';
import { initGravity } from './ui/gravity.js';
import { initMenu } from './ui/menu.js';
import { createBlob } from './blob/blob.js';
import { scrollbar } from './ui/scrollbar.js';

const html = document.documentElement;
const reduced = html.classList.contains('reduced');
const mobile = matchMedia('(max-width: 760px)').matches;
// portrait screen: phone, or portrait tablet (the tablet's ruler in tokens.css)
const portrait = matchMedia('(max-width: 760px), (max-width: 1100px) and (orientation: portrait)');
const intro = document.querySelector('.intro');
const line = document.querySelector('.intro__line i');
const header = document.querySelector('.header');
const RED = '#f01810';
const PAPER = '#0b0b0d'; // the floor outside Styles (--paper)
const TURN = Math.PI * 2;
// the man's width over his height (open arms)
const MAN_ASPECT = 0.83;
const clampTo = (v, a, b) => Math.max(a, Math.min(b, v));

// --- 1. what doesn't depend on WebGL ---
initNextClass();
initMenu();
initPlans();
const schedule = initSchedule({ reduced });
const scroller = createScroll({ reduced });
scrollbar({ lenis: scroller.lenis });
const backdrop = createBackdrop(document.querySelector('.backdrop'), { reduced });
const about = initAbout({ reduced });
const wave = initWave({
  reduced,
  onPick: (id) => { schedule.pick(id); scroller.go(schedule.section); },
});

// the sections, in page order; the ones with a pinned frame keep the man's free gap (measured on resize)
const sections = Object.fromEntries(['classes', 'about', 'styles', 'schedule', 'plans', 'signup'].map((id) => {
  const el = document.getElementById(id);
  return [id, { id, el, frame: el.querySelector('.frame'), top: 0, h: 0, gap: null, seen: false }];
}));
const list = Object.values(sections);
// the hero texts (rectangles relative to the pinned frame): cards passing behind them fade
const heroTexts = [...document.querySelectorAll('.festivals, .filters, .classes__title, .classes__lede')];
let heroZones = [];
let headerZone = { x0: 0, x1: 0, y0: 0, y1: 0 };
const links = [...document.querySelectorAll('.header__nav a, .menu__nav a')];

function measure() {
  const vh = innerHeight;
  const base = document.querySelector('main').offsetTop;
  const mobileNow = matchMedia('(max-width: 760px)').matches;
  const topPx = header.offsetHeight;
  for (const s of list) {
    s.top = s.el.offsetTop + base;
    s.h = s.el.offsetHeight;
    if (!s.frame) continue;
    // gap: between what sits above and what sits below the man in this scene (measured in each piece's frame, which is
    // what stays pinned to the screen)
    let upper = topPx + 6, lower = vh - 6;
    // data-gap always counts; data-gap-portrait, on a portrait screen (phone and tablet); data-gap-mobile, only on phones
    const marked = [
      ...s.el.querySelectorAll('[data-gap]'),
      ...(portrait.matches ? s.el.querySelectorAll('[data-gap-portrait]') : []),
      ...(mobileNow ? s.el.querySelectorAll('[data-gap-mobile]') : []),
    ];
    for (const el of marked) {
      const side = el.dataset.gap ?? el.dataset.gapPortrait ?? el.dataset.gapMobile;
      const r = el.getBoundingClientRect();
      const q = el.closest('.frame').getBoundingClientRect();
      // the entrance translate ([data-reveal]) doesn't count
      const fit = el.hasAttribute('data-reveal') && !el.classList.contains('seen') ? 16 : 0;
      if (side === 'top') upper = Math.max(upper, r.bottom - fit - q.top + 10);
      else lower = Math.min(lower, r.top - fit - q.top - 10);
    }
    s.gap = { upper, lower };
  }
  // the header is fixed: a card rising behind the navigation fades too
  headerZone = { x0: 0, x1: innerWidth, y0: -400, y1: topPx - 8 };
  const q = sections.classes.frame.getBoundingClientRect();
  heroZones = heroTexts.map((el) => {
    const r = el.getBoundingClientRect();
    const fit = el.hasAttribute('data-reveal') && !el.classList.contains('seen') ? 16 : 0;
    return { x0: r.left - 12, x1: r.right + 12, y0: r.top - fit - q.top - 10, y1: r.bottom - fit - q.top + 10 };
  }).filter((z) => z.x1 - z.x0 > 30 && z.y1 - z.y0 > 30);
}

// --- 2. downloads everything (man, photos and font), with the line showing the bytes ---
const used = CARDS.filter((c) => !mobile || c.lite);
const photos = used.filter((c) => c.img);
let stage = null, man = null, ember = null, orbit = null, rings = null, trail = null;
// with a class panel open, the mouse over it doesn't light the trail on the man below
let panelOpen = false;
try {
  const [glb, ...photoBlobs] = await download(
    [
      { url: `3d/${mobile ? 'man-lite' : 'man'}.glb`, weight: mobile ? 500e3 : 1340e3 },
      ...photos.map((c) => ({ url: `img/cards/${c.img}.webp`, weight: 105e3 })),
    ],
    (p) => { line.style.transform = `scaleX(${p.toFixed(3)})`; },
  );
  await waitFonts();
  if (!glb) throw new Error('the man model failed to load');

  // --- 3. builds the stage (the photos become ImageBitmaps already at card size, off the main thread) ---
  stage = new Stage(document.querySelector('.stage'), { mobile });
  man = await loadMan(await glb.arrayBuffer(), stage.renderer);
  stage.scene.add(man.root);
  ember = createEmber({ stage, man, mobile, reduced });
  const width = mobile ? 512 : 768;
  const bitmaps = await Promise.all(photoBlobs.map((b) => (b ? createImageBitmap(b, { resizeWidth: width, resizeQuality: 'high' }) : null)));
  const cards = [];
  for (const c of used) {
    if (c.img) {
      const bm = bitmaps[photos.indexOf(c)];
      if (bm) cards.push({ item: c, bitmap: bm, src: `img/cards/${c.img}.webp` });
    } else {
      cards.push({ item: c, canvas: drawPoster(c.poster, width / 1024) });
    }
  }

  const panel = initPanel({
    onOpen: () => { orbit.pause(true); scroller.to(true); panelOpen = true; },
    onClose: () => { orbit.pause(false); scroller.to(false); panelOpen = false; },
    onViewSchedule: (m) => { schedule.pick(m); scroller.go(schedule.section); },
  });
  async function openCard(item, opener) {
    const c = cards.find((x) => x.item === item);
    if (!c) return;
    if (!c.src) {
      // poster: becomes an image only once
      const blob = await new Promise((r) => c.canvas.toBlob(r, 'image/webp', 0.9));
      c.src = URL.createObjectURL(blob);
    }
    const source = c.bitmap ?? c.canvas;
    panel.open(item, { src: c.src, width: source.width, height: source.height, alt: `${item.title}: ${item.subtitle}` }, opener);
  }

  orbit = createOrbit({
    stage, man, cards, mobile, reduced, pill,
    frame: sections.classes.frame,
    onOpen: (item, opener) => openCard(item, opener),
  });
  initClassesUI({ cards, orbit, reduced, open: (item, opener) => openCard(item, opener) });
  rings = createRings({ stage, mobile, reduced, footer: document.querySelector('.footer'), contacts: document.querySelector('.contact--left') });
  initGravity({ onChange: (on) => rings.gravity(on) });
  // the cursor trail on the man (without half float in the target, the page goes on without it)
  trail = createTrail({ stage, man, mobile, reduced });

  // --- 4. compiles the shaders and uploads the textures bit by bit (one per frame, without stalling the intro) ---
  await stage.renderer.compileAsync(stage.scene, stage.camera);
  await trail?.prepare();
  await nextFrame();
  for (const c of orbit.list) {
    stage.renderer.initTexture(c.texture);
    await nextFrame();
  }
} catch (err) {
  // without WebGL (or without the model), the page goes on: text, schedule, plans and contact
  console.error('[bounce]', err);
  stage = null;
  html.classList.add('no-3d');
}

// --- 5. the loop ---
const blob = createBlob({ reduced });
measure();
let vh = innerHeight;
const onResize = () => {
  vh = innerHeight;
  measure();
  measureAbout();
  rings?.measure(sections.signup.gap, goalInGap(sections.signup).y);
};
addEventListener('resize', onResize);
new ResizeObserver(() => requestAnimationFrame(onResize)).observe(document.querySelector('main'));

// the man in a section: size and height that fit its gap
function goalInGap(s) {
  const v = s.gap ?? { upper: 0, lower: vh };
  const pm = stage.world.pxToWorld;
  const margin = mobile ? 14 : 40;
  const height = Math.min(2, (v.lower - v.upper) * pm * 0.96, ((innerWidth - 2 * margin) * pm) / MAN_ASPECT);
  return { scale: height / 2, y: stage.worldY((v.upper + v.lower) / 2) };
}
// the manifesto letters: where each one sits (after the fonts, which change the width)
const measureAbout = () => about.measure();
measureAbout();
document.fonts?.ready.then(measureAbout);
rings?.measure(sections.signup.gap, goalInGap(sections.signup).y);

// the top of a section's pinned frame, on screen: rises from below, stays at 0 while pinned, then rises with the page
const frameTop = (s, y) => Math.min(Math.max(s.top - y, 0), s.top + s.h - vh - y);

let yPrev = scroller.pos();
let vel = 0;
let tPrev = performance.now();
let elapsed = 0;
let current = 'classes';
let red = false;
let stylesRot = 0; // the man's spin in Styles (timed)
let isOpen = false;
let navCurrent = null;

function frame(now) {
  const dt = Math.min((now - tPrev) / 1000, 1 / 20);
  tPrev = now;
  elapsed += dt;
  scroller.raf(now);
  const y = scroller.pos();
  blob?.frame(dt, y);
  const dy = y - yPrev;
  yPrev = y;
  vel += ((dt > 0 ? dy / dt : 0) - vel) * Math.min(1, dt * 10);

  // the section in the middle of the screen
  const mid = y + vh / 2;
  const onScreen = list.find((s) => mid >= s.top && mid < s.top + s.h) ?? sections.signup;
  if (onScreen.frame) current = onScreen.id;
  // the middle of the screen on the sheet (schedule, plans) with its edge still rising: the scene that shows on top is
  // Styles (coming back from Sign up, the man is already in it before the sheet comes down)
  else if (y < sections.schedule.top) current = 'styles';

  // each section's text comes in when it arrives (and stays)
  for (const s of list) {
    if (s.seen || s.id === 'classes' || s.top - y > vh * 0.8) continue;
    s.seen = true;
    s.el.querySelectorAll('[data-reveal]').forEach((el, i) => setTimeout(() => el.classList.add('seen'), i * 90));
  }

  // the floor: red in Styles; the pixel swap on a milestone (the section reaches the middle of the screen). Under the sheet
  // (schedule and plans) the color swaps without anyone seeing
  const style = sections.styles, sch = sections.schedule, pl = sections.plans;
  const wants = y >= style.top - vh * 0.5 && y < sch.top;
  if (wants !== red) {
    red = wants;
    const covered = sch.top - y < vh * 0.1 && pl.top + pl.h - y > vh;
    backdrop.swapTo(wants ? RED : PAPER, {
      dir: dy >= 0 ? 1 : -1,
      instant: covered,
      toMid: () => html.classList.toggle('red-floor', wants),
    });
  }
  backdrop.frame();

  // the header gets a white background over the sheet; the link of the section on screen gets marked
  const sheetTop = sch.top - y, sheetEnd = pl.top + pl.h - y;
  header.classList.toggle('on-sheet', sheetTop <= header.offsetHeight / 2 && sheetEnd >= header.offsetHeight / 2);
  if (onScreen.id !== navCurrent) {
    navCurrent = onScreen.id;
    for (const a of links) a.setAttribute('aria-current', a.getAttribute('href') === `#${navCurrent}` ? 'true' : 'false');
  }

  // Styles
  const stylesTop = frameTop(style, y);
  wave.push(stylesTop < vh && stylesTop > -vh ? dy : 0);
  wave.update(dt, stylesTop < vh && stylesTop > -vh);

  if (stage && man) {
    // the man: size and height from the section's gap, and where he looks
    const pm = stage.world.pxToWorld;
    const mTop = frameTop(sections.signup, y);
    // once the sheet covers the screen, the man rides on the sign-up frame: he rises with it when the
    // plans leave (the callout never crosses his body). The switch happens under the sheet, without anyone seeing
    const riding = y >= sch.top;
    const scene = riding ? 'signup' : current;
    // the spin the hand gave him in the hero doesn't carry over to other sections: he turns back to face front by the shortest way
    if (scene !== 'classes') man.returnSpin();
    const a = goalInGap(sections[scene]);
    // on a portrait screen, in Styles, he sits a little to the right and smaller: the names start at the left margin
    const sideways = portrait.matches && scene === 'styles';
    man.goal.x = sideways ? 0.08 * innerWidth * pm : 0;
    man.goal.y = a.y;
    // in About he gets smaller: the manifesto lines read in full above and below him
    man.goal.scale = a.scale * (sideways ? 0.9 : scene === 'about' ? (portrait.matches ? 0.62 : 0.6) : 1);
    if (riding) {
      man.x.x = 0;
      man.y.x = a.y;
      man.scale.x = a.scale;
      man.x.v = man.y.v = man.scale.v = 0;
      man.offsetY = -mTop * pm;
    } else {
      // when the schedule sheet rises, the Styles scene leaves whole: the man rises glued to its frame, no spring
      man.offsetY = scene === 'styles' && stylesTop < 0 ? -stylesTop * pm : 0;
    }
    if (scene === 'styles' && !reduced) {
      // one slow timed turn (~20°/s), two at most, braking at the end
      const remaining = 2 * TURN - stylesRot;
      stylesRot += Math.min(0.35, remaining * 0.6) * dt;
    } else if (stylesRot !== 0) {
      // outside Styles, he turns back to face front by the nearest way: removes the whole turns from the current angle and
      // from the target at the same time (spinning 360° changes nothing on screen), and the spring only moves what's left
      man.yaw.x -= Math.round(stylesRot / TURN) * TURN;
      stylesRot = 0;
    }
    man.goal.yaw = stylesRot;
    if (isOpen) man.update(dt, elapsed, { pointer: stage.pointer, vel, reduced });

    // the About manifesto passing over the man: the letters near the silhouette part
    const only = sections.about;
    if (only.top - y < vh && only.top + only.h - y > 0) {
      const { points, box } = isOpen ? man.projectSilhouette(stage) : { points: null, box: null };
      about.update(dt, { screenTop: only.top - y, points, box });
    }

    // the hero ring moves with its frame; the rings, with sign up's
    const tTop = frameTop(sections.classes, y);
    orbit.push(tTop === 0 ? dy : 0);
    orbit.update(dt, elapsed, {
      anchorY: goalInGap(sections.classes).y - tTop * pm,
      show: isOpen && tTop > -vh,
      zones: [...heroZones.map((z) => ({ x0: z.x0, x1: z.x1, y0: z.y0 + tTop, y1: z.y1 + tTop })), headerZone],
    });
    rings.update(dt, elapsed, { anchorY: goalInGap(sections.signup).y - mTop * pm, show: mTop < vh });

    // the sheet covering the whole screen: nothing of the stage shows, so it doesn't draw
    const covered = sheetTop <= 0 && sheetEnd >= vh;
    trail?.update(dt, elapsed, { can: isOpen && !covered && !panelOpen });
    if (!covered) {
      ember.update(dt, elapsed, { pointer: stage.pointer });
      stage.draw();
      trail?.draw();
    }
  }
  pill.frame();
  requestAnimationFrame(frame);
}

// --- 6. opens: the logo falls and fades, the man drops from above and bounces, and the hero text comes in ---
if (man) {
  man.goal = { ...man.goal, ...goalInGap(sections.classes) };
  man.settle();
  if (!reduced) man.fall(3.6 / Math.max(man.goal.scale, 0.4));
}
requestAnimationFrame(frame);
await nextFrame();
isOpen = true;
html.classList.remove('opening');
intro.classList.add('leaving');
setTimeout(() => intro.remove(), 1300);
const hero = [...sections.classes.el.querySelectorAll('[data-reveal]')];
hero.forEach((el, i) => setTimeout(() => el.classList.add('seen'), (reduced ? 0 : 520) + i * 110));
sections.classes.seen = true;
// an address with #section opens right there
const initialGoal = location.hash && document.getElementById(location.hash.slice(1));
if (initialGoal && initialGoal.id !== 'classes') scroller.go(initialGoal, { instant: true });

// hook for the headless checks (screenshots, video preview)
window.__bounce = { stage, man, ember, orbit, rings, trail, scroller, sections, backdrop };
