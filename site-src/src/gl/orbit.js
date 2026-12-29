// Classes (the hero): the cards (photos and posters) spinning around the man, curved, at different heights and radii,
// always turned toward the camera by half the orbit angle (never their backs). The ring drifts on its own and scrolling,
// while the hero is pinned, adds momentum. Dragging in the hero spins the man, not the ring (src/gl/man.js). The cursor over
// a card shows the pill; a click (or a tap without dragging) opens the panel. The group moves with the hero frame:
// when the page lets go, the ring rises with it.
// A card passing behind a hero text (title, filters, festivals) fades almost completely and comes back later.
import * as THREE from 'three';

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
// front: the photo. Back: the same photo washed out, like paper against the light. Edge with 1 px of smoothing.
const fragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform float uOpacity;
  uniform float uHighlight;
  uniform vec2 uSize; // card width and height (world)
  uniform float uRadius; // corner radius (world); 0 = square corner
  varying vec2 vUv;
  void main() {
    vec3 col = texture2D(map, vUv).rgb;
    if (!gl_FrontFacing) {
      float g = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(g), vec3(0.94), 0.72);
    }
    col = mix(col, col * 1.05 + 0.012, uHighlight);
    // the edge: distance to a rounded rectangle, smoothed over one pixel
    vec2 q = abs((vUv - 0.5) * uSize) - (uSize * 0.5 - uRadius);
    float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
    float a = clamp(-dist / max(fwidth(dist), 1e-6) + 0.25, 0.0, 1.0) * uOpacity;
    if (a < 0.003) discard;
    gl_FragColor = linearToOutputTexel(vec4(col, 1.0));
    gl_FragColor = vec4(gl_FragColor.rgb * a, a);
  }
`;

// a curved rectangle, a slice of a cylinder of radius R (the middle of the card at z = 0, the sides fall back). UVs with the
// image unflipped (v = 0 at the top), as it comes out of the ImageBitmap
function curvedGeometry(width, height, R, segments = 20) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const a = (u - 0.5) * (width / R);
    const x = R * Math.sin(a), z = R * Math.cos(a) - R;
    pos.push(x, -height / 2, z, x, height / 2, z);
    uv.push(u, 1, u, 0);
  }
  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}

const rand = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const LABELS = { classes: 'View class', shows: 'View show', battles: 'View battle', events: 'View event', backstage: 'Go backstage' };

export function createOrbit({ stage, man, cards, frame, mobile, reduced, pill, onOpen }) {
  const group = new THREE.Group();
  stage.scene.add(group);
  const N = cards.length;
  const aniso = Math.min(8, stage.renderer.capabilities.getMaxAnisotropy());

  const list = cards.map((c, i) => {
    const texture = c.bitmap ? new THREE.Texture(c.bitmap) : new THREE.CanvasTexture(c.canvas);
    texture.flipY = false;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.anisotropy = aniso;
    texture.needsUpdate = true;
    const source = c.bitmap ?? c.canvas;
    const asp = source.width / source.height;
    // ring: angles spread evenly (with a little randomness), zigzag heights, alternating radii. On
    // phones the orbit is a deep ellipse: little width (the screen is narrow), lots of depth
    const sorted = (i * 0.61803398875) % 1;
    const theta = (i / N) * Math.PI * 2 + (rand(i) - 0.5) * 0.35;
    const R = mobile ? 1 + rand(i + 9) * 0.25 : 1.3 + (i % 2) * 0.34 + rand(i + 9) * 0.26;
    const Rx = mobile ? 0.5 + rand(i + 13) * 0.12 : R;
    const y = mobile ? (sorted * 2 - 1) * 1.12 : (sorted * 2 - 1) * 1.02;
    const area = (mobile ? 0.1 : 0.25) * (0.75 + rand(i + 3) * 0.45);
    const width = Math.sqrt(area * asp), height = Math.sqrt(area / asp);
    const material = new THREE.ShaderMaterial({
      uniforms: {
        map: { value: texture }, uOpacity: { value: 1 }, uHighlight: { value: 0 },
        uSize: { value: new THREE.Vector2(width, height) },
        uRadius: { value: Math.min(width, height) * 0.07 }, // rounded corners
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      premultipliedAlpha: true,
      side: THREE.DoubleSide,
      depthWrite: true,
    });
    const meshData = new THREE.Mesh(curvedGeometry(width, height, R), material);
    meshData.rotation.order = 'YXZ';
    meshData.userData.index = i;
    group.add(meshData);
    return {
      item: c.item, texture, meshData, material, theta, R, Rx, y,
      phase: rand(i + 5) * Math.PI * 2,
      tiltX: (rand(i + 7) - 0.5) * 0.3,
      tiltZ: (rand(i + 11) - 0.5) * 0.16,
      scale: 1, goal: 1, highlight: 0,
      halfL: width / 2, halfA: height / 2, veil: 1,
    };
  });

  // the spin: drift, scroll momentum and keyboard focus, which pulls a card to the front
  const rot = { phi: 0, vel: 0, drift: reduced ? 0 : 0.1, goal: null };
  const dragging = { active: false, x: 0, y: 0, lastX: 0, lastY: 0, lastT: 0, shifted: false, id: null };
  const radius = new THREE.Raycaster();
  radius.firstHitOnly = true; // the man (ray index) only returns the first hit
  let about = null;
  let focused = null;
  let visible = true;
  let pause = false;
  const targets = [...list.map((c) => c.meshData), ...man.meshes];

  function grab(ndc) {
    radius.setFromCamera(ndc, stage.camera);
    const hits = radius.intersectObjects(targets.filter((m) => m.visible), false);
    if (!hits.length) return null;
    const i = hits[0].object.userData.index;
    // faded behind a text doesn't count: the text wins there
    return i === undefined || list[i].veil < 0.5 ? null : list[i];
  }

  // how much of the card is behind a text (0 to 1): the four corners projected on screen against the rectangles
  const corner = new THREE.Vector3();
  function overText(c, zones) {
    if (!zones.length) return 0;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      c.meshData.localToWorld(corner.set(sx * c.halfL, sy * c.halfA, 0)).project(stage.camera);
      const px = (corner.x * 0.5 + 0.5) * stage.w, py = (0.5 - corner.y * 0.5) * stage.h;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
    }
    const area = Math.max(1, (x1 - x0) * (y1 - y0));
    let larger = 0;
    for (const z of zones) {
      const w = Math.min(x1, z.x1) - Math.max(x0, z.x0), h = Math.min(y1, z.y1) - Math.max(y0, z.y0);
      if (w > 0 && h > 0) larger = Math.max(larger, (w * h) / area);
    }
    return larger;
  }

  const interactive = (e) => e.target.closest('a, button, [role="button"], input, label');
  frame.addEventListener('pointerdown', (e) => {
    if (pause || interactive(e) || e.button > 0) return;
    dragging.active = true;
    dragging.id = e.pointerId;
    dragging.x = dragging.lastX = e.clientX;
    dragging.y = dragging.lastY = e.clientY;
    dragging.lastT = performance.now();
    dragging.shifted = false;
    man.grab();
  });
  addEventListener('pointermove', (e) => {
    if (!dragging.active || e.pointerId !== dragging.id) return;
    const dx = e.clientX - dragging.lastX;
    const dy = e.clientY - dragging.lastY;
    if (Math.hypot(e.clientX - dragging.x, e.clientY - dragging.y) > 6) dragging.shifted = true;
    const now = performance.now();
    const dtm = Math.max((now - dragging.lastT) / 1000, 1 / 120);
    // spins any way, in the direction the hand moves: half a turn every ~350 px on desktop, ~200 px on
    // phones. On touch, the frame leaves vertical scrolling to the page (touch-action: pan-y): a gesture that starts
    // sideways belongs to the man and, from then on, spins in any direction
    const k = mobile ? 0.016 : 0.009;
    man.drag(dx * k, dy * k, dtm);
    dragging.lastX = e.clientX;
    dragging.lastY = e.clientY;
    dragging.lastT = now;
  }, { passive: true });
  const release = (e) => {
    if (!dragging.active || e.pointerId !== dragging.id) return;
    dragging.active = false;
    // still before release (or with reduced motion): no carry
    man.release(reduced || performance.now() - dragging.lastT > 90);
    if (dragging.shifted || pause || !visible) return;
    // click or tap without dragging: the card that is there
    stage.moved(e);
    const c = grab(stage.pointer.ndc);
    if (c && c.goal > 0.5) onOpen(c.item, frame);
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', (e) => {
    if (e.pointerId !== dragging.id || !dragging.active) return;
    dragging.active = false;
    man.release(true);
  });

  return {
    group,
    list,
    // scrolling pushes the ring (dy in px, while the hero is on screen)
    push(dy) {
      if (reduced || !dy) return;
      rot.vel = THREE.MathUtils.clamp(rot.vel + dy * 0.004, -2.4, 2.4);
      rot.goal = null;
    },
    update(dt, t, { anchorY, show, zones = [] }) {
      visible = show;
      group.visible = show;
      group.position.y = anchorY;
      if (rot.goal !== null) {
        const diff = rot.goal - rot.phi;
        rot.phi += diff * (1 - Math.exp(-dt * 5));
        rot.vel = 0;
      } else {
        rot.phi += (rot.drift + rot.vel) * dt;
        rot.vel *= Math.exp(-dt * 2.2);
      }
      if (!show) {
        about = null;
        frame.style.cursor = '';
        return;
      }
      // cursor over a card (mouse only; on touch the card opens directly)
      const p = stage.pointer;
      const fresh = !pause && !dragging.active && p.inside && p.kind === 'mouse' ? grab(p.ndc) : null;
      about = fresh && fresh.goal > 0.5 ? fresh : null;
      frame.style.cursor = dragging.active && dragging.shifted ? 'grabbing' : about ? 'pointer' : 'grab';

      for (const c of list) {
        const ang = c.theta + rot.phi;
        const bob = reduced ? 0 : Math.sin(t * 0.8 + c.phase) * 0.04;
        c.meshData.position.set(Math.sin(ang) * c.Rx, c.y + bob, Math.cos(ang) * c.R);
        const a = Math.atan2(Math.sin(ang), Math.cos(ang));
        c.meshData.rotation.set(c.tiltX + (reduced ? 0 : Math.sin(t * 0.5 + c.phase) * 0.04), a * 0.5, c.tiltZ);
        const enabled = c === about || c === focused ? 1 : 0;
        c.highlight += (enabled - c.highlight) * (1 - Math.exp(-dt * 10));
        c.scale += (c.goal - c.scale) * (1 - Math.exp(-dt * 7));
        c.meshData.scale.setScalar(Math.max(c.scale * (1 + c.highlight * 0.07), 0.0001));
        c.meshData.visible = c.scale > 0.01;
        c.meshData.updateMatrixWorld();
        const f = overText(c, zones);
        const veil = 1 - 0.92 * Math.min(1, Math.max(0, (f - 0.04) / 0.14));
        c.veil += (veil - c.veil) * (1 - Math.exp(-dt * 9));
        c.material.uniforms.uHighlight.value = c.highlight;
        c.material.uniforms.uOpacity.value = Math.min(1, c.scale * 1.4) * c.veil;
      }

      if (pause) return;
      if (about) pill.show(LABELS[about.item.category] ?? 'View', p.x, p.y);
      else if (focused) {
        const s = stage.onScreen(focused.meshData.getWorldPosition(new THREE.Vector3()));
        pill.show(LABELS[focused.item.category] ?? 'View', s.x, s.y);
      } else pill.hide();
    },
    pause(on) { pause = on; if (on) pill.hide(); },
    filter(category) {
      for (const c of list) c.goal = category === 'all' || c.item.category === category ? 1 : 0;
      if (focused && focused.goal < 0.5) focused = null;
    },
    // keyboard focus: the ring spins until the card faces front
    focusOn(i) {
      focused = i === null ? null : list[i];
      if (!focused) { rot.goal = null; pill.hide(); return; }
      const goal = -focused.theta;
      const back = Math.PI * 2;
      rot.goal = goal + Math.round((rot.phi - goal) / back) * back;
    },
    get about() { return about; },
  };
}
