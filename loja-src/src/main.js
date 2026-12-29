// Nix: sets up the scroll, the custom scrollbar, the bag, the hero, the header and the intro (which releases the hero once
// the first-screen photos have arrived).
import { createScroll, goTo } from './motion/scroll.js';
import { scrollbar } from './motion/scrollbar.js';
import { intro } from './motion/intro.js';
import { hero } from './motion/hero.js';
import { bag } from './motion/bag.js';
import { header } from './motion/header.js';
import { ScrollTrigger } from './motion/ease.js';
import { reveals } from './motion/reveal.js';
import { collection } from './motion/collection.js';
import { numbers } from './motion/numbers.js';
import { mountain } from './motion/mountain.js';
import { climb } from './motion/climb.js';
import { anatomy } from './motion/anatomy.js';
import { rail } from './motion/rail.js';
import { lookbook } from './motion/lookbook.js';
import { summit } from './motion/summit.js';
import { drop } from './motion/drop.js';
import { lists } from './motion/waitlist.js';
import { footer } from './motion/footer.js';
import { anchors } from './motion/anchors.js';
import { transition } from './motion/transition.js';
import './motion/scrolling.js';

const html = document.documentElement;
window.__nixAlive = true;
// no transitions on the first frame (the lock comes off after two frames)
requestAnimationFrame(() => requestAnimationFrame(() => html.classList.add('settled')));
history.scrollRestoration = 'manual';

const lenis = createScroll();
scrollbar({ lenis });
const s = bag();
const h = hero({ bag: s });
header({ lenis });
reveals();
collection({ bag: s });
numbers();
mountain();
climb();
anatomy();
rail();
lookbook();
summit();
drop();
lists();
footer();
anchors({ hero: h });
transition();
// arriving from another page through a link to a section: go straight to it
if (location.hash && document.querySelector(location.hash)) requestAnimationFrame(() => goTo(document.querySelector(location.hash).getBoundingClientRect().top + scrollY - 20, { instant: true }));
intro({ entry: h.entry });

// fonts and photos that arrive change the page height: re-measure the pinned scenes
let width = innerWidth;
let time = 0;
const remeasure = () => { lenis?.resize(); ScrollTrigger.refresh(); };
addEventListener('resize', () => { if (innerWidth === width) return; width = innerWidth; clearTimeout(time); time = setTimeout(remeasure, 150); });
document.fonts.ready.then(remeasure);
addEventListener('load', remeasure, { once: true });
