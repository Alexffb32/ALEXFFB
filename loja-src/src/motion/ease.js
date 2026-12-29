// The house curves and timings. All motion on the site comes from here: long, firm entrances, S-curve swaps, short exits.
// The curves are public standard ones (easings.net): easeOutQuint, easeInOutCubic, easeInCubic.
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(CustomEase, ScrollTrigger);

export const DUR = { s: 0.3, m: 0.65, l: 1.05 };
export const BREAK = 900; // below this, the mobile layout

export const desktop = () => innerWidth >= BREAK;
export const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

CustomEase.create('n-out', '0.22,1,0.36,1');
CustomEase.create('n-io', '0.65,0,0.35,1');
CustomEase.create('n-in', '0.32,0,0.67,0');
// color-swap gust: takes off in the first quarter and keeps a constant speed, no braking at the end (the snow leaves the
// screen still moving)
CustomEase.create('n-wind', 'M0,0 C0.12,0.04 0.25,0.2 1,1');

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;

export { gsap, ScrollTrigger };
