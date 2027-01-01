// Day and night switch (a landscape inside a pill), ported to plain JavaScript from the ProfitizeBuild "Day Night
// Toggle" component chosen by the owner. Same drawings, spring and motion, without React. checked = night (moon).
// Styles in styles/daynight.css.

const STARS = [
	[
		8.6,
		47,
		.95,
		0,
		0,
		1
	],
	[
		13.4,
		27,
		1,
		1,
		3.6,
		0
	],
	[
		18.2,
		71,
		.72,
		1,
		0,
		1
	],
	[
		22.6,
		46,
		.85,
		0,
		0,
		0
	],
	[
		27.8,
		19,
		.8,
		0,
		2.9,
		1
	],
	[
		31.4,
		60,
		1.18,
		1,
		0,
		0
	],
	[
		37.6,
		83,
		.8,
		0,
		0,
		1
	],
	[
		41.2,
		31,
		.86,
		1,
		4.2,
		1
	],
	[
		46.8,
		63,
		.75,
		0,
		3.2,
		0
	],
	[
		51.6,
		17,
		.95,
		0,
		0,
		1
	],
	[
		93.6,
		41,
		.7,
		0,
		3.8,
		1
	]
];
const CLOUDS = [
	{
		x: 36.5,
		y: 43,
		w: 26,
		shape: "a",
		front: true,
		drift: 9.5
	},
	{
		x: 66.5,
		y: 15,
		w: 19,
		shape: "a",
		drift: 11
	},
	{
		x: 71,
		y: 59,
		w: 14,
		shape: "b",
		extra: true,
		drift: 8
	},
	{
		x: 11.5,
		y: 63,
		w: 13.5,
		shape: "b",
		front: true,
		extra: true,
		drift: 10.5
	}
];
const CLOUD_ART = {
	a: {
		w: 46,
		h: 29,
		puffs: [
			[
				10.5,
				18.5,
				8.5
			],
			[
				22.5,
				11.5,
				11
			],
			[
				35.5,
				16.5,
				8.5
			]
		],
		base: [
			2,
			15.5,
			42.5,
			13
		]
	},
	b: {
		w: 36,
		h: 25,
		puffs: [
			[
				9.5,
				15,
				7
			],
			[
				19,
				10.5,
				9
			],
			[
				27.5,
				15.5,
				6
			]
		],
		base: [
			2.5,
			12.5,
			31,
			11
		]
	}
};
// the moon's craters: [x, y, diameter] in % of the disc, the last one at the large size only
const CRATERS = [
	[
		33,
		30,
		25
	],
	[
		65,
		45,
		15
	],
	[
		29,
		67,
		13
	],
	[
		57,
		74,
		19
	],
	[
		79,
		26,
		9
	]
];
const SPRING = [11, .68];
class Swing {
	el;
	knob;
	p;
	v = 0;
	to;
	raf = 0;
	last = 0;
	ready = false;
	reduce = false;
	constructor(el, knob, p) {
		this.el = el;
		this.knob = knob;
		this.p = p;
		this.to = p;
	}
	go(to) {
		if (to === this.to) return;
		this.to = to;
		if (!this.ready || this.reduce) {
			// before the mount settles, or with reduced motion: it goes straight there; with reduced motion, in a short fade
			this.stop();
			this.p = to;
			this.v = 0;
			this.paint();
			if (this.ready) this.knob.animate([{ opacity: 0 }, { opacity: 1 }], {
				duration: 220,
				easing: "cubic-bezier(.23, 1, .32, 1)"
			});
			return;
		}
		if (!this.raf) {
			this.last = performance.now();
			this.raf = requestAnimationFrame(this.tick);
		}
	}
	tick = (now) => {
		let dt = Math.min(.064, Math.max(0, (now - this.last) / 1e3));
		this.last = now;
		const [w, z] = SPRING;
		// short fixed steps: the spring behaves the same at 30, 60 or 120 frames per second
		while (dt > 0) {
			const h = Math.min(dt, 1 / 240);
			this.v += (-w * w * (this.p - this.to) - 2 * z * w * this.v) * h;
			this.p += this.v * h;
			dt -= h;
		}
		if (Math.abs(this.p - this.to) < 5e-4 && Math.abs(this.v) < .005) {
			this.p = this.to;
			this.v = 0;
			this.raf = 0;
			this.paint();
			return;
		}
		this.paint();
		this.raf = requestAnimationFrame(this.tick);
	};
	paint() {
		this.el.style.setProperty("--dnt-p", this.p.toFixed(4));
	}
	stop() {
		cancelAnimationFrame(this.raf);
		this.raf = 0;
	}
}
// on the server useLayoutEffect doesn't run (and React 18 warns in the console); there it's useEffect, which doesn't run either

const SPARK = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M10 0Q11.3 8.7 20 10Q11.3 11.3 10 20Q8.7 11.3 0 10Q8.7 8.7 10 0Z"/></svg>';

function cloud(id, shape) {
  const art = CLOUD_ART[shape];
  const parts = (dx, dy) => art.puffs.map(([cx, cy, r]) => `<circle cx="${cx + dx}" cy="${cy + dy}" r="${r}"/>`).join('')
    + `<rect x="${art.base[0] + dx}" y="${art.base[1] + dy}" width="${art.base[2]}" height="${art.base[3]}" rx="${art.base[3] / 2}"/>`;
  return `<svg viewBox="0 0 ${art.w} ${art.h}" aria-hidden="true" focusable="false"><defs><clipPath id="${id}k">${parts(0, 0)}</clipPath>`
    + `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${art.h}"><stop offset="0.35" class="dnt-cloud__hi"/><stop offset="1" class="dnt-cloud__lo"/></linearGradient></defs>`
    + `<g class="dnt-cloud__shade">${parts(0, 0)}</g><g clip-path="url(#${id}k)" fill="url(#${id}g)">${parts(-1.1, -1.7)}</g></svg>`;
}

let count = 0;
const markup = (uid) => {
  const stars = STARS.map(([x, y, s, spark, tw, extra], i) => `<span class="dnt-star${spark ? ' dnt-star--spark' : ''}${extra ? ' dnt-x' : ''}" style="left:${x}%;top:${y}%;--s:${s};--i:${i};--j:${STARS.length - 1 - i}">`
    + `<span class="dnt-tw"${tw ? ` data-tw style="--td:${tw}s;--tdl:${(-i * 0.7).toFixed(1)}s"` : ''}>${spark ? SPARK : ''}</span></span>`).join('');
  const clouds = (front) => CLOUDS.map((c, i) => (!!c.front !== front ? '' : `<span class="dnt-cloud${c.extra ? ' dnt-x' : ''}" style="left:${c.x}%;top:${c.y}%;width:${c.w}%;--ci:${i};--dd:${c.drift}s;--ddl:${(-i * 2.3).toFixed(1)}s"><span class="dnt-drift">${cloud(uid + 'c' + i, c.shape)}</span></span>`)).join('');
  const craters = CRATERS.map(([x, y, d], i) => `<span class="dnt-crater${i === CRATERS.length - 1 ? ' dnt-x' : ''}" style="left:${x}%;top:${y}%;width:${d}%;height:${d}%"></span>`).join('');
  return `<button type="button" role="switch" class="dnt-btn"><span class="dnt-sky" aria-hidden="true">`
    + '<span class="dnt-layer dnt-layer--night"></span><span class="dnt-layer dnt-layer--day"></span><span class="dnt-layer dnt-layer--dusk"></span><span class="dnt-layer dnt-glint"></span>'
    + stars + clouds(false)
    + `<span class="dnt-knob"><span class="dnt-lean"><span class="dnt-halo"></span><span class="dnt-glow"></span><span class="dnt-disc"><span class="dnt-sun"></span><span class="dnt-craters">${craters}</span></span></span></span>`
    + clouds(true) + '<span class="dnt-layer dnt-rim"></span></span></button>';
};

export function dayNightToggle(root, { checked = false, label, onChange }) {
  let night = checked;
  root.classList.add('dnt');
  root.innerHTML = markup('dnt' + count++);
  const button = root.querySelector('.dnt-btn');
  const sky = root.querySelector('.dnt-sky');
  button.setAttribute('aria-label', label);
  sky.style.setProperty('--dnt-p', night ? 1 : 0);
  const swing = new Swing(sky, root.querySelector('.dnt-knob'), night ? 1 : 0);
  const paint = () => { root.toggleAttribute('data-night', night); button.setAttribute('aria-checked', String(night)); };
  paint();
  const set = (value) => { night = value; paint(); swing.go(night ? 1 : 0); };

  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const onMq = () => { swing.reduce = mq.matches; };
  onMq();
  mq.addEventListener?.('change', onMq);
  new IntersectionObserver((entries) => root.toggleAttribute('data-off', !entries[entries.length - 1].isIntersecting)).observe(root);
  requestAnimationFrame(() => requestAnimationFrame(() => { swing.ready = true; root.setAttribute('data-ready', ''); }));

  const release = () => root.removeAttribute('data-sink');
  button.addEventListener('click', () => { set(!night); root.setAttribute('data-hold', ''); onChange?.(night); });
  button.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    root.setAttribute('data-sink', '');
    let t = 0;
    const up = () => { release(); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); clearTimeout(t); };
    t = setTimeout(up, 900);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  });
  button.addEventListener('keydown', (e) => { if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) root.setAttribute('data-sink', ''); });
  button.addEventListener('keyup', release);
  button.addEventListener('blur', release);
  for (const type of ['pointerenter', 'pointerleave']) button.addEventListener(type, () => root.removeAttribute('data-hold'));
  return { set, button };
}
