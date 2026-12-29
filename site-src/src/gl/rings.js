// Sign up: chrome rings (the logo in 3D) floating around the man. The cursor pushes the rings, which spring
// back. With "Gravity" on, they fall, bounce on the footer and stay there until it's switched off; off, they rise back up.
// The group moves with the sign-up frame (it rises with it when the plans sheet leaves).
import * as THREE from 'three';

// [x, y, z, scale]: x as a fraction of the screen width (from the middle), y as a fraction of the man's gap (0 = right under
// the callout, 1 = on top of the footer or the contacts), z and scale in the world. The homes stay clear of the callout, the
// contacts and the footer on any screen (main.js measures the gap and calls measure()).
const HOMES = [
  [-0.36, 0.03, 0.3, 0.42],
  [0.369, 0.06, -0.35, 0.34],
  [-0.39, 0.756, -0.6, 0.32],
  [0.25, 0.726, 0.55, 0.44],
  [-0.235, -0.088, -0.9, 0.24],
  [-0.15, 0.824, 0.8, 0.28],
  [0.41, 0.824, -1.2, 0.34],
];
// portrait screen (phone, tablet): five smaller rings, on the man's sides (on the tablet, clear of the contacts' height)
const HOMES_PORTRAIT = [
  [-0.36, 0.24, 0.3, 0.2],
  [0.377, 0.62, -0.4, 0.18],
  [-0.33, 0.8, 0.5, 0.17],
  [0.35, 0.88, 0.2, 0.2],
  [0.356, 0.1, -0.6, 0.13],
];

export function createRings({ stage, mobile, reduced, footer, contacts }) {
  const group = new THREE.Group();
  stage.scene.add(group);

  const chrome = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 1,
    roughness: 0.12,
    envMapIntensity: 1.1,
    iridescence: 0.5,
    iridescenceIOR: 1.32,
  });
  chrome.iridescenceThicknessMinimum = 180;
  chrome.iridescenceThicknessMaximum = 520;
  // the logo ring: a torus with a thicker bottom (squashed like a ball that just bounced)
  const geo = new THREE.TorusGeometry(0.5, 0.13, 32, 120);
  {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      p.setY(i, y * 0.72 - 0.04 * Math.max(0, -y) * 2);
    }
    geo.computeVertexNormals();
  }

  const portrait = mobile || innerWidth < innerHeight;
  const rings = (portrait ? HOMES_PORTRAIT : HOMES).map(([fx, fv, z, s], i) => {
    const m = new THREE.Mesh(geo, chrome);
    m.scale.setScalar(s);
    m.rotation.set(0.9 + i * 0.7, i * 1.3, 0.4 * i);
    group.add(m);
    const rot = new THREE.Vector3((i % 2 ? 1 : -1) * (0.18 + 0.05 * i), 0.22 + 0.04 * i, i % 3 ? 0.1 : -0.14);
    return { m, s, scale: s, fx, fv, home: new THREE.Vector3(0, 0, z), p: null, v: new THREE.Vector3(), rot, rot0: rot.clone(), phase: i * 1.7 };
  });

  let gravity = false;
  let anchor = 0;
  const tmp = new THREE.Vector3();
  const tan = () => Math.tan(THREE.MathUtils.degToRad(stage.camera.fov / 2));

  // the floor: the top line of the footer; on a portrait screen, the contacts are stacked right above it, so the floor is the
  // top of the contacts (the rings stop under the man, without covering the email)
  const contactsPortrait = matchMedia('(max-width: 760px), (max-width: 1100px) and (orientation: portrait)');
  let portraitPx = innerHeight - 64;
  function measurePortrait() {
    const el = contactsPortrait.matches ? contacts : footer;
    const r = el.getBoundingClientRect();
    const q = el.closest('.frame').getBoundingClientRect();
    portraitPx = r.top - q.top;
  }
  // the floor in group coordinates: the footer line at the ring's depth, minus the height of the group with sign-up
  // pinned (the group and the footer move together); the ring touches with almost its whole radius, so it doesn't cover the footer text
  let pinnedAnchor = 0;
  function bounds(a) {
    const teacher = stage.world.distance - a.p.z;
    const halfHeight = teacher * tan();
    const halfWidth = halfHeight * stage.camera.aspect;
    const r = a.scale * 0.63;
    const frac = 1 - (2 * portraitPx) / stage.h;
    return { floor: halfHeight * frac - pinnedAnchor + r * 0.88, wall: halfWidth * 0.92 - r };
  }

  // each ring's home in the world (in group coordinates), for the pinned sign up: gap in px of the frame, anchor = the
  // group's height (the middle of the gap) in the world
  function measure(gap, anchor) {
    measurePortrait();
    pinnedAnchor = anchor;
    const { pxToWorld: pm, distance: d } = stage.world;
    const W = innerWidth, H = stage.h;
    // short phone (small gap): slightly smaller rings, to fit between the callout and the contacts
    const band = gap.lower - gap.upper;
    const factor = portrait ? Math.min(1, 0.55 + band / 560) : 1;
    for (const [i, a] of rings.entries()) {
      // on a short phone, the middle ring on the right goes (it doesn't fit with the bottom one)
      a.m.visible = !(portrait && i === 1 && band < 300);
      a.scale = a.s * factor;
      a.m.scale.setScalar(a.scale);
      const k = (pm * (d - a.home.z)) / d; // world per px at the ring's depth
      const py = gap.upper + a.fv * (gap.lower - gap.upper);
      a.home.set(a.fx * W * k, (H / 2 - py) * k - anchor, a.home.z);
      if (!a.p) a.p = a.home.clone();
    }
  }

  return {
    group,
    measure,
    gravity(on) {
      gravity = on;
      measurePortrait();
      // when switched on, a light push to the sides, so each one falls its own way
      if (on) for (const a of rings) a.v.x += (Math.random() - 0.5) * 0.8;
      else for (const a of rings) { a.rot.copy(a.rot0); a.v.y += 2.2; }
    },
    update(dt, t, { anchorY, show }) {
      group.visible = show;
      anchor = anchorY;
      group.position.y = anchor;
      if (!show) return;
      const p = stage.pointer;
      for (const a of rings) {
        if (!a.m.visible) continue;
        // the cursor near the ring on screen pushes it away
        if (p.inside && p.kind === 'mouse') {
          tmp.copy(a.p);
          tmp.y += anchor;
          const s = stage.onScreen(tmp);
          const dx = s.x - p.x, dy = s.y - p.y;
          const d = Math.hypot(dx, dy);
          const radius = 170;
          if (d < radius && d > 0.01) {
            const f = (1 - d / radius) * 16;
            a.v.x += (dx / d) * f * dt;
            a.v.y -= (dy / d) * f * dt;
          }
        }
        if (gravity) {
          a.v.y -= 9.5 * dt;
          a.v.multiplyScalar(Math.exp(-dt * 0.25));
          a.p.addScaledVector(a.v, dt);
          const L = bounds(a);
          if (a.p.y < L.floor) {
            a.p.y = L.floor;
            if (a.v.y < 0) a.v.y = -a.v.y * 0.62;
            if (Math.abs(a.v.y) < 0.25) a.v.y = 0;
            a.v.x *= 0.86;
            a.rot.multiplyScalar(0.8);
          }
          if (Math.abs(a.p.x) > L.wall) {
            a.p.x = Math.sign(a.p.x) * L.wall;
            a.v.x = -a.v.x * 0.6;
          }
        } else {
          // underdamped spring to the home, with a slow float on top (smaller on a portrait screen)
          const fl = reduced ? 0 : portrait ? 0.5 : 1;
          tmp.copy(a.home);
          tmp.x += Math.sin(t * 0.4 + a.phase) * 0.07 * fl;
          tmp.y += Math.sin(t * 0.55 + a.phase * 1.3) * 0.09 * fl;
          const k = 5.5, c = 2.3;
          a.v.x += (-(a.p.x - tmp.x) * k - a.v.x * c) * dt;
          a.v.y += (-(a.p.y - tmp.y) * k - a.v.y * c) * dt;
          a.v.z += (-(a.p.z - tmp.z) * k - a.v.z * c) * dt;
          a.p.addScaledVector(a.v, dt);
        }
        a.m.position.copy(a.p);
        const vel = reduced ? 0.25 : 1;
        a.m.rotation.x += (a.rot.x + a.v.y * 0.4) * dt * vel;
        a.m.rotation.y += (a.rot.y + a.v.x * 0.4) * dt * vel;
        a.m.rotation.z += a.rot.z * dt * vel;
      }
    },
  };
}
