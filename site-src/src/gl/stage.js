// The stage: a transparent WebGL canvas pinned to the screen, between the backdrop (src/backdrop.js) and the section text. A single scene,
// with the man in the middle, the hero cards and the sign-up rings. The camera stays still; what moves with scrolling are
// the groups of each section (pinned to its frame). Light: a studio environment (RoomEnvironment) and a rim
// light from the top left. The man has one more, orange, only his (src/gl/ember.js).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// the man is 2 tall; at scale 1 he takes up this fraction of the screen height
export const FRACTION = 0.74;

export class Stage {
  constructor(canvas, { mobile = false } = {}) {
    this.canvas = canvas;
    this.mobile = mobile;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      premultipliedAlpha: true,
      stencil: false,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(this.renderer);
    this.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    this.scene.environment = this.environment;
    this.scene.environmentIntensity = 0.82;
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(-2.6, 3.4, 4.2);
    const mask = new THREE.DirectionalLight(0xfff4ee, 0.9);
    mask.position.set(3.2, 1.6, -3.4);
    this.scene.add(key, mask);

    this.camera = new THREE.PerspectiveCamera(22, 1, 0.1, 60);
    this.pointer = { x: -1, y: -1, inside: false, kind: 'mouse', ndc: new THREE.Vector2(-9, -9) };
    this.world = { height: 1, width: 1, pxToWorld: 1, distance: 8 };

    this.resize();
    const touch = matchMedia('(hover: none)').matches;
    addEventListener('resize', () => {
      // on touch, the browser bar that hides and comes back doesn't rebuild the stage
      if (touch && innerWidth === this.w && Math.abs(innerHeight - this.h) < 120) return;
      this.resize();
    });
    addEventListener('pointermove', (e) => this.moved(e), { passive: true });
    addEventListener('pointerdown', (e) => this.moved(e), { passive: true });
    document.documentElement.addEventListener('pointerleave', () => {
      this.pointer.inside = false;
      this.pointer.ndc.set(-9, -9);
    });
    this.onResize = [];
  }

  moved(e) {
    const p = this.pointer;
    p.x = e.clientX;
    p.y = e.clientY;
    p.kind = e.pointerType;
    p.inside = true;
    p.ndc.set((e.clientX / this.w) * 2 - 1, 1 - (e.clientY / this.h) * 2);
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    this.w = w;
    this.h = h;
    // phones: 1.5 is enough and the phone's GPU is grateful
    this.dpr = Math.min(devicePixelRatio || 1, this.mobile ? 1.5 : 2);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    const cam = this.camera;
    cam.aspect = w / h;
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const height = 2 / FRACTION;
    const dist = height / (2 * tan);
    cam.position.set(0, 0, dist);
    cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix();
    this.world = { height, width: height * cam.aspect, pxToWorld: height / h, distance: dist };
    for (const fn of this.onResize ?? []) fn(this);
  }

  // screen y (px) to world y on the z = 0 plane
  worldY(px) { return (this.h / 2 - px) * this.world.pxToWorld; }

  // from a world point to screen px
  onScreen(v3) {
    const p = v3.clone().project(this.camera);
    return { x: (p.x * 0.5 + 0.5) * this.w, y: (0.5 - p.y * 0.5) * this.h, z: p.z };
  }

  draw() {
    this.renderer.render(this.scene, this.camera);
  }

  clean() {
    this.renderer.setRenderTarget(null);
    this.renderer.clear(true, true, false);
  }
}
