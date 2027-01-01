// The script: scroll positions (in screens) where each scene settles, and the stage's continuous state at each point
// (window, camera, dispersal). The text is not here: it enters and leaves by milestone, in texts.js.
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// roll: camera tilt around the view axis (positive = camera tilts to the left)
const pose = (cam, target, shift, rot, fov = 30, roll = 0) => ({ cam, target, shift: new THREE.Vector2(...shift), rot, fov, roll });

// camera poses: desktop and mobile (on mobile the face moves up and the column sits below)
export const POSES = {
  desktop: {
    hero: pose(V(0, 0.6, 2.02), V(0, 0.5, 0.02), [0, 0], V(0, 0, 0)),
    // on the card the head moves down and back: the card title stays clear at the top
    card: pose(V(0, 0.7, 2.75), V(0, 0.66, 0.02), [0, 0], V(0, 0, 0)),
    // memory close-up: zoom on the eye, face on the left turned toward the text, camera tilted slightly to the left
    memory: pose(V(0.05, 0.6, 0.66), V(0.0, 0.59, 0.1), [0.5, -0.06], V(0.06, 0.62, 0.02), 32, 0.12),
    // ...and while the cards swap, the camera keeps getting closer
    memory2: pose(V(0.05, 0.61, 0.6), V(0.0, 0.595, 0.1), [0.5, -0.07], V(0.06, 0.66, 0.02), 32, 0.15),
    // agents close-up: face on the right, closer (the little squares grow)
    agents: pose(V(-0.02, 0.6, 0.62), V(0.0, 0.565, 0.1), [-0.5, -0.02], V(-0.08, -0.66, -0.03), 32),
    agents2: pose(V(-0.02, 0.6, 0.56), V(0.0, 0.57, 0.1), [-0.5, -0.03], V(-0.08, -0.7, -0.03), 32),
    end: pose(V(0, 0.62, 2.9), V(0, 0.52, 0.02), [0, -0.3], V(0, 0, 0)),
  },
  mobile: {
    hero: pose(V(0, 0.6, 2.9), V(0, 0.55, 0.02), [0, -0.2], V(0, 0, 0), 34),
    card: pose(V(0, 0.64, 3.0), V(0, 0.58, 0.02), [0, 0], V(0, 0, 0), 34),
    memory: pose(V(0.05, 0.6, 1.12), V(0.0, 0.585, 0.1), [0.08, -0.46], V(0.04, 0.5, 0.02), 34, 0.1),
    memory2: pose(V(0.05, 0.6, 1.02), V(0.0, 0.59, 0.1), [0.08, -0.47], V(0.04, 0.55, 0.02), 34, 0.12),
    agents: pose(V(-0.04, 0.6, 1.05), V(0.0, 0.58, 0.1), [-0.06, -0.46], V(-0.06, -0.5, -0.02), 34),
    agents2: pose(V(-0.04, 0.6, 0.96), V(0.0, 0.58, 0.1), [-0.06, -0.47], V(-0.06, -0.55, -0.02), 34),
    end: pose(V(0, 0.6, 3.9), V(0, 0.55, 0.02), [0, -0.2], V(0, 0, 0), 34),
  },
};

// track (screens): hero 0 → card 1 → memory 2 … (column) → agents … (column) → end
export function track({ colMemory, colAgents }) {
  const M0 = 2;
  const M1 = M0 + colMemory;
  const A0 = M1 + 1;
  const A1 = A0 + colAgents;
  const F = A1 + 1;
  return {
    hero: 0, card: 1, M0, M1, A0, A1, F,
    // guided transitions on the wheel (one gesture takes the whole trip)
    passages: [[0, 1], [1, M0], [M1, A0], [A1, F]],
    anchors: { home: 0, chat: 1, memory: M0, agents: A0, end: F },
  };
}

export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const range = (x, a, b) => clamp01((x - a) / (b - a));
export const easeSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
const lerp = (a, b, t) => a + (b - a) * t;

const tmpPose = pose(V(0, 0, 0), V(0, 0, 0), [0, 0], V(0, 0, 0));
function blend(a, b, t, out = tmpPose) {
  out.cam.lerpVectors(a.cam, b.cam, t);
  out.target.lerpVectors(a.target, b.target, t);
  out.shift.lerpVectors(a.shift, b.shift, t);
  out.rot.lerpVectors(a.rot, b.rot, t);
  out.fov = lerp(a.fov, b.fov, t);
  out.roll = lerp(a.roll, b.roll, t);
  return out;
}

// continuous state at f (screens)
export function state(f, T, P, mobile) {
  const cardScale = mobile ? 0.74 : 0.565;
  // window: shrinks on the way to the card, comes back at the start of the way to memory
  const there = easeSine(range(f, 0.05, 0.95));
  const back = easeSine(range(f, T.card + 0.02, T.card + 0.42));
  const k = Math.max(0, there - back);
  const pane = { scale: lerp(1, cardScale, k), k, paper: clamp01(k * 1.6) };

  // camera
  let p;
  let disperse = 0;
  if (f <= T.card) p = blend(P.hero, P.card, easeSine(range(f, 0.05, 0.95)));
  else if (f <= T.card + 0.3) p = P.card;
  else if (f <= T.M0) p = blend(P.card, P.memory, easeSine(range(f, T.card + 0.3, T.M0)));
  else if (f <= T.M1) p = blend(P.memory, P.memory2, range(f, T.M0, T.M1));
  else if (f <= T.A0) {
    const t = range(f, T.M1, T.A0);
    // disperses in the middle of the transition; the side switch happens with the dots loose
    disperse = Math.pow(Math.sin(Math.PI * t), 0.7);
    p = blend(P.memory2, P.agents, easeSine(range(t, 0.28, 0.72)));
  } else if (f <= T.A1) p = blend(P.agents, P.agents2, range(f, T.A0, T.A1));
  else p = blend(P.agents2, P.end, easeSine(range(f, T.A1, T.F)));

  // close-up: the head barely follows the cursor. Ramped together with the camera (entering and leaving the close-up): a step
  // here made the bust jump all at once when the cursor was parked off to the side
  const close = Math.min(easeSine(range(f, T.card + 0.3, T.M0)), 1 - easeSine(range(f, T.A1, T.F)));
  return { pane, pose: p, disperse, gaze: 1 - close * 0.75, close };
}
