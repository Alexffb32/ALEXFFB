import '@fontsource/geist-pixel';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './styles/tokens.css';
import './styles/base.css';
import './styles/nav.css';
import './styles/world.css';
import './styles/pieces.css';
import './styles/columns.css';
import './styles/end.css';

import { gsap } from 'gsap';
import { Stage } from './gl/stage.js';
import { Director } from './motion/director.js';
import { TextGroup, Column, fromOutside } from './motion/texts.js';
import { switches, touch, scrolling, composer, waitlist, channels } from './motion/interactions.js';
import { scrollbar } from './motion/scrollbar.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 760px)').matches || matchMedia('(hover: none)').matches;
history.scrollRestoration = 'manual';
scrollTo(0, 0);

switches();
channels();
touch();
scrolling();
waitlist();
const request = composer();

const stage = new Stage(document.querySelector('.stage'), { mobile });

// groups by milestone
const $ = (s) => [...document.querySelectorAll(s)];
const rise = () => ({ x: 0, y: 18, s: 1, b: 10 });
const groups = {
  hero: [
    new TextGroup($('.bg-title--hero .half'), { from: () => ({ x: 0, y: 0, s: 1.04, b: 18 }), step: 0.12 }),
    new TextGroup($('.hero__foot > *'), { from: rise, step: 0.08, delay: 0.25 }),
  ],
  cardText: new TextGroup($('.pane__chat > *'), { from: rise, step: 0.08, delay: 0.2 }),
  pieces: new TextGroup($('.pieces .piece:not(.notice)'), {
    from: fromOutside, step: 0.065, delay: 0.1,
    live: document.querySelector('.pieces'),
    onEnter: () => request.play(),
    onLeave: () => request.stop(),
  }),
  end: [
    new TextGroup($('.bg-title--end .half'), { from: () => ({ x: 0, y: 0, s: 1.04, b: 18 }), step: 0.12 }),
    new TextGroup($('.end > :not(h2)'), { from: rise, step: 0.1, delay: 0.3, live: document.querySelector('.end') }),
  ],
};
document.querySelector('.bg-title--end').style.opacity = 1;

const columns = {
  memory: new Column(document.querySelector('.column--memory'), { mobile }),
  agents: new Column(document.querySelector('.column--agents'), { mobile }),
};

await document.fonts.ready;
await stage.load(`${import.meta.env.BASE_URL}bust.bin`);
const director = new Director({ stage, groups, columns, reduced, mobile });
director.start();
if (import.meta.env.DEV) window.__contacto = { director, stage };
scrollbar({ lenis: director.lenis });
