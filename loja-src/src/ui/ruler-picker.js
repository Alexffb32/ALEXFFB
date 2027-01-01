// Ruler picker (drag a ruler under a fixed needle), ported to plain JavaScript from the ProfitizeBuild "Ruler Picker"
// component chosen by the owner. Same physics and DOM. Differences: no React; it rests only every `every` ticks; the
// major ticks are labelled with format(value). Styles in styles/ruler.css.

const SPRING = {
	snap: [24, .6],
	go: [15, .8],
	edge: [19, .9],
	drum: [30, .72]
};
const COAST = .34;
const DETENT = 576;
const FLING_MAX = 5200;
const TAP_SLOP = 6;
const CELL = 1.5;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mod = (v, m) => (v % m + m) % m;
const smooth = (a, b, x) => {
	const t = clamp((x - a) / (b - a), 0, 1);
	return t * t * (3 - 2 * t);
};
// the rubber band: past an end, the farther the finger goes, the less the ruler moves (d in px, dim the component width)
const rubber = (d, dim) => (1 - 1 / (d * .55 / dim + 1)) * dim;
const unrubber = (r, dim) => dim / .55 * (1 / (1 - Math.min(r, dim * .98) / dim) - 1);
// one spring step, in 1/240 s slices: returns the new position and velocity
function stepSpring(x, v, goal, [w, z], dt) {
	for (let left = dt; left > 1e-6; left -= 1 / 240) {
		const h = Math.min(1 / 240, left);
		v += (-w * w * (x - goal) - 2 * z * w * v) * h;
		x += v * h;
	}
	return [x, v];
}
function decimalsOf(n) {
	const s = String(n);
	if (s.includes("e-")) return Number(s.split("e-")[1]) || 0;
	const i = s.indexOf(".");
	return i < 0 ? 0 : s.length - i - 1;
}
const plain = (v, dec) => v.toLocaleString("en-US", {
	minimumFractionDigits: dec,
	maximumFractionDigits: dec
});
const valueAt = (L, i) => Math.round((L.min + i * L.step) * 10 ** L.dec) / 10 ** L.dec;
const indexOf = (L, v) => clamp(Math.round((v - L.min) / L.step), 0, L.n - 1);
// digits by place (how many digits are to their right), what comes before the number by position from the start and what
// comes after it by position from the end. From "$950" to "$1,000", the "$" and the ones, tens and hundreds places
// stay the same slots: only the "1" and the "," come in
function tokenize(s) {
	const cs = Array.from(s);
	const isD = (c) => c >= "0" && c <= "9";
	const first = cs.findIndex(isD);
	const last = cs.length - 1 - [...cs].reverse().findIndex(isD);
	const out = [];
	let right = 0;
	for (let i = cs.length - 1; i >= 0; i--) {
		const c = cs[i];
		if (first < 0 || i < first) out.push({
			key: "p" + i,
			ch: c,
			digit: false
		});
		else if (i > last) out.push({
			key: "x" + (cs.length - 1 - i),
			ch: c,
			digit: false
		});
		else if (isD(c)) out.push({
			key: "d" + right++,
			ch: c,
			digit: true
		});
		else out.push({
			key: "s" + right,
			ch: c,
			digit: false
		});
	}
	return out.reverse();
}
class RulerEngine {
	reduce = false;
	fine = false;
	e;
	live;
	onShown;
	W = 0;
	g = 10;
	ph = 36;
	ticks = [];
	nums = [];
	widths = new Map();
	slots = new Map();
	label = "";
	pos = 0;
	vel = 0;
	goal = 0;
	mode = "idle";
	spring = SPRING.snap;
	shown = 0;
	committed = 0;
	cur = 0;
	from = 0;
	user = false;
	held = false;
	touch = false;
	drag = null;
	hover = -1;
	dirty = true;
	raf = 0;
	last = 0;
	timers = new Set();
	pulseAnim = null;
	constructor(root, live, onShown) {
		const q = (c) => root.querySelector(".rlp-" + c);
		const [capL, capR] = root.querySelectorAll(".rlp-cap");
		this.e = {
			root,
			capL,
			capR,
			probe: q("probe"),
			scale: q("scale"),
			rail: q("rail"),
			marks: q("marks"),
			pin: q("pin"),
			text: q("text"),
			meter: q("meter"),
			mid: q("mid"),
			shade: q("shade")
		};
		this.live = live;
		this.onShown = onShown;
		const L = live();
		this.shown = this.committed = L.at;
		this.cur = valueAt(L, L.at);
		this.measure();
		this.pos = this.goal = L.at * this.g;
		this.setLabel(L.fmt(this.cur), 0, true);
		this.dirty = true;
		this.render();
	}
	/* measurements: the width, the gap between ticks (from --rlp-g) and the tag height */
	measure() {
		const { root, probe, capL } = this.e;
		const at = this.pos / this.g;
		const goalAt = this.goal / this.g;
		this.W = root.clientWidth;
		this.g = parseFloat(getComputedStyle(probe).width) || 10;
		this.ph = parseFloat(getComputedStyle(capL).height) || 36;
		this.pos = at * this.g;
		this.goal = goalAt * this.g;
		this.widths.clear();
		this.fill(this.ticks, Math.ceil(this.W / this.g) + 4, this.e.rail, "rlp-tick");
		this.fill(this.nums, Math.ceil(this.W / (this.g * this.live().major)) + 2, this.e.marks, "rlp-num");
		if (this.label) this.setLabel(this.label, 0, true);
		this.dirty = true;
		this.render();
	}
	// only the ticks and the numbers that fit the width exist
	fill(list, n, parent, cls) {
		while (list.length < n) {
			const el = document.createElement("span");
			el.className = cls;
			el.style.opacity = "0";
			parent.appendChild(el);
			list.push({
				el,
				cls,
				on: false,
				i: NaN
			});
		}
		while (list.length > n) list.pop().el.remove();
	}
	// a piece's opacity; returns whether it shows (hidden, it gets no more writes)
	vis(p, o) {
		if (o <= 0) {
			if (p.on) p.el.style.opacity = "0";
			return p.on = false;
		}
		p.el.style.opacity = o.toFixed(3);
		return p.on = true;
	}
	cls(p, cls) {
		if (cls !== p.cls) p.el.className = p.cls = cls;
	}
	/* the ruler: position, bell profile tied to the needle, major ticks and numbers */
	render() {
		if (!this.dirty) return;
		this.dirty = false;
		const L = this.live();
		const { W, g } = this;
		const c = W / 2;
		const i0 = Math.floor((this.pos - c) / g) - 1;
		for (let j = 0; j < this.ticks.length; j++) {
			const t = this.ticks[j];
			const i = i0 + j;
			const x = c + i * g - this.pos;
			const d = Math.abs(x - c) / c;
			if (!this.vis(t, i < 0 || i >= L.n ? 0 : 1 - smooth(.5, 1, d))) continue;
			// the bell: grows all the way to the needle (a curved ramp, no flat top) and keeps a quarter of the height at the ends
			const h = .27 + .73 * Math.pow(1 - Math.min(d, 1), 1.5);
			this.cls(t, "rlp-tick" + (mod(L.base + i, L.major) ? "" : " rlp-tick--major") + (i === this.hover ? " is-hover" : ""));
			t.el.style.transform = `translate3d(${x.toFixed(2)}px,${((1 - h) * 100).toFixed(2)}%,0)`;
		}
		const M = L.major;
		const first = Math.ceil((i0 + L.base) / M) * M - L.base;
		for (let k = 0; k < this.nums.length; k++) {
			const m = this.nums[k];
			const i = first + k * M;
			const x = c + i * g - this.pos;
			if (!this.vis(m, i < 0 || i >= L.n ? 0 : 1 - smooth(.4, .92, Math.abs(x - c) / c))) continue;
			if (m.i !== i) m.el.textContent = L.fmt(valueAt(L, m.i = i));
			this.cls(m, "rlp-num" + (Math.abs(x - c) < g / 2 ? " is-on" : ""));
			m.el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
		}
	}
	/* the tag */
	charW(ch) {
		let w = this.widths.get(ch);
		if (w === undefined) {
			// eight copies so the width comes out with tenths (offsetWidth is an integer and ignores the outside scale)
			this.e.meter.textContent = ch.repeat(8);
			this.widths.set(ch, w = this.e.meter.offsetWidth / 8);
		}
		return w;
	}
	// changes everything without a transition (mount, resize, new format)
	still(fn) {
		const { root } = this.e;
		if (!root.hasAttribute("data-ready")) return fn();
		root.setAttribute("data-still", "");
		fn();
		void root.offsetWidth;
		root.removeAttribute("data-still");
	}
	setLabel(text, dir, now) {
		if (text === this.label && !now) return;
		const instant = now || this.reduce || dir === 0;
		const run = () => {
			const toks = tokenize(text);
			const ws = toks.map((t) => this.charW(t.digit ? "0" : t.ch));
			const total = ws.reduce((a, b) => a + b, 0);
			let x = -total / 2;
			const keep = new Set();
			toks.forEach((tk, k) => {
				keep.add(tk.key);
				let s = this.slots.get(tk.key);
				if (s && (!!s.col !== tk.digit || !tk.digit && s.ch !== tk.ch)) {
					this.drop(s, dir, instant);
					s = undefined;
				}
				if (!s) this.make(tk, x, dir, instant);
				else {
					if (s.col && s.ch !== tk.ch) {
						// the drum moves one cell in the direction of the change (as the value goes up, the new digit comes from below)
						// and only shows digits that existed: from 950 to 1,000, the tens place goes from 5 straight to 0
						if (!instant) s.t += dir > 0 ? 1 : -1;
						s.cells.set(s.t, s.ch = tk.ch);
						if (instant) [s.p, s.v] = [s.t, 0];
						this.tape(s);
					}
					if (s.x !== x) this.place(s, s.x = x, 0);
				}
				x += ws[k];
			});
			for (const s of [...this.slots.values()]) if (!keep.has(s.key)) this.drop(s, dir, instant);
			this.label = text;
			this.pill(total);
		};
		if (instant) this.still(run);
		else run();
		this.kick();
	}
	place(s, x, y) {
		s.el.style.transform = `translate3d(${x.toFixed(2)}px,${y}em,0)`;
	}
	// rewrites the tape with the cells between the position and the target (the ones outside already went by) and places it
	tape(s) {
		const a = Math.min(Math.floor(s.p), s.t);
		const b = Math.max(Math.ceil(s.p), s.t);
		for (const k of s.cells.keys()) if (k < a || k > b) s.cells.delete(k);
		let txt = "";
		for (let k = a; k <= b; k++) txt += (k > a ? "\n" : "") + (s.cells.get(k) ?? "");
		s.col.textContent = txt;
		s.lo = a;
		this.roll(s);
	}
	roll(s) {
		s.col.style.transform = `translate3d(0,${(-(s.p - s.lo) * CELL).toFixed(4)}em,0)`;
	}
	make(tk, x, dir, instant) {
		const el = document.createElement("span");
		el.className = "rlp-ch" + (tk.key[0] === "p" || tk.key[0] === "x" ? " is-unit" : "");
		let col = null;
		if (tk.digit) {
			const drum = el.appendChild(document.createElement("span"));
			drum.className = "rlp-drum";
			col = drum.appendChild(document.createElement("span"));
			col.className = "rlp-col";
			col.textContent = tk.ch;
		} else el.textContent = tk.ch;
		const s = {
			key: tk.key,
			ch: tk.ch,
			el,
			col,
			cells: new Map([[0, tk.ch]]),
			x,
			p: 0,
			v: 0,
			t: 0,
			lo: 0
		};
		if (!instant) el.style.opacity = "0";
		this.place(s, x, instant ? 0 : dir > 0 ? .6 : -.6);
		this.e.text.appendChild(el);
		if (!instant) {
			void getComputedStyle(el).opacity;
			// whatever comes in waits for the neighbors to make room
			el.classList.add("is-in");
			el.style.opacity = "1";
			this.place(s, x, 0);
			this.later(() => el.classList.remove("is-in"), 320);
		}
		this.slots.set(tk.key, s);
	}
	drop(s, dir, instant) {
		this.slots.delete(s.key);
		if (instant) return s.el.remove();
		s.el.classList.remove("is-in");
		s.el.classList.add("is-out");
		s.el.style.opacity = "0";
		this.place(s, s.x, dir > 0 ? -.6 : .6);
		this.later(() => s.el.remove(), 220);
	}
	// the pill in three pieces: two round caps that move sideways and the middle stretched with scaleX (which distorts no
	// corner), plus the soft shadow below. The width follows the text without pushing anything around it
	pill(total) {
		const { ph } = this;
		const w = Math.max(ph * 1.5, total + ph * .84);
		const half = (w - ph) / 2;
		const { capL, capR, mid, shade } = this.e;
		capL.style.transform = `translate3d(${(-half).toFixed(2)}px,0,0)`;
		capR.style.transform = `translate3d(${half.toFixed(2)}px,0,0)`;
		mid.style.transform = `scaleX(${((w - ph) / 100).toFixed(4)})`;
		shade.style.transform = `scaleX(${(w / 100).toFixed(4)})`;
	}
	drums(dt) {
		let busy = false;
		for (const s of this.slots.values()) {
			if (!s.col || s.p === s.t && s.v === 0) continue;
			if (this.reduce || Math.abs(s.t - s.p) < .002 && Math.abs(s.v) < .02) {
				;
				[s.p, s.v] = [s.t, 0];
				this.tape(s);
			} else {
				;
				[s.p, s.v] = stepSpring(s.p, s.v, s.t, SPRING.drum, dt);
				this.roll(s);
				busy = true;
			}
		}
		return busy;
	}
	/* the loop */
	kick() {
		if (this.raf) return;
		this.last = performance.now();
		this.raf = requestAnimationFrame(this.frame);
	}
	frame = (now) => {
		this.raf = 0;
		const dt = clamp((now - this.last) / 1e3, 0, 1 / 20);
		this.last = now;
		let busy = false;
		if (this.mode === "coast") busy = this.coast(dt);
		else if (this.mode === "spring") {
			;
			[this.pos, this.vel] = stepSpring(this.pos, this.vel, this.goal, this.spring, dt);
			this.dirty = true;
			busy = Math.abs(this.pos - this.goal) > .03 || Math.abs(this.vel) > 3;
			if (!busy) this.settle();
		}
		this.follow();
		this.render();
		if (this.drums(dt)) busy = true;
		if (busy) this.raf = requestAnimationFrame(this.frame);
	};
	// the coast: exponential friction, and the ticks become detents (a periodic force pulling to the nearest one). Without
	// the energy to clear the next one, the ruler drops into the tick's well and the snap spring finishes the motion
	coast(dt) {
		const L = this.live();
		const max = (L.n - 1) * this.g;
		const G = this.g * L.every;
		const q = 2 * Math.PI / G;
		const kc = DETENT / (q * q);
		for (let left = dt; left > 1e-6; left -= 1 / 240) {
			const h = Math.min(1 / 240, left);
			this.vel += (-this.vel / COAST - DETENT / q * Math.sin(q * this.pos)) * h;
			this.pos += this.vel * h;
			if (this.pos < 0 || this.pos > max) {
				this.toSpring(this.pos < 0 ? 0 : max, SPRING.edge);
				break;
			}
			// stuck in a well (no energy for the next hill): the spring takes over when it reaches the bottom, with the falling
			// speed, so it overshoots the tick a little and comes back; nearly stopped, it takes over wherever it is
			const tick = Math.round(this.pos / G) * G;
			const held = .5 * this.vel * this.vel + kc * (1 - Math.cos(q * this.pos)) < 2 * kc;
			if (held && (Math.abs(this.pos - tick) < this.g * .5 || Math.abs(this.vel) < 12)) {
				this.toSpring(clamp(tick, 0, max), SPRING.snap);
				break;
			}
		}
		this.dirty = true;
		return true;
	}
	toSpring(goal, spring) {
		this.goal = goal;
		this.spring = spring;
		this.mode = "spring";
	}
	// the tag follows the tick under the needle (except when it shows a destination)
	follow() {
		if (this.held) return;
		const L = this.live();
		const i = clamp(Math.round(this.pos / this.g), 0, L.n - 1);
		if (i === this.shown) return;
		this.show(i, Math.sign(i - this.shown));
		if (this.user) L.onInput?.(this.cur);
	}
	show(i, dir) {
		const L = this.live();
		this.shown = i;
		this.cur = valueAt(L, i);
		this.setLabel(L.fmt(this.cur), dir, false);
		this.onShown(this.cur);
	}
	settle() {
		this.mode = "idle";
		this.vel = 0;
		this.held = false;
		this.follow();
		if (!this.user) return;
		this.user = false;
		if (this.shown !== this.committed) this.live().onChange?.(valueAt(this.live(), this.committed = this.shown));
		if (this.shown !== this.from) this.pulse();
		// controlled: if the owner didn't accept the value, the ruler goes back to theirs
		this.later(() => this.sync(), 80);
	}
	// the snap pulse (with "reduce motion", just an opacity blink) and, on touch, a short vibration
	pulse() {
		const { pin } = this.e;
		this.pulseAnim?.cancel();
		this.pulseAnim = this.reduce ? pin.animate?.([
			{ opacity: 1 },
			{ opacity: .7 },
			{ opacity: 1 }
		], {
			duration: 200,
			easing: "ease-out"
		}) : pin.animate?.([
			{
				transform: "scale(1)",
				easing: "cubic-bezier(.23,1,.32,1)"
			},
			{
				transform: "scale(1.065)",
				offset: .3,
				easing: "cubic-bezier(.45,0,.55,1)"
			},
			{ transform: "scale(1)" }
		], { duration: 320 });
		try {
			if (this.touch) navigator.vibrate?.(8);
		} catch {}
	}
	later(fn, ms) {
		const id = window.setTimeout(() => {
			this.timers.delete(id);
			fn();
		}, ms);
		this.timers.add(id);
	}
	/* where the ruler goes */
	goTo(i, user) {
		i = clamp(Math.round(i / this.live().every) * this.live().every, 0, this.live().n - 1);
		if (this.mode === "idle") this.from = this.shown;
		this.user = user;
		this.held = true;
		if (i !== this.shown) this.show(i, Math.sign(i - this.shown));
		const goal = i * this.g;
		if (this.reduce) return this.jump(goal);
		this.toSpring(goal, Math.abs(goal - this.pos) <= this.g * 2.5 ? SPRING.snap : SPRING.go);
		this.kick();
	}
	// reduced motion: when close, the ruler just moves; when far, it fades out, moves and fades back in quickly
	jump(goal) {
		const G = this.g * this.live().every;
		goal = Math.round(goal / G) * G;
		const done = () => {
			this.pos = this.goal = goal;
			this.dirty = true;
			this.render();
			this.settle();
		};
		this.mode = "idle";
		if (Math.abs(goal - this.pos) <= this.g * 2.5) return done();
		this.e.scale.animate([
			{ opacity: 1 },
			{ opacity: 0 },
			{ opacity: 1 }
		], {
			duration: 240,
			easing: "ease-out"
		});
		this.later(done, 100);
	}
	// the value from outside (controlled mode), when the user isn't interacting
	sync() {
		const L = this.live();
		if (L.value === undefined || this.drag || this.mode !== "idle") return;
		const i = indexOf(L, L.value);
		this.committed = i;
		if (i !== this.shown || Math.abs(this.pos - i * this.g) > .5) this.goTo(i, false);
	}
	// the format may have changed (another unit, another prefix)
	refresh() {
		const L = this.live();
		const t = L.fmt(valueAt(L, this.shown));
		if (t !== this.label) this.setLabel(t, 0, true);
	}
	/* the gesture */
	local(ev) {
		const { root } = this.e;
		const r = root.getBoundingClientRect();
		const s = root.offsetWidth && r.width / root.offsetWidth || 1;
		return {
			s,
			x: (ev.clientX - r.left) / s,
			y: (ev.clientY - r.top) / s
		};
	}
	down(ev) {
		const L = this.live();
		if (L.disabled || this.drag || ev.pointerType === "mouse" && ev.button !== 0) return;
		const { root } = this.e;
		const { s, x } = this.local(ev);
		const max = (L.n - 1) * this.g;
		const t = performance.now();
		if (this.mode === "idle") this.from = this.shown;
		// the raw position, so the drag continues from where the ruler is, even inside the rubber band
		const raw0 = this.pos < 0 ? -unrubber(-this.pos, this.W) : this.pos > max ? max + unrubber(this.pos - max, this.W) : this.pos;
		const onScale = this.e.scale.contains(ev.target);
		const caught = this.mode !== "idle" && Math.abs(this.vel) > 80;
		const touch = ev.pointerType === "touch";
		this.drag = {
			id: ev.pointerId,
			x0: ev.clientX,
			raw0,
			s,
			lx: x,
			t0: t,
			moved: 0,
			onScale,
			caught,
			touch,
			samples: [{
				t,
				p: this.pos
			}]
		};
		this.mode = "drag";
		this.vel = 0;
		this.held = false;
		this.user = true;
		this.hover = -1;
		this.dirty = true;
		root.setAttribute("data-grab", "");
		try {
			root.setPointerCapture(ev.pointerId);
		} catch {}
		window.addEventListener("pointermove", this.move);
		window.addEventListener("pointerup", this.up);
		window.addEventListener("pointercancel", this.up);
		this.kick();
	}
	move = (ev) => {
		const d = this.drag;
		if (!d || ev.pointerId !== d.id) return;
		const max = (this.live().n - 1) * this.g;
		const dx = (ev.clientX - d.x0) / d.s;
		const raw = d.raw0 - dx;
		d.moved = Math.max(d.moved, Math.abs(dx));
		this.pos = raw < 0 ? -rubber(-raw, this.W) : raw > max ? max + rubber(raw - max, this.W) : raw;
		d.samples.push({
			t: performance.now(),
			p: this.pos
		});
		if (d.samples.length > 12) d.samples.shift();
		this.dirty = true;
		this.kick();
	};
	up = (ev) => {
		const d = this.drag;
		if (!d || ev.pointerId !== d.id) return;
		this.end();
		const t = performance.now();
		if (ev.type === "pointerup" && d.moved < TAP_SLOP && d.onScale && !d.caught && t - d.t0 < 700) return this.goTo(Math.round((d.raw0 + d.lx - this.W / 2) / this.g), true);
		// the velocity over the last ~90 ms; a finger held still before release doesn't fling
		let v = 0;
		const ss = d.samples;
		const z = ss[ss.length - 1];
		if (ev.type === "pointerup" && t - z.t < 70) {
			let k = ss.length - 1;
			while (k > 0 && z.t - ss[k - 1].t < 90) k--;
			const span = (z.t - ss[k].t) / 1e3;
			if (span > .008) v = (z.p - ss[k].p) / span;
		}
		this.release(clamp(v, -FLING_MAX, FLING_MAX));
	};
	release(v) {
		const max = (this.live().n - 1) * this.g;
		this.held = false;
		if (this.reduce) return this.jump(clamp(Math.round(this.pos / this.g), 0, this.live().n - 1) * this.g);
		this.vel = v;
		if (this.pos < 0 || this.pos > max) this.toSpring(this.pos < 0 ? 0 : max, SPRING.edge);
		else this.mode = "coast";
		this.kick();
	}
	end() {
		const d = this.drag;
		if (!d) return;
		this.drag = null;
		this.touch = d.touch;
		window.removeEventListener("pointermove", this.move);
		window.removeEventListener("pointerup", this.up);
		window.removeEventListener("pointercancel", this.up);
		try {
			this.e.root.releasePointerCapture(d.id);
		} catch {}
		this.e.root.removeAttribute("data-grab");
	}
	// disabled mid-gesture: release where it is and snap (and blur, like a native field)
	cancel() {
		if (this.drag) {
			this.end();
			this.release(0);
		}
		if (document.activeElement === this.e.root) this.e.root.blur();
		this.out();
	}
	// hover (mouse only): the tick under the cursor darkens, because that's where a click goes
	over(ev) {
		if (this.drag || !this.fine || ev.pointerType !== "mouse" || this.live().disabled) return;
		const { x, y } = this.local(ev);
		const { offsetTop: top, offsetHeight: h } = this.e.scale;
		const i = y >= top && y <= top + h ? clamp(Math.round((this.pos + x - this.W / 2) / this.g), 0, this.live().n - 1) : -1;
		if (i === this.hover) return;
		this.hover = i;
		this.dirty = true;
		this.kick();
	}
	out() {
		if (this.hover === -1) return;
		this.hover = -1;
		this.dirty = true;
		this.kick();
	}
	key(ev) {
		const L = this.live();
		if (L.disabled || this.drag) return;
		const M = L.major;
		const step = {
			ArrowRight: L.every,
			ArrowUp: L.every,
			ArrowLeft: -L.every,
			ArrowDown: -L.every,
			PageUp: M,
			PageDown: -M,
			Home: -L.n,
			End: L.n
		};
		if (!(ev.key in step)) return;
		ev.preventDefault();
		const i = clamp(this.shown + step[ev.key], 0, L.n - 1);
		this.goTo(i, true);
		if (i !== this.committed) L.onChange?.(valueAt(L, this.committed = i));
	}
	destroy() {
		cancelAnimationFrame(this.raf);
		this.end();
		this.timers.forEach((id) => clearTimeout(id));
		this.pulseAnim?.cancel();
		for (const p of [...this.ticks, ...this.nums]) p.el.remove();
		this.e.text.replaceChildren();
		this.ticks = [];
		this.nums = [];
		this.slots.clear();
	}
}
/* ------------------------------------------------------------------------------------------------------------------ */
/* the component                                                                                                       */

const HTML = `<div class="rlp-box">
  <span class="rlp-probe" aria-hidden="true"></span>
  <div class="rlp-scale" aria-hidden="true"><div class="rlp-rail"></div><div class="rlp-marks"></div></div>
  <span class="rlp-needle" aria-hidden="true"></span>
  <div class="rlp-tag" aria-hidden="true"><div class="rlp-pin">
    <span class="rlp-shade"></span><span class="rlp-cap"></span><span class="rlp-mid"></span><span class="rlp-cap"></span>
    <svg class="rlp-tip" viewBox="0 0 14 7" aria-hidden="true" focusable="false"><path d="M0 0h14C10.6 0 8.9 6.2 7 6.2S3.4 0 0 0Z"/></svg>
    <span class="rlp-text"></span><span class="rlp-meter"></span>
  </div></div>
</div>`;

export function rulerPicker(root, { max, every, value = 0, format, label, onChange }) {
  root.classList.add('rlp');
  root.setAttribute('role', 'slider');
  root.tabIndex = 0;
  root.setAttribute('aria-label', label);
  root.setAttribute('aria-orientation', 'horizontal');
  root.setAttribute('aria-valuemin', '0');
  root.setAttribute('aria-valuemax', String(max));
  root.innerHTML = HTML;
  const L = { n: max + 1, min: 0, step: 1, dec: 0, major: every, every, base: 0, fmt: format, disabled: false, at: value, onChange };
  const show = (v) => { L.at = v; root.setAttribute('aria-valuenow', String(v)); root.setAttribute('aria-valuetext', format(v)); };
  show(value);
  const eng = new RulerEngine(root, () => L, show);
  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mqFine = matchMedia('(hover: hover) and (pointer: fine)');
  const onMq = () => { eng.reduce = mqReduce.matches; eng.fine = mqFine.matches; };
  onMq();
  mqReduce.addEventListener?.('change', onMq);
  mqFine.addEventListener?.('change', onMq);
  root.setAttribute('data-live', '');
  let w = root.clientWidth;
  new ResizeObserver(() => { if (root.clientWidth !== w) eng.measure(); w = root.clientWidth; }).observe(root);
  requestAnimationFrame(() => requestAnimationFrame(() => root.setAttribute('data-ready', '')));
  root.addEventListener('pointerdown', (e) => eng.down(e));
  root.addEventListener('pointermove', (e) => eng.over(e));
  root.addEventListener('pointerleave', () => eng.out());
  root.addEventListener('keydown', (e) => eng.key(e));
  root.addEventListener('dragstart', (e) => e.preventDefault());
}
