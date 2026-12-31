// The man: the 3D model (source/model.mjs) pinned to the middle of the screen for the whole page, falling backward,
// slowly. He sways on his own, follows the mouse with a spring (overshoots a little and comes back), lags when the page
// scrolls fast and turns to wherever each section asks (main.js). In the intro, he drops from above and bounces lightly. In the hero,
// dragging spins his body in any direction, like a ball in your hand (src/gl/orbit.js): the spin stays where the hand
// let go, with a short carry.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { MeshBVH, acceleratedRaycast } from 'three-mesh-bvh';
import { dressHair } from './hair.js';

// underdamped spring, with short steps (stable with a large dt)
class Spring {
  constructor(k, c, x = 0) { this.k = k; this.c = c; this.x = x; this.v = 0; }
  step(goal, dt) {
    const n = Math.max(1, Math.ceil(dt * 240));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      this.v += (-this.k * (this.x - goal) - this.c * this.v) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
}

const clampTo = (v, a) => Math.max(-a, Math.min(a, v));
const IDENTITY = new THREE.Quaternion();
const axis = new THREE.Vector3();
const dq = new THREE.Quaternion();
const inv = new THREE.Quaternion();
const vScreen = new THREE.Vector3();

// The lenses of the glasses are three layers of the same surface. No renderOrder here: three sorts them by distance along
// with the cards, so the cards behind him come first and the see-through cards that pass in front come after the lens (a
// lens drawn after those would fail the depth test and lose its colour). At the same distance the order is that of
// creation, which is why the last layer is a clone:
// 1. a colour filter (multiplies whatever is behind it, so the eyes stay sharp and dark behind the amber);
// 2. the amber itself where there is nothing of the canvas behind it (the page shows through, tinted);
// 3. the polished surface: a thin film with the bluish reflection and the light of the scene
function lensLayers(tint, lens) {
  const flat = { toneMapped: false, transparent: true, depthWrite: false, blending: THREE.CustomBlending };
  tint.material = new THREE.MeshBasicMaterial({
    ...flat, map: tint.material.map,
    blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
  const fill = tint.clone();
  fill.material = new THREE.MeshBasicMaterial({
    ...flat, color: 0xf0a030, opacity: 0.52, premultipliedAlpha: true,
    blendSrc: THREE.OneMinusDstAlphaFactor, blendDst: THREE.OneFactor,
  });
  lens.material.depthWrite = false;
  const film = lens.clone();
  film.raycast = lens.raycast;
  tint.parent.add(fill, film);
  lens.removeFromParent();
  return film;
}

export async function loadMan(buffer, renderer) {
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(buffer, '');
  const body = gltf.scene;
  const meshes = [];
  body.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    if (m.map) {
      m.map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      m.map.colorSpace = THREE.SRGBColorSpace;
    }
    m.envMapIntensity = 1;
    // the curls are out of the cursor test and of the silhouette: the scalp under them answers for both, at a tenth of the cost
    if (m.name === 'hair') {
      dressHair(o);
      o.raycast = () => {};
      return;
    }
    meshes.push(o);
    // the cursor tests the man every frame (a card behind him doesn't open): with the ray index, the test costs a
    // fraction of a millisecond instead of sweeping the 140k triangles
    o.geometry.boundsTree = new MeshBVH(o.geometry);
    o.raycast = acceleratedRaycast;
  });
  const named = (n) => meshes.find((o) => o.material.name === n);
  const lens = named('lens');
  if (named('tint') && lens) meshes[meshes.indexOf(lens)] = lensLayers(named('tint'), lens);
  return new Man(body, meshes);
}

export class Man {
  constructor(body, meshes) {
    this.body = body;
    this.meshes = meshes;
    this.rot = new THREE.Group();
    this.rot.rotation.order = 'YXZ';
    // the hand's spin lives inside the spring's spin: the sway and the gaze that follows the mouse stay on screen, whatever
    // position the hand left the body in
    this.hand = new THREE.Group();
    this.hand.add(body);
    this.rot.add(this.hand);
    this.root = new THREE.Group();
    this.root.add(this.rot);

    this.yaw = new Spring(40, 8);
    this.pitch = new Spring(40, 9);
    this.roll = new Spring(30, 8);
    this.lag = new Spring(30, 9);
    this.x = new Spring(26, 10.5);
    this.y = new Spring(26, 10.5);
    this.scale = new Spring(26, 10.5, 1);
    // intro drop: starts above the screen and falls with a loose spring (it bounces)
    this.drop = new Spring(46, 5.4, 0);
    this.goal = { yaw: 0, x: 0, y: 0, scale: 1 };
    // added after the spring: the pinned scene that leaves takes the man along, glued to the frame (main.js)
    this.offsetY = 0;
    // the hand's spin (dragging in the hero), on top of the spring: follows the finger with no lag. vel is the angular velocity in
    // rad/s, on the screen axes; back = returning to face front (outside the hero)
    this.dragging = { vel: new THREE.Vector3(), active: false, back: false };
    this.mxPinned = 0;
    this.myPinned = 0;
    this.started = false;
  }

  // the silhouette on screen: ~n vertices of the model, spread over all the meshes, projected to px on every call (the
  // About section pushes the letters away from them). Also returns the box and the body's axis on screen
  silhouette(n = 240) {
    if (!this._sample) {
      const total = this.meshes.reduce((t, m) => t + m.geometry.attributes.position.count, 0);
      this._sample = [];
      for (const m of this.meshes) {
        const pos = m.geometry.attributes.position;
        const howMany = Math.max(1, Math.round((n * pos.count) / total));
        const step = pos.count / howMany;
        for (let i = 0; i < howMany; i++) {
          const k = Math.floor(i * step + step * 0.5);
          this._sample.push({ meshData: m, v: new THREE.Vector3(pos.getX(k), pos.getY(k), pos.getZ(k)) });
        }
      }
      this._screen = this._sample.map(() => ({ x: 0, y: 0 }));
    }
    return this._screen;
  }
  projectSilhouette(stage) {
    const points = this.silhouette();
    this.root.updateMatrixWorld(true);
    const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, mid: 0 };
    this._sample.forEach((a, i) => {
      vScreen.copy(a.v).applyMatrix4(a.meshData.matrixWorld).project(stage.camera);
      const p = points[i];
      p.x = (vScreen.x * 0.5 + 0.5) * stage.w;
      p.y = (0.5 - vScreen.y * 0.5) * stage.h;
      if (p.x < box.x0) box.x0 = p.x;
      if (p.x > box.x1) box.x1 = p.x;
      if (p.y < box.y0) box.y0 = p.y;
      if (p.y > box.y1) box.y1 = p.y;
    });
    // the body's axis: the middle of the torso, not of the box (the open arms aren't symmetric)
    vScreen.set(0, 0, 0).applyMatrix4(this.body.matrixWorld).project(stage.camera);
    box.mid = (vScreen.x * 0.5 + 0.5) * stage.w;
    return { points, box };
  }

  // position and size without animating (before the intro and on resize)
  settle() {
    this.x.x = this.goal.x;
    this.y.x = this.goal.y;
    this.scale.x = this.goal.scale;
    this.x.v = this.y.v = this.scale.v = 0;
  }

  fall(height) {
    this.drop.x = height;
    this.drop.v = 0;
  }

  // dragging: the hand spins the body (rad) and leaves a carry, which dies out quickly after release
  grab() {
    const a = this.dragging;
    a.active = true;
    a.back = false;
    a.vel.set(0, 0, 0);
  }
  // dx, dy: how far the hand moved on screen, already in rad. To the right, spins around the vertical axis; down, around
  // the horizontal; diagonally, around the axis between the two (the camera looks straight at -z)
  drag(dx, dy, dt) {
    const a = this.dragging;
    this.spin(dy, dx);
    a.vel.lerp(axis.set(dy, dx, 0).divideScalar(Math.max(dt, 1 / 120)), 0.5);
  }
  release(still) {
    this.dragging.active = false;
    if (still) this.dragging.vel.set(0, 0, 0);
  }
  // adds to the hand's spin a rotation on the screen axes (rad). The hand's group is inside the spring's spin, so the
  // axis is moved into its frame first
  spin(ex, ey) {
    const ang = Math.hypot(ex, ey);
    if (ang < 1e-6) return;
    axis.set(ex / ang, ey / ang, 0).applyQuaternion(inv.copy(this.rot.quaternion).invert());
    this.hand.quaternion.premultiply(dq.setFromAxisAngle(axis, ang)).normalize();
  }
  // outside the hero, the hand's spin undoes itself: he turns back to face front by the shortest way
  returnSpin() {
    const a = this.dragging;
    if (a.active || a.back || this.hand.quaternion.equals(IDENTITY)) return;
    a.back = true;
    a.vel.set(0, 0, 0);
  }

  update(dt, t, { pointer, vel, reduced }) {
    const mouse = pointer.inside && pointer.kind === 'mouse';
    const dr = this.dragging;
    // while the hand spins the body, the gaze stops following the mouse (otherwise the cursor would spin him twice)
    if (!dr.active) {
      this.mxPinned = mouse ? (pointer.x / innerWidth - 0.5) * 2 : 0;
      this.myPinned = mouse ? (pointer.y / innerHeight - 0.5) * 2 : 0;
    }
    const mx = this.mxPinned;
    const my = this.myPinned;
    const alive = reduced ? 0 : 1;
    // fast scrolling pushes: tilts and lags a little (vel in px/s)
    const v = clampTo(vel / 2400, 1) * alive;
    if (!dr.active && dr.vel.lengthSq()) {
      this.spin(dr.vel.x * dt, dr.vel.y * dt);
      dr.vel.multiplyScalar(Math.exp(-dt * 3.4));
      if (dr.vel.length() < 0.02) dr.vel.set(0, 0, 0);
    }
    if (dr.back) {
      const q = this.hand.quaternion;
      q.slerp(IDENTITY, reduced ? 1 : 1 - Math.exp(-dt * 5));
      if (q.angleTo(IDENTITY) < 1e-3) {
        q.identity();
        dr.back = false;
      }
    }

    const idleYaw = (Math.sin(t * 0.29) * 0.1 + Math.sin(t * 0.71 + 1.3) * 0.03) * alive;
    const yaw = this.yaw.step(this.goal.yaw + idleYaw + mx * 0.34, dt);
    const pitch = this.pitch.step((Math.sin(t * 0.47) * 0.02) * alive + my * 0.07 - v * 0.1, dt);
    const roll = this.roll.step(Math.sin(t * 0.62) * 0.026 * alive - mx * 0.04, dt);
    const lag = this.lag.step(v * 0.1, dt);
    const x = this.x.step(this.goal.x, dt);
    const y = this.y.step(this.goal.y, dt);
    const s = this.scale.step(this.goal.scale, dt);
    const drop = reduced ? 0 : this.drop.step(0, dt);
    const bob = Math.sin(t * 1.05) * 0.024 * alive;

    this.rot.rotation.set(pitch, yaw, roll);
    this.root.position.set(x, y + this.offsetY + (drop + lag + bob) * s, 0);
    this.root.scale.setScalar(Math.max(s, 0.001));
  }
}
