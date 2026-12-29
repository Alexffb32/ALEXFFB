// The cursor trail on the man: wherever the mouse passes over him, the image turns into pixel blocks,
// pulled in the direction of the gesture, with a red glow that blows out to white at the core. In under a second the
// trail fades, from white to dark red, block by block. Only on the man: a card in front of him stays whole.
// On touch, only while the finger drags the man (in the hero).
//
// Three passes, only while there is a trail (with the cursor still, it costs nothing) and scissored to its area:
// 1. the trail field, at low resolution (two targets that take turns): every frame it fades a little and gets the
//    brushstroke of the stretch the cursor moved, with the direction of the gesture;
// 2. the visible man in a target of his own: him with his color; the cards and the rings only as a mask (whatever is in
//    front covers the man);
// 3. a full-screen rectangle on top of the stage, with the blocks where the field lights up and the man shows.
import * as THREE from 'three';

const SCREEN_VS = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// 1. the field: r = trail strength, gb = the gesture (screen px per 60 Hz frame, y down)
const FIELD_FS = /* glsl */ `
  uniform sampler2D uPrev;
  uniform vec2 uScreen;
  uniform vec2 uA;
  uniform vec2 uB;
  uniform vec2 uGesture;
  uniform float uRadius;
  uniform float uStrength;
  uniform float uFade;
  varying vec2 vUv;
  float toStroke(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0);
    return length(pa - ba * h);
  }
  void main() {
    vec4 c = texture2D(uPrev, vUv) * uFade;
    vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uScreen;
    // brush peaking in the middle (Gaussian), cut at the radius: the core of the stroke is the hottest
    float d = toStroke(p, uA, uB) / uRadius;
    float w = uStrength * exp(-d * d * 3.2) * (1.0 - smoothstep(0.8, 1.0, d));
    c.r += w * (1.0 - c.r);
    c.gb = mix(c.gb, uGesture, w);
    gl_FragColor = c;
  }
`;

// 3. the blocks: the man's image sampled at the middle of each block (mosaic), pulled by the gesture, some rows
// jumping sideways; on top, the logo red and the white core where the trail is strong
const SCREEN_FS = /* glsl */ `
  uniform sampler2D uField;
  uniform sampler2D uMan;
  uniform vec2 uScreen;
  uniform float uDpr;
  uniform float uBlock;
  uniform float uTime;
  uniform float uGlitch;
  varying vec2 vUv;
  float rand(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec2 px = gl_FragCoord.xy / uDpr;
    vec2 block = floor(px / uBlock);
    vec2 uvBlock = (block + 0.5) * uBlock / uScreen;
    vec4 field = texture2D(uField, uvBlock);
    float T = field.r;
    // each block fades at its own moment: the trail goes away in pixels
    float threshold = 0.07 + rand(block) * 0.22;
    if (T < threshold) discard;
    // a card (or ring) in front of the man covers the trail
    float here = texture2D(uMan, uvBlock).a;
    if (here > 0.25 && here < 0.75) discard;
    // glitch: some rows of blocks jump sideways (up to three blocks)
    float row = rand(vec2(block.y, floor(uTime * 14.0)));
    float jump = uGlitch * step(0.86, row) * (floor(rand(vec2(row, block.y)) * 7.0) - 3.0) * uBlock
      * smoothstep(0.25, 0.7, T);
    // the gesture pulls the image: the sample comes from behind the movement
    vec2 pull = vec2(-field.g, field.b) * min(T, 1.0) + vec2(jump, 0.0);
    vec4 h = texture2D(uMan, uvBlock + pull / uScreen);
    if (h.a < 0.75) discard;
    // the man's color as it comes out on screen (the target keeps the light without the screen tone mapping)
    gl_FragColor = vec4(h.rgb, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    vec3 col = gl_FragColor.rgb;
    float Tp = texture2D(uField, vUv).r;
    // 1. the image tinted red (the white of the tank top turns red; the dark leather, dark red): it's what
    //    stays when the trail fades, block by block
    col = mix(col, col * vec3(1.0, 0.18, 0.14) + vec3(0.08, 0.0, 0.0), smoothstep(threshold, threshold + 0.12, T));
    // 2. the glow, as light on top (the image shows underneath): the logo red, flat inside the blocks
    float glow = smoothstep(0.16, 0.8, max(T * 0.85, Tp));
    col = 1.0 - (1.0 - col) * (1.0 - vec3(0.941, 0.094, 0.063) * glow);
    // 3. the core of the recent stroke blows out to white
    col = mix(col, vec3(1.0, 0.96, 0.95), smoothstep(0.6, 0.95, Tp));
    gl_FragColor = vec4(col, 1.0);
  }
`;

// 2. the mask: cards and rings cover the man in the target, marked with alpha 0.5
const MASK_VS = /* glsl */ `
  void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const MASK_FS = /* glsl */ `
  void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 0.5); }
`;

const FADE = 0.45; // s: the glow lasts ~0.3 s and the last blocks go in ~1 s
const MARGIN = 110; // px around the stroke: the radius, the pull and the row jump

export function createTrail({ stage, man, mobile, reduced }) {
  const r = stage.renderer;
  // the field and the man's target are half float (the field fades slowly; at 8 bits it would get stuck on the last step)
  if (!r.extensions.has('EXT_color_buffer_float') && !r.extensions.has('EXT_color_buffer_half_float')) return null;

  const fieldOptions = {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
    generateMipmaps: false,
  };
  let fieldA = new THREE.WebGLRenderTarget(1, 1, fieldOptions);
  let fieldB = new THREE.WebGLRenderTarget(1, 1, fieldOptions);
  const manTarget = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    depthBuffer: true,
    generateMipmaps: false,
  });

  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const plan = new THREE.PlaneGeometry(2, 2);
  const frame = (material) => {
    const scene = new THREE.Scene();
    const m = new THREE.Mesh(plan, material);
    m.frustumCulled = false;
    scene.add(m);
    return scene;
  };

  const uField = {
    uPrev: { value: null },
    uScreen: { value: new THREE.Vector2() },
    uA: { value: new THREE.Vector2() },
    uB: { value: new THREE.Vector2() },
    uGesture: { value: new THREE.Vector2() },
    uRadius: { value: 30 },
    uStrength: { value: 0 },
    uFade: { value: 1 },
  };
  const fieldScene = frame(new THREE.ShaderMaterial({
    uniforms: uField,
    vertexShader: SCREEN_VS,
    fragmentShader: FIELD_FS,
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
    toneMapped: false,
  }));

  const uScreen = {
    uField: { value: null },
    uMan: { value: manTarget.texture },
    uScreen: { value: new THREE.Vector2() },
    uDpr: { value: 1 },
    uBlock: { value: mobile ? 6 : 8 },
    uTime: { value: 0 },
    uGlitch: { value: reduced ? 0 : 1 },
  };
  const screenScene = frame(new THREE.ShaderMaterial({
    uniforms: uScreen,
    vertexShader: SCREEN_VS,
    fragmentShader: SCREEN_FS,
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
  }));

  const mask = new THREE.ShaderMaterial({
    vertexShader: MASK_VS,
    fragmentShader: MASK_FS,
    side: THREE.DoubleSide,
    blending: THREE.NoBlending,
    toneMapped: false,
  });
  const ofMan = new Set(man.meshes);

  function sizeTo() {
    const w = stage.w, h = stage.h;
    fieldA.setSize(Math.ceil(w / 5), Math.ceil(h / 5));
    fieldB.setSize(Math.ceil(w / 5), Math.ceil(h / 5));
    manTarget.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    uField.uScreen.value.set(w, h);
    uScreen.uScreen.value.set(w, h);
    uScreen.uDpr.value = stage.dpr;
    energy = 0;
  }
  stage.onResize.push(sizeTo);

  // where the man is on screen (his projected box), so it only paints when the cursor passes near
  const box3 = new THREE.Box3();
  const corner = new THREE.Vector3();
  const screen = { x0: 0, y0: 0, x1: 0, y1: 0 };
  function manOnScreen() {
    box3.setFromObject(man.root);
    const { min, max } = box3;
    screen.x0 = screen.y0 = Infinity;
    screen.x1 = screen.y1 = -Infinity;
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).project(stage.camera);
      const x = (corner.x * 0.5 + 0.5) * stage.w, y = (0.5 - corner.y * 0.5) * stage.h;
      screen.x0 = Math.min(screen.x0, x); screen.x1 = Math.max(screen.x1, x);
      screen.y0 = Math.min(screen.y0, y); screen.y1 = Math.max(screen.y1, y);
    }
    return screen;
  }

  let energy = 0; // the field's highest possible value (fades along with it): below the lowest threshold, nothing shows
  let prev = null;
  const area = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const alive = () => energy > 0.06;

  function fieldPass() {
    uField.uPrev.value = fieldA.texture;
    r.setRenderTarget(fieldB);
    r.render(fieldScene, ortho);
    r.setRenderTarget(null);
    [fieldA, fieldB] = [fieldB, fieldA];
    uScreen.uField.value = fieldA.texture;
  }

  function update(dt, t, { can }) {
    uScreen.uTime.value = t;
    const p = stage.pointer;
    const valid = can && p.inside && (p.kind === 'mouse' || p.kind === 'pen' || man.dragging.active);
    let strength = 0;
    if (valid && prev) {
      // this frame's stroke, measured as if it were a 60 Hz frame (the trail is the same at 120 Hz)
      const k = 1 / 60 / Math.max(dt, 1 / 240);
      const dx = (p.x - prev.x) * k, dy = (p.y - prev.y) * k;
      const step = Math.hypot(dx, dy);
      const h = manOnScreen();
      const radius = Math.min(44, Math.max(mobile ? 26 : 22, (h.y1 - h.y0) * 0.05));
      const near = Math.max(p.x, prev.x) > h.x0 - radius && Math.min(p.x, prev.x) < h.x1 + radius
        && Math.max(p.y, prev.y) > h.y0 - radius && Math.min(p.y, prev.y) < h.y1 + radius;
      if (step > 0.5 && near) {
        strength = Math.min(1, 0.6 + step / 25);
        const cap = Math.min(1, 28 / step);
        uField.uA.value.set(prev.x, prev.y);
        uField.uB.value.set(p.x, p.y);
        uField.uGesture.value.set(dx * cap, dy * cap);
        uField.uRadius.value = radius;
        area.x0 = Math.min(area.x0, p.x - MARGIN, prev.x - MARGIN);
        area.x1 = Math.max(area.x1, p.x + MARGIN, prev.x + MARGIN);
        area.y0 = Math.min(area.y0, p.y - MARGIN, prev.y - MARGIN);
        area.y1 = Math.max(area.y1, p.y + MARGIN, prev.y + MARGIN);
      }
    }
    prev = valid ? { x: p.x, y: p.y } : null;
    if (!strength && !alive()) {
      energy = 0;
      area.x0 = area.y0 = Infinity;
      area.x1 = area.y1 = -Infinity;
      return;
    }
    const fade = Math.exp(-dt / FADE);
    energy = energy * fade + strength * (1 - energy * fade);
    uField.uStrength.value = strength;
    uField.uFade.value = fade;
    fieldPass();
  }

  // the trail area in target px (origin at the bottom), clipped to the screen
  function areaMask(scale, screenHeight) {
    const x0 = Math.max(0, Math.floor(area.x0 * scale));
    const x1 = Math.min(Math.ceil(stage.w * scale), Math.ceil(area.x1 * scale));
    const y0 = Math.max(0, Math.floor((stage.h - area.y1) * scale));
    const y1 = Math.min(Math.ceil(screenHeight * scale), Math.ceil((stage.h - area.y0) * scale));
    return [x0, y0, Math.max(0, x1 - x0), Math.max(0, y1 - y0)];
  }

  const swapped = [];
  function draw() {
    if (!alive()) return;
    // 2. the visible man, only in the trail area
    stage.scene.traverse((o) => {
      if (!o.isMesh || ofMan.has(o)) return;
      swapped.push(o, o.material, o.visible);
      // a card almost faded out (behind a hero text) covers nothing
      const op = o.material.uniforms?.uOpacity?.value;
      if (op !== undefined && op < 0.5) o.visible = false;
      o.material = mask;
    });
    const [ax, ay, aw, ah] = areaMask(manTarget.width / stage.w, stage.h);
    manTarget.scissor.set(ax, ay, aw, ah);
    manTarget.scissorTest = true;
    r.setRenderTarget(manTarget);
    r.render(stage.scene, stage.camera);
    r.setRenderTarget(null);
    for (let i = 0; i < swapped.length; i += 3) {
      swapped[i].material = swapped[i + 1];
      swapped[i].visible = swapped[i + 2];
    }
    swapped.length = 0;

    // 3. the blocks on top of the stage (the screen setScissor is in CSS px)
    const [sx, sy, sw, sh] = areaMask(1, stage.h);
    const autoClear = r.autoClear;
    r.autoClear = false;
    r.setScissor(sx, sy, sw, sh);
    r.setScissorTest(true);
    r.render(screenScene, ortho);
    r.setScissorTest(false);
    r.autoClear = autoClear;
  }

  // compiles everything before the intro (the man in the target is another program: without the screen tone mapping)
  async function prepare() {
    const wait = [];
    stage.scene.traverse((o) => {
      if (!o.isMesh || ofMan.has(o)) return;
      swapped.push(o, o.material, o.visible);
      o.material = mask;
    });
    r.setRenderTarget(manTarget);
    wait.push(r.compileAsync(stage.scene, stage.camera));
    for (let i = 0; i < swapped.length; i += 3) swapped[i].material = swapped[i + 1];
    swapped.length = 0;
    r.setRenderTarget(fieldA);
    wait.push(r.compileAsync(fieldScene, ortho));
    r.setRenderTarget(null);
    wait.push(r.compileAsync(screenScene, ortho));
    await Promise.all(wait);
  }

  sizeTo();
  uScreen.uField.value = fieldA.texture;
  return { update, draw, prepare, get alive() { return alive(); } };
}
