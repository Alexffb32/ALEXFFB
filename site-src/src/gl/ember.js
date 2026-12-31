// The orange light on the man: a warm lamp behind him, off to one side, that draws the outline of whatever pose he is in.
// 1. it is a real light, not a tint: it goes through each material (the weave of the wool, the leather, the steel) and his
//    own body casts its shadow, taken from the lamp every frame, so an arm, the coat or a turn of the head change it;
// 2. on top, the nap: dark wool and skin catch a thin line of light on the edge, which the black dye would swallow;
// 3. it moves: it drifts slowly behind him from one side to the other, follows the side of the mouse, and flares when he
//    turns, falls or is pulled along by the scroll. A dimmer echo holds the opposite edge.
// Only the man is lit: the cards and the rings keep the light of the stage. With reduced motion, the lamp stays still.
import * as THREE from 'three';

// more yellow than the orange it should read as: on black wool only the red would survive
const LAMP = new THREE.Color(0xff8c2b);
const ECHO = new THREE.Color(0xff7a20);
const POWER = 4.4;
const SHADOWLESS = new Set(['lens', 'tint', 'lash', 'hair', 'whisker']);
const UNLIT = new Set(['lens', 'tint', 'lash', 'eye']);
const LAYER = 1; // what casts a shadow; the stage camera draws layer 0

const PARS = (taps) => /* glsl */ `
  uniform vec3 uLampDir;
  uniform vec3 uLamp;
  uniform vec3 uEchoDir;
  uniform vec3 uEcho;
  uniform mat4 uLampMatrix;
  uniform vec3 uLampTexel; // in the map, in the world, depth bias
  uniform highp sampler2DShadow uLampShadow;
  // how much of the lamp reaches this point: samples in a spiral, turned at random per pixel, so the shadow ends softly
  float lampReach(vec3 p, vec3 n) {
    float lean = 1.0 - saturate(dot(n, uLampDir));
    vec3 s = (uLampMatrix * vec4(p + n * uLampTexel.y * (1.0 + 2.5 * lean), 1.0)).xyz;
    float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
    float sum = 0.0;
    for (int i = 0; i < ${taps}; i++) {
      float a = float(i) * 2.3999632 + turn;
      vec2 at = vec2(cos(a), sin(a)) * sqrt((float(i) + 0.5) / ${taps}.0) * uLampTexel.x;
      sum += texture(uLampShadow, vec3(s.xy + at, s.z - uLampTexel.z));
    }
    return sum / ${taps}.0;
  }
`;
// SHADE: how deep the point sits (the hair has it baked in the vertex colour)
const LIGHT = (shade) => /* glsl */ `
  #include <lights_fragment_begin>
  {
    // the outline comes from the shape, not from the weave: otherwise every rib of the collar would light up
    float edge = 1.0 - saturate(dot(nonPerturbedNormal, geometryViewDir));
    edge *= edge;
    float line = edge * edge * edge;
    // a hem that turns within a single pixel (the front edge of the coat) would come out as a dotted line: it stays calm
    vec3 bend = fwidth(nonPerturbedNormal);
    float calm = 1.0 - 0.9 * smoothstep(0.3, 1.0, bend.x + bend.y + bend.z);
    float reach = lampReach(geometryPosition, nonPerturbedNormal) * calm * ${shade};
    IncidentLight lamp;
    lamp.direction = uLampDir;
    lamp.color = uLamp * reach;
    lamp.visible = true;
    RE_Direct(lamp, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
    float facing = saturate(dot(geometryNormal, uLampDir) * 0.75 + 0.25);
    float echo = saturate(dot(nonPerturbedNormal, uEchoDir)) * (edge * 0.5 + line) * calm * ${shade};
    reflectedLight.directDiffuse += uLamp * (reach * facing * (edge * 0.05 + line * 0.3)) + uEcho * echo;
  }
`;

const smooth = (k, dt) => 1 - Math.exp(-dt * k);
const qNow = new THREE.Quaternion();
const center = new THREE.Vector3();
const dir = new THREE.Vector3();
const bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

export function createEmber({ stage, man, mobile, reduced }) {
  const r = stage.renderer;
  const size = mobile ? 512 : 1024;
  const depth = new THREE.DepthTexture(size, size, THREE.UnsignedIntType);
  depth.compareFunction = THREE.LessEqualCompare;
  depth.minFilter = depth.magFilter = THREE.LinearFilter;
  const target = new THREE.WebGLRenderTarget(size, size, { depthTexture: depth, generateMipmaps: false });
  const caster = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });

  const u = {
    uLampDir: { value: new THREE.Vector3(1, 0, 0) },
    uLamp: { value: new THREE.Color(0) },
    uEchoDir: { value: new THREE.Vector3(-1, 0, 0) },
    uEcho: { value: new THREE.Color(0) },
    uLampMatrix: { value: new THREE.Matrix4() },
    uLampTexel: { value: new THREE.Vector3() },
    uLampShadow: { value: depth },
  };

  // the man as it leaves the file: the size of the ball that holds him, whatever way he turns
  const ball = new THREE.Sphere();
  man.root.updateMatrixWorld(true);
  new THREE.Box3().setFromObject(man.body).getBoundingSphere(ball);
  man.body.worldToLocal(ball.center);
  ball.radius /= man.root.scale.x;

  man.body.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    if (!SHADOWLESS.has(m.name)) o.layers.enable(LAYER);
    if (!m.isMeshStandardMaterial || UNLIT.has(m.name)) return;
    const own = m.onBeforeCompile, hair = m.name === 'hair';
    m.onBeforeCompile = (shader, renderer) => {
      own.call(m, shader, renderer);
      Object.assign(shader.uniforms, u);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${PARS(mobile ? 5 : 9)}`)
        .replace('#include <lights_fragment_begin>', LIGHT(hair ? 'strand.g' : '1.0'));
    };
    m.customProgramCacheKey = () => (hair ? 'ember-hair' : 'ember');
    m.needsUpdate = true;
  });

  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  cam.layers.set(LAYER);
  const state = { side: 1, flare: 0, last: new THREE.Quaternion(), y: 0, started: false, pinned: null };

  function shadow() {
    const { scene } = stage;
    const old = scene.overrideMaterial;
    scene.overrideMaterial = caster;
    r.setRenderTarget(target);
    r.render(scene, cam);
    r.setRenderTarget(null);
    scene.overrideMaterial = old;
  }

  function update(dt, t, { pointer }) {
    const { body, root } = man;
    body.updateWorldMatrix(true, false);
    body.getWorldQuaternion(qNow);
    // how fast he is moving: turning (rad/s) and going up or down (his own heights per second)
    if (state.started && dt > 0) {
      const spin = qNow.angleTo(state.last) / dt, fall = Math.abs(root.position.y - state.y) / dt;
      const push = reduced ? 0 : Math.min(1, spin * 0.32 + fall * 0.22);
      state.flare += (push - state.flare) * smooth(push > state.flare ? 9 : 1.6, dt);
    }
    state.last.copy(qNow);
    state.y = root.position.y;
    state.started = true;

    // -1 = his right edge, 1 = his left one, on screen; in between, the lamp goes behind him
    const mouse = pointer.inside && pointer.kind === 'mouse';
    const drift = reduced ? 1 : Math.sin(t * 0.24 + 1.2);
    const goal = mouse && !reduced ? Math.max(-1, Math.min(1, (pointer.x / innerWidth - 0.5) * 3)) : Math.max(-1, Math.min(1, drift * 1.6));
    state.side += (goal - state.side) * smooth(1.7, dt);
    const side = state.pinned ?? state.side;
    const az = side * 1.22, el = 0.3 + (reduced ? 0 : Math.sin(t * 0.37) * 0.12);
    dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));

    const breath = reduced ? 1 : 1 + Math.sin(t * 0.9) * 0.06;
    // right behind him only a sliver of him is lit: it burns brighter there
    const power = POWER * breath * (1 + state.flare * 0.9) * (1 + 0.8 * (1 - side * side));
    u.uLamp.value.copy(LAMP).multiplyScalar(power);
    u.uEcho.value.copy(ECHO).multiplyScalar(0.15 * power * (0.5 + 0.5 * Math.abs(side)));

    // the lamp's camera, wrapped tight around him
    const s = root.scale.x, R = Math.max(ball.radius * s, 1e-3);
    center.copy(ball.center);
    body.localToWorld(center);
    cam.left = cam.bottom = -R;
    cam.right = cam.top = R;
    cam.near = 0.01;
    cam.far = R * 2 + 0.02;
    cam.position.copy(center).addScaledVector(dir, R + 0.01);
    cam.lookAt(center);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);
    const view = stage.camera;
    view.updateMatrixWorld();
    u.uLampMatrix.value.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(view.matrixWorld);
    u.uLampTexel.value.set(0.0075, 0.0048 * R, 0.0016);
    u.uLampDir.value.copy(dir).transformDirection(view.matrixWorldInverse);
    u.uEchoDir.value.set(-Math.sign(side || 1) * 0.86, -0.18, -0.48).normalize().transformDirection(view.matrixWorldInverse);
    shadow();
  }

  return { update, state, u };
}
