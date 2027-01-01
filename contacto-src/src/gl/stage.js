// The stage: transparent renderer (the title and the glow sit behind, in the DOM), camera with lens shift
// (frames the face on the left or the right without changing the perspective), the window rectangle (the card) as the viewport
// and the cursor that feeds the comb physics and the head spring.
import * as THREE from 'three';
import { readBust, createBust } from './bust.js';
import { Physics } from './physics.js';

export class Stage {
  constructor(canvas, { mobile }) {
    this.canvas = canvas;
    this.mobile = mobile;
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.autoClear = false;
    this.vp = { x: 0, y: 0, w: innerWidth, h: innerHeight };
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.02, 20);
    // tilt: the whole bust tips and turns toward the cursor, resting on the base of the chest
    this.tilt = new THREE.Group();
    this.tilt.position.set(0, 0.04, 0);
    this.head = new THREE.Group(); // turns the bust around the neck (scene pose + gaze)
    this.head.position.set(0, 0.32, 0.0);
    this.body = new THREE.Group();
    this.body.position.set(0, -0.36, 0);
    this.head.add(this.body);
    this.tilt.add(this.head);
    this.scene.add(this.tilt);
    // cursor in CSS px (client) and the previous one; inside = there is a pointer on the page
    this.mouse = { cx: -1, cy: -1, px: -1, py: -1, inside: false, touch: false, dragging: false };
    this.mv = new THREE.Vector2();
    // the head follows the cursor on a spring (with momentum)
    this.gaze = { x: 0, y: 0, vx: 0, vy: 0 };
    this.tmp = new THREE.Vector3();

    addEventListener('pointermove', e => this.onPointer(e), { passive: true });
    addEventListener('pointerdown', e => { this.onPointer(e); this.mouse.dragging = true; this.mouse.px = e.clientX; this.mouse.py = e.clientY; }, { passive: true });
    addEventListener('pointerup', () => { this.mouse.dragging = false; }, { passive: true });
    addEventListener('pointercancel', () => { this.mouse.dragging = false; }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { this.mouse.inside = false; });
  }

  async load(url) {
    const data = await readBust(url);
    this.physics = new Physics(this.renderer, { ...data, mobile: this.mobile });
    const b = createBust(data, this.physics.refs(data.n));
    this.bust = b;
    this.body.add(b.mesh);
    this.resize();
  }

  // rectangle where the bust is drawn (the shrunken window becomes the card): x, y of the top, in CSS px
  viewport(x, y, w, h) {
    this.vp.x = x; this.vp.y = y; this.vp.w = w; this.vp.h = h;
    if (this.bust) this.bust.mat.uniforms.uResY.value = h * this.renderer.getPixelRatio();
  }

  onPointer(e) {
    const m = this.mouse;
    if (!m.inside || m.cx < 0) { m.px = e.clientX; m.py = e.clientY; }
    m.cx = e.clientX;
    m.cy = e.clientY;
    m.inside = true;
    m.touch = e.pointerType !== 'mouse';
  }

  resize() {
    const dpr = Math.min(devicePixelRatio, this.mobile ? 1.75 : 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(innerWidth, innerHeight, false);
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
    if (!this.bust) return;
    const u = this.bust.mat.uniforms;
    u.uAspect.value = this.camera.aspect;
    u.uResY.value = this.vp.h * dpr;
    this.physics.u.uAspect.value = this.camera.aspect;
  }

  // pose: { cam, target, shift, rot (rotation, rad), fov }
  applyPose(pose, extra) {
    const c = this.camera;
    if (Math.abs(c.fov - pose.fov) > 1e-4) c.fov = pose.fov;
    c.position.copy(pose.cam);
    c.lookAt(pose.target);
    if (pose.roll) c.rotateZ(pose.roll);
    const k = extra.gaze;
    const o = this.gaze;
    // body: tips toward the cursor and turns a little; head: turns and lifts/lowers toward it
    this.tilt.rotation.set(o.y * 0.05 * k, o.x * 0.22 * k, -o.x * 0.17 * k);
    this.head.rotation.set(pose.rot.x + o.y * 0.2 * k, pose.rot.y + o.x * 0.3 * k, pose.rot.z - o.x * 0.05 * k);
    c.updateProjectionMatrix();
    // lens shift: moves the frame without changing the perspective
    c.projectionMatrix.elements[8] = pose.shift.x;
    c.projectionMatrix.elements[9] = pose.shift.y;
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    const u = this.bust.mat.uniforms;
    u.uPx.value = u.uResY.value / (2 * Math.tan(THREE.MathUtils.degToRad(c.fov) / 2));
    u.uDisperse.value = extra.disperse;
    u.uAssemble.value = extra.assemble;
    this.physics.u.uTan.value = Math.tan(THREE.MathUtils.degToRad(c.fov) / 2);
  }

  // where the head lands in the frame (so the DOM glow can follow)
  projectHead() {
    this.tmp.set(0, 0.58, 0.02);
    this.body.localToWorld(this.tmp);
    const dist = this.tmp.distanceTo(this.camera.position);
    this.tmp.project(this.camera);
    return { x: (this.tmp.x * 0.5 + 0.5) * 100, y: (-this.tmp.y * 0.5 + 0.5) * 100, dist };
  }

  frame(t, dt, { comb }) {
    if (!this.bust) return;
    const m = this.mouse;
    const v = this.vp;

    // head spring: follows the cursor with momentum (overshoots a little and comes back)
    const ox = m.inside && !m.touch ? m.cx / innerWidth - 0.5 : 0;
    const oy = m.inside && !m.touch ? m.cy / innerHeight - 0.5 : 0;
    const o = this.gaze;
    o.vx += ((ox - o.x) * 34 - o.vx * 7.5) * dt;
    o.vy += ((oy - o.y) * 34 - o.vy * 7.5) * dt;
    o.x += o.vx * dt;
    o.y += o.vy * dt;

    // cursor in the bust frame (NDC) and its velocity, from hand movement only (camera movement does not count)
    const ndc = (x, y) => [((x - v.x) / v.w) * 2 - 1, -(((y - v.y) / v.h) * 2 - 1)];
    const active = m.inside && (!m.touch || m.dragging) && comb > 0;
    const [x1, y1] = ndc(m.cx, m.cy);
    const [x0, y0] = ndc(m.px, m.py);
    const ix = dt > 0 ? (x1 - x0) / dt : 0;
    const iy = dt > 0 ? (y1 - y0) / dt : 0;
    // a little smoothing removes the mouse jitter without removing the force of the gesture
    this.mv.x += (ix - this.mv.x) * 0.6;
    this.mv.y += (iy - this.mv.y) * 0.6;
    const vel = this.mv.length();
    if (vel > 9) this.mv.multiplyScalar(9 / vel);
    m.px = m.cx;
    m.py = m.cy;

    // physics
    this.scene.updateMatrixWorld();
    this.camera.updateMatrixWorld();
    const f = this.physics.u;
    f.uModel.value.copy(this.bust.points.matrixWorld);
    f.uViewProj.value.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
    f.uRight.value.setFromMatrixColumn(this.camera.matrixWorld, 0);
    f.uUp.value.setFromMatrixColumn(this.camera.matrixWorld, 1);
    f.uM0.value.set(x0, y0);
    f.uM1.value.set(x1, y1);
    f.uMV.value.copy(this.mv);
    f.uForce.value = active ? comb : 0;
    f.uRadius.value = this.mobile ? 0.16 : 0.12;
    f.uTime.value = t;
    const gl = this.renderer;
    gl.setScissorTest(false);
    this.physics.step(Math.min(dt, 1 / 30));
    const u = this.bust.mat.uniforms;
    u.uTime.value = t;
    u.tOff.value = this.physics.off;
    u.tVel.value = this.physics.vel;

    gl.setRenderTarget(null);
    gl.clear();
    const yGl = innerHeight - v.y - v.h;
    gl.setViewport(v.x, yGl, v.w, v.h);
    gl.setScissor(v.x, yGl, v.w, v.h);
    gl.setScissorTest(true);
    gl.render(this.scene, this.camera);
  }
}
