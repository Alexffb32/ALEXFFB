// The blob: a 2D fluid simulated on the GPU (the classic "stable fluids" method: semi-Lagrangian advection,
// vorticity confinement and pressure projection with Jacobi). Two fields, both at low resolution:
//   · velocity (page px per second), one point every velStep px;
//   · ink (how much ink there is at each point), one point every INK_STEP px.
// The stage cuts the ink at a threshold (ink > 1 = inside the blob), so the edge is hard.
//
// The ink lives in PAGE space: when the page scrolls, the fields move with it. For that, each field is a window over
// the page, the size of the screen, whose origin only moves in whole-point steps (nothing smears on scroll); the
// remainder becomes an offset at read time.
//
// While the cursor moves, ink drips at a fixed rate per SECOND (not per px of path): a slow stroke builds up and
// lasts longer, a fast stroke comes out wide but shallow and fades soon. It drips in a "soft cone" shape (an
// exponential tail, longer the faster the cursor) and fades by multiplying by a factor on every step; with an
// exponential tail and fade, the edge recedes at a constant speed, TAIL / INK_LIFE px per second.
import { VERT_FULLSCREEN, program, target, pair } from './gl.js';

// ---- the blob numbers (page px and seconds) ----
const INK_STEP = 2; // one ink point every 2 px
const JACOBI = 30; // pressure passes per frame (the previous frame's serves as a guess, so it converges over the frames)
const INK_LIFE = 0.38; // ink time constant (s): in INK_LIFE seconds it drops to 37%
const VEL_LIFE = 1.2; // same for the velocity: the liquid keeps moving a good while after the gesture
const TAIL = 10; // length of the ink cone's tail with the cursor still (px): it sets the width of the trail
const FAST_TAIL = 1.35; // how much the tail grows with the cursor speed
const FAST_LOAD = 0.55; // fraction of the ink the brush releases when the cursor goes past ~300 px/s
const SOFTNESS = 8; // rounds the tip of the cone (px)
const DROPLETS = 0.4; // how much the brush load wobbles from one segment to the next (what breaks the trail into drops)
const SPLASH_FROM = 700; // above this cursor speed (px/s) the gesture splashes
const SPLASHES = 26; // splashes per second on a very fast gesture
const RATE = 105; // ink per second while the cursor moves slowly
const SLOW = 85; // below this speed (px/s) the rate drops proportionally: an almost still cursor barely drips
const VEL_RADIUS = 95; // radius of the velocity push (px)
const PULL = 17; // how quickly the liquid picks up the cursor velocity (1/s)
const DRAG = 1.0; // fraction of the cursor velocity the liquid picks up, up to the cap below
const VEL_MAX = 260; // cap on the velocity the cursor passes to the liquid (px/s): on a fast gesture the trail falls behind and the head carries on with momentum
const VORTICITY = 1.5; // strength of the vorticity confinement
const THICKNESS = 9; // the liquid is thick: how quickly a point's velocity mixes with its neighbors' (1/s)
const INK_CAP = 4000; // ink cap at a point
const LINGER = 2.4; // after the last stroke, the simulation runs this much longer and sleeps (s)

// the tail grows with the cursor speed: a fast stroke comes out wide
const tail = (v) => TAIL * (1 + FAST_TAIL * (Math.min(v, 2600) / 1000) ** 0.75);
// and the brush releases less ink: above ~300 px/s, a bit more than half
const load = (v) => Math.min(1, v / SLOW) * (FAST_LOAD + (1 - FAST_LOAD) / (1 + (v / 260) ** 4));

const DIST = `
float distSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}`;

// carries the velocity field along its own flow (and follows the scroll: uJump)
const FRAG_ADVECT_VEL = `#version 300 es
precision highp float;
uniform sampler2D uVel;
uniform vec2 uSize, uJump, uPoint;
uniform float uDt, uKeep, uThick;
in vec2 vUv; out vec4 o;
void main() {
  vec2 here = vUv + uJump;
  vec2 v = texture(uVel, here).xy;
  vec2 from = here - v * uDt / uSize;
  vec2 inside = step(vec2(0.0), from) * step(from, vec2(1.0));
  // thick liquid: each point pulls a little toward the average of its four neighbors (and that erases the checkerboard
  // the grid projection lets through)
  vec2 media = 0.25 * (texture(uVel, from + vec2(uPoint.x, 0.0)).xy + texture(uVel, from - vec2(uPoint.x, 0.0)).xy
                     + texture(uVel, from + vec2(0.0, uPoint.y)).xy + texture(uVel, from - vec2(0.0, uPoint.y)).xy);
  o = vec4(mix(texture(uVel, from).xy, media, uThick) * (uKeep * inside.x * inside.y), 0.0, 1.0);
}`;

// the cursor push: whatever is close to the segment gains velocity in the cursor direction, up to the target
// velocity. It only accelerates: the cursor stopping does not brake the liquid, which carries on with momentum.
const FRAG_PUSH = `#version 300 es
precision highp float;
uniform sampler2D uVel;
uniform vec2 uSize, uA, uB, uDir;
uniform float uRadius, uStrength, uTarget;
in vec2 vUv; out vec4 o;
${DIST}
void main() {
  vec2 v = texture(uVel, vUv).xy;
  float d = distSegment(vUv * uSize, uA, uB);
  float w = clamp(exp(-d * d / (uRadius * uRadius)) * uStrength, 0.0, 1.0);
  v += uDir * max(0.0, uTarget - dot(v, uDir)) * w;
  o = vec4(v, 0.0, 1.0);
}`;

const FRAG_CURL = `#version 300 es
precision highp float;
uniform sampler2D uVel;
uniform vec2 uPoint;
in vec2 vUv; out vec4 o;
void main() {
  float e = texture(uVel, vUv - vec2(uPoint.x, 0.0)).y;
  float d = texture(uVel, vUv + vec2(uPoint.x, 0.0)).y;
  float c = texture(uVel, vUv - vec2(0.0, uPoint.y)).x;
  float b = texture(uVel, vUv + vec2(0.0, uPoint.y)).x;
  o = vec4(0.5 * ((d - e) - (b - c)), 0.0, 0.0, 1.0);
}`;

// vorticity confinement: gives back to the swirls the energy that advection smooths out
const FRAG_VORTICITY = `#version 300 es
precision highp float;
uniform sampler2D uVel, uRot;
uniform vec2 uPoint;
uniform float uStrength;
in vec2 vUv; out vec4 o;
void main() {
  float e = abs(texture(uRot, vUv - vec2(uPoint.x, 0.0)).x);
  float d = abs(texture(uRot, vUv + vec2(uPoint.x, 0.0)).x);
  float c = abs(texture(uRot, vUv - vec2(0.0, uPoint.y)).x);
  float b = abs(texture(uRot, vUv + vec2(0.0, uPoint.y)).x);
  float w = texture(uRot, vUv).x;
  vec2 n = vec2(d - e, b - c);
  n /= length(n) + 1e-4;
  vec2 f = vec2(n.y, -n.x) * w * uStrength;
  o = vec4(texture(uVel, vUv).xy + f, 0.0, 1.0);
}`;

const FRAG_DIVERGENCE = `#version 300 es
precision highp float;
uniform sampler2D uVel;
uniform vec2 uPoint;
in vec2 vUv; out vec4 o;
void main() {
  float e = texture(uVel, vUv - vec2(uPoint.x, 0.0)).x;
  float d = texture(uVel, vUv + vec2(uPoint.x, 0.0)).x;
  float c = texture(uVel, vUv - vec2(0.0, uPoint.y)).y;
  float b = texture(uVel, vUv + vec2(0.0, uPoint.y)).y;
  o = vec4(0.5 * ((d - e) + (b - c)), 0.0, 0.0, 1.0);
}`;

// one Jacobi pass of the pressure equation
const FRAG_PRESSURE = `#version 300 es
precision highp float;
uniform sampler2D uPres, uDiv;
uniform vec2 uPoint, uJump;
uniform float uDamp;
in vec2 vUv; out vec4 o;
void main() {
  vec2 here = vUv + uJump;
  float e = texture(uPres, here - vec2(uPoint.x, 0.0)).x;
  float d = texture(uPres, here + vec2(uPoint.x, 0.0)).x;
  float c = texture(uPres, here - vec2(0.0, uPoint.y)).x;
  float b = texture(uPres, here + vec2(0.0, uPoint.y)).x;
  o = vec4((e + d + c + b) * uDamp * 0.25 - texture(uDiv, vUv).x * 0.25, 0.0, 0.0, 1.0);
}`;

// subtracts the pressure gradient from the velocity: what is left neither compresses nor stretches the liquid
const FRAG_PROJECT = `#version 300 es
precision highp float;
uniform sampler2D uVel, uPres;
uniform vec2 uPoint;
in vec2 vUv; out vec4 o;
void main() {
  float e = texture(uPres, vUv - vec2(uPoint.x, 0.0)).x;
  float d = texture(uPres, vUv + vec2(uPoint.x, 0.0)).x;
  float c = texture(uPres, vUv - vec2(0.0, uPoint.y)).x;
  float b = texture(uPres, vUv + vec2(0.0, uPoint.y)).x;
  o = vec4(texture(uVel, vUv).xy - 0.5 * vec2(d - e, b - c), 0.0, 1.0);
}`;

// carries the ink along the flow, follows the scroll and lets the ink fade
const FRAG_ADVECT_INK = `#version 300 es
precision highp float;
uniform sampler2D uInk, uVel;
uniform vec2 uSize, uJump;
uniform vec4 uToVel;
uniform float uDt, uKeep, uFade;
in vec2 vUv; out vec4 o;
void main() {
  vec2 v = texture(uVel, vUv * uToVel.xy + uToVel.zw).xy;
  vec2 from = vUv + uJump - v * uDt / uSize;
  vec2 inside = step(vec2(0.0), from) * step(from, vec2(1.0));
  float t = texture(uInk, from).x * inside.x * inside.y;
  o = vec4(clamp(t * uKeep - uFade, 0.0, ${INK_CAP.toFixed(1)}), 0.0, 0.0, 1.0);
}`;

// the ink of one segment of the cursor path: a soft cone around the segment (additive)
const FRAG_DRIP = `#version 300 es
precision highp float;
uniform vec2 uSize, uA, uB;
uniform float uAmount, uTail, uSoft;
in vec2 vUv; out vec4 o;
${DIST}
void main() {
  float d = distSegment(vUv * uSize, uA, uB);
  float q = sqrt(d * d + uSoft * uSoft) - uSoft;
  o = vec4(uAmount * exp(-q / uTail), 0.0, 0.0, 1.0);
}`;

/** Creates the fluid. Returns null if the GPU cannot render to a half-float texture (then the page has no blob). */
export function createFluid(gl) {
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;
  const HALF = gl.HALF_FLOAT;
  const progs = {
    advectVel: program(gl, VERT_FULLSCREEN, FRAG_ADVECT_VEL),
    push: program(gl, VERT_FULLSCREEN, FRAG_PUSH),
    rot: program(gl, VERT_FULLSCREEN, FRAG_CURL),
    vorticity: program(gl, VERT_FULLSCREEN, FRAG_VORTICITY),
    div: program(gl, VERT_FULLSCREEN, FRAG_DIVERGENCE),
    pres: program(gl, VERT_FULLSCREEN, FRAG_PRESSURE),
    project: program(gl, VERT_FULLSCREEN, FRAG_PROJECT),
    advectInk: program(gl, VERT_FULLSCREEN, FRAG_ADVECT_INK),
    drip: program(gl, VERT_FULLSCREEN, FRAG_DRIP),
  };

  let vel, ink, pres, div, rot; // the fields
  let velStep = 6;
  // size of each field in points and in page px; origin (corner of point 0,0) on the page
  const V = { nx: 0, ny: 0, lx: 0, ly: 0, oy: 0, oyPrev: 0 };
  const T = { nx: 0, ny: 0, lx: 0, ly: 0, oy: 0, oyPrev: 0 };
  let y0 = 0;
  let aliveUntil = 0, dirty = false, count = 0;
  const strokes = [];
  // what the stage needs to read the ink: uv = screenPx * scale + offset
  const sample = { tex: null, scale: [0, 0], offset: [0, 0], points: [0, 0] };

  const use = (prog, dest) => {
    gl.useProgram(prog.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, dest.fbo);
    gl.viewport(0, 0, dest.w, dest.h);
  };
  const bind = (prog, name, unit, tex) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(prog.u[name], unit);
  };
  const fullscreen = () => gl.drawArrays(gl.TRIANGLES, 0, 3);

  function reset(a) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, a.fbo);
    gl.viewport(0, 0, a.w, a.h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  function clear() {
    for (const c of [vel.read, vel.write, ink.read, ink.write, pres.read, pres.write]) reset(c);
    dirty = false;
    strokes.length = 0;
  }

  function origin(field, step) {
    field.oy = Math.floor(y0 / step) * step - step;
  }
  function updateSample() {
    sample.tex = ink.read.tex;
    sample.scale[0] = 1 / T.lx;
    sample.scale[1] = 1 / T.ly;
    sample.offset[0] = INK_STEP / T.lx;
    sample.offset[1] = (y0 - T.oy) / T.ly;
    sample.points[0] = T.nx;
    sample.points[1] = T.ny;
  }

  /** (Re)creates the fields for a w × h px view. */
  function measure(w, h) {
    // velocity at ~1/6 of the screen on desktop; on a narrow screen the points get a little smaller
    velStep = w < 760 ? 4 : 6;
    const nvx = Math.ceil(w / velStep) + 2, nvy = Math.ceil(h / velStep) + 3;
    const ntx = Math.ceil(w / INK_STEP) + 2, nty = Math.ceil(h / INK_STEP) + 3;
    if (vel && V.nx === nvx && V.ny === nvy && T.nx === ntx && T.ny === nty) return true;
    for (const c of [vel, ink, pres, div, rot]) c?.release();
    Object.assign(V, { nx: nvx, ny: nvy, lx: nvx * velStep, ly: nvy * velStep });
    Object.assign(T, { nx: ntx, ny: nty, lx: ntx * INK_STEP, ly: nty * INK_STEP });
    vel = pair(gl, nvx, nvy, gl.RG16F, gl.RG, HALF, gl.LINEAR);
    pres = pair(gl, nvx, nvy, gl.R16F, gl.RED, HALF, gl.NEAREST);
    div = target(gl, nvx, nvy, gl.R16F, gl.RED, HALF, gl.NEAREST);
    rot = target(gl, nvx, nvy, gl.R16F, gl.RED, HALF, gl.NEAREST);
    ink = pair(gl, ntx, nty, gl.R16F, gl.RED, HALF, gl.LINEAR);
    if (!vel.read.whole || !ink.read.whole || !div.whole) return false;
    origin(V, velStep);
    origin(T, INK_STEP);
    V.oyPrev = V.oy;
    T.oyPrev = T.oy;
    dirty = false;
    aliveUntil = 0;
    strokes.length = 0;
    updateSample();
    return true;
  }

  /** The view moved: y0 is the page y at the top of the drawn screen. */
  function move(newY0) {
    y0 = newY0;
    origin(V, velStep);
    origin(T, INK_STEP);
    if (!dirty) { V.oyPrev = V.oy; T.oyPrev = T.oy; }
    updateSample();
  }

  /** A segment of the cursor path, in page px: from (ax, ay) to (bx, by), with the cursor velocity (px/s). */
  function stroke(ax, ay, bx, by, vx, vy) {
    if (strokes.length < 4) strokes.push([ax, ay, bx, by, vx, vy]);
  }

  /** Advances the simulation. Returns true while there is a live blob. */
  function step(time, dt) {
    if (strokes.length) aliveUntil = time + LINGER;
    if (!strokes.length && !dirty) return false;
    if (!strokes.length && time > aliveUntil) { clear(); V.oyPrev = V.oy; T.oyPrev = T.oy; return false; }
    dirty = true;
    gl.disable(gl.BLEND);
    const pv = [1 / V.nx, 1 / V.ny];
    let p;

    // 1. the velocity advects itself
    p = progs.advectVel; use(p, vel.write);
    bind(p, 'uVel', 0, vel.read.tex);
    gl.uniform2f(p.u.uSize, V.lx, V.ly);
    gl.uniform2f(p.u.uJump, 0, (V.oy - V.oyPrev) / V.ly);
    gl.uniform2f(p.u.uPoint, pv[0], pv[1]);
    gl.uniform1f(p.u.uDt, dt);
    gl.uniform1f(p.u.uKeep, Math.exp(-dt / VEL_LIFE));
    gl.uniform1f(p.u.uThick, 1 - Math.exp(-dt * THICKNESS));
    fullscreen(); vel.swap();
    const velJump = (V.oy - V.oyPrev) / V.ly;
    V.oyPrev = V.oy;

    // 2. the cursor pushes
    if (strokes.length) {
      p = progs.push;
      gl.useProgram(p.p);
      gl.uniform2f(p.u.uSize, V.lx, V.ly);
      gl.uniform1f(p.u.uRadius, VEL_RADIUS);
      gl.uniform1f(p.u.uStrength, 1 - Math.exp(-dt * PULL));
      for (const [ax, ay, bx, by, vx, vy] of strokes) {
        const m = Math.hypot(vx, vy);
        if (m < 1) continue;
        use(p, vel.write);
        bind(p, 'uVel', 0, vel.read.tex);
        gl.uniform2f(p.u.uA, ax + velStep, ay - V.oy);
        gl.uniform2f(p.u.uB, bx + velStep, by - V.oy);
        gl.uniform2f(p.u.uDir, vx / m, vy / m);
        gl.uniform1f(p.u.uTarget, Math.min(m * DRAG, VEL_MAX));
        fullscreen(); vel.swap();
      }
    }

    // 3. swirls
    p = progs.rot; use(p, rot);
    bind(p, 'uVel', 0, vel.read.tex);
    gl.uniform2f(p.u.uPoint, pv[0], pv[1]);
    fullscreen();
    p = progs.vorticity; use(p, vel.write);
    bind(p, 'uVel', 0, vel.read.tex);
    bind(p, 'uRot', 1, rot.tex);
    gl.uniform2f(p.u.uPoint, pv[0], pv[1]);
    gl.uniform1f(p.u.uStrength, VORTICITY * dt);
    fullscreen(); vel.swap();

    // 4. pressure: the liquid does not compress
    p = progs.div; use(p, div);
    bind(p, 'uVel', 0, vel.read.tex);
    gl.uniform2f(p.u.uPoint, pv[0], pv[1]);
    fullscreen();
    p = progs.pres;
    gl.useProgram(p.p);
    gl.uniform2f(p.u.uPoint, pv[0], pv[1]);
    for (let i = 0; i < JACOBI; i++) {
      use(p, pres.write);
      bind(p, 'uPres', 0, pres.read.tex);
      bind(p, 'uDiv', 1, div.tex);
      // the previous frame's pressure serves as a guess (and follows the scroll on the first pass)
      gl.uniform1f(p.u.uDamp, i === 0 ? 0.96 : 1);
      gl.uniform2f(p.u.uJump, 0, i === 0 ? velJump : 0);
      fullscreen(); pres.swap();
    }
    p = progs.project; use(p, vel.write);
    bind(p, 'uVel', 0, vel.read.tex);
    bind(p, 'uPres', 1, pres.read.tex);
    gl.uniform2f(p.u.uPoint, pv[0], pv[1]);
    fullscreen(); vel.swap();

    // 5. the ink goes along and fades little by little
    p = progs.advectInk; use(p, ink.write);
    bind(p, 'uInk', 0, ink.read.tex);
    bind(p, 'uVel', 1, vel.read.tex);
    gl.uniform2f(p.u.uSize, T.lx, T.ly);
    gl.uniform2f(p.u.uJump, 0, (T.oy - T.oyPrev) / T.ly);
    gl.uniform4f(p.u.uToVel, T.lx / V.lx, T.ly / V.ly, (velStep - INK_STEP) / V.lx, (T.oy - V.oy) / V.ly);
    gl.uniform1f(p.u.uDt, dt);
    gl.uniform1f(p.u.uKeep, Math.exp(-dt / INK_LIFE));
    gl.uniform1f(p.u.uFade, 0.05 * dt);
    fullscreen(); ink.swap();
    T.oyPrev = T.oy;

    // 6. the cursor drips ink along the segment it traveled
    if (strokes.length) {
      p = progs.drip; use(p, ink.read);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.uniform2f(p.u.uSize, T.lx, T.ly);
      for (const [ax, ay, bx, by, vx, vy] of strokes) {
        const speed = Math.hypot(vx, vy);
        // the brush does not release ink evenly: the load wobbles from one segment to the next. On a slow stroke that averages
        // out; on a fast one, the thin trail breaks into drops as it dries.
        count++;
        const pulse = 1 + DROPLETS * Math.sin(count * 2.4 + 3 * Math.sin(count * 0.71));
        gl.uniform2f(p.u.uA, ax + INK_STEP, ay - T.oy);
        gl.uniform2f(p.u.uB, bx + INK_STEP, by - T.oy);
        gl.uniform1f(p.u.uAmount, RATE * dt * load(speed) * pulse);
        gl.uniform1f(p.u.uTail, tail(speed));
        gl.uniform1f(p.u.uSoft, SOFTNESS);
        fullscreen();
        // splashes: on a fast gesture, the brush releases small drops beside the trail, a little behind the tip
        const chance = Math.min(1, (speed - SPLASH_FROM) / 1300) * SPLASHES * dt;
        if (speed > SPLASH_FROM && Math.random() < chance) {
          const dx = vx / speed, dy = vy / speed;
          const side = (Math.random() < 0.5 ? -1 : 1) * (58 + Math.random() * 74), behind = 10 + Math.random() * 80;
          const gx = bx - dx * behind - dy * side, gy = by - dy * behind + dx * side;
          gl.uniform2f(p.u.uA, gx + INK_STEP, gy - T.oy);
          gl.uniform2f(p.u.uB, gx + INK_STEP + dx * 6, gy - T.oy + dy * 6);
          gl.uniform1f(p.u.uAmount, 5 + Math.random() * 6);
          gl.uniform1f(p.u.uTail, 6.5 + Math.random() * 5);
          gl.uniform1f(p.u.uSoft, 3);
          fullscreen();
        }
      }
      gl.disable(gl.BLEND);
    }
    strokes.length = 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    updateSample();
    return true;
  }

  return { measure, move, stroke, step, clear, sample, get live() { return dirty; } };
}
