// The dot bust: each dot of bust.bin becomes a little square facing the camera (instances of a quad).
// In the shader: color by height (ice on the head, ember on the chest) with light attached to the camera, the displacement from
// the comb physics (physics.js; the dot stretches in the direction it is moving) and the dispersal (they come loose and fall like rain).
// A second pass draws each dot larger and black, a touch behind: it plugs the gaps, and the title does not leak through.
import * as THREE from 'three';

const vert = /* glsl */ `
  uniform float uScale;
  uniform vec3 uCenter;
  uniform float uTime;
  uniform float uDisperse;
  uniform float uAssemble;      // 0 = dots scattered (opening), 1 = bust assembled
  uniform float uPx;         // frame height in physical px / (2·tan(fov/2))
  uniform float uSize;        // side of the little square in world units
  uniform float uAspect;
  uniform float uResY;       // frame height in physical px
  uniform vec3 uLight;         // light direction (camera space)
  uniform sampler2D tOff;    // displacement from the physics (world)
  uniform sampler2D tVel;    // velocity from the physics (world per second)

  attribute vec2 aCorner;
  attribute vec3 aPos;
  attribute vec3 aNor;
  attribute vec2 aRef;
  attribute float aTone;      // light/dark of the skin, hair and eyes (model texture)

  varying vec3 vColor;
  varying float vA;

  float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }

  void main() {
    vec3 p = aPos * uScale + uCenter;
    vec3 n = normalize(aNor);
    float r = hash(aPos);
    float r2 = hash(aPos.zxy + 3.1);
    float r3 = hash(aPos.yzx - 1.7);

    // fine breathing: each dot oscillates slightly along the normal
    p += n * sin(uTime * 1.4 + r * 6.283) * 0.0005;

    // dispersal: each dot comes loose at its own time, opens outward and falls like rain
    vec3 dir = normalize(vec3(r - 0.5, (r2 - 0.5) * 0.6, r3 - 0.5) + n * 0.6);
    float loose = smoothstep(r * 0.45, r * 0.45 + 0.55, uDisperse);
    float fall = loose * loose;
    p += dir * loose * (0.08 + r2 * 0.22) + vec3(0.0, -fall * (0.18 + r3 * 0.5), 0.0);
    p.x += sin(uTime * 0.8 + r * 20.0) * 0.03 * loose;

    // opening: the dots arrive from a wide cloud to their place
    float m = smoothstep(r2 * 0.5, r2 * 0.5 + 0.5, uAssemble);
    vec3 far = p + dir * (0.6 + r * 0.9) + vec3(0.0, 0.25 + r3 * 0.6, 0.0);
    p = mix(far, p, m);

    // comb physics (in the world)
    vec3 off = texture2D(tOff, aRef).xyz * m;
    vec3 vel = texture2D(tVel, aRef).xyz * m;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    wp.xyz += off;
    vec4 mv = viewMatrix * wp;
  #ifdef OCCLUDER
    // steps back behind the dot; more where the skin is grazed (under the nose, chin): there the neighbor below sits
    // deeper and the black square, set back only a little, covered it (rows of black streaks)
    vec3 nvO = normalize(mat3(viewMatrix) * mat3(modelMatrix) * n);
    float cosO = abs(dot(nvO, normalize(mv.xyz)));
    float graze = min(sqrt(1.0 - cosO * cosO) / max(cosO, 0.2), 4.0);
    mv.xyz += normalize(mv.xyz) * (0.008 + 0.006 * graze);
  #endif
    vec4 clip = projectionMatrix * mv;

    // little square in physical px, stretched in the direction the dot is moving (strand)
    float depth = -mv.z;
    float side = max(uSize * uPx / depth, 1.15) * (0.82 + r3 * 0.36) * (1.0 + loose * 0.6);
    vec2 vScreen = (viewMatrix * vec4(vel, 0.0)).xy * uPx / depth; // px per second
    float speed = length(vScreen);
    float stretch = min(speed * 0.028, 34.0);
    vec2 e = speed > 1.0 ? vScreen / speed : vec2(1.0, 0.0);
    vec2 t = vec2(-e.y, e.x);
  #ifdef OCCLUDER
    side = max(uSize * uPx / depth, 1.0) * 2.1 * (1.0 - loose);
    stretch = 0.0;
  #endif
    vec2 corner = e * aCorner.x * (side + stretch) + t * aCorner.y * side;
    clip.xy += corner * vec2(1.0 / uAspect, 1.0) * (2.0 / uResY) * clip.w;

    // color: ice on the head, ember on the chest, with light attached to the camera, edge glow and the model's tone
    vec3 nv = normalize(mat3(viewMatrix) * mat3(modelMatrix) * n);
    float light = clamp((dot(nv, normalize(uLight)) + 0.35) / 1.35, 0.0, 1.0);
    float rim = pow(1.0 - clamp(nv.z, 0.0, 1.0), 2.2);
    float height = p.y;
    vec3 ice = vec3(0.70, 0.82, 0.99);
    vec3 white = vec3(0.97, 0.97, 0.95);
    vec3 ember = vec3(1.0, 0.42, 0.15);
    vec3 base = mix(ember, ice, smoothstep(0.12, 0.38, height));
    base = mix(base, white, smoothstep(0.62, 0.86, light) * 0.55);
    float glow = 0.07 + 1.05 * pow(light, 1.35) + rim * 0.4;
    glow *= 0.72 + r * 0.42;
    glow *= mix(0.28, 1.12, aTone);
    vec3 color = base * glow;
    // the moving dots light up
    float moving = clamp(length(off) * 9.0 + length(vel) * 0.9, 0.0, 1.0);
    color += vec3(0.85, 0.92, 1.0) * moving * 0.3;
    color *= mix(1.0, 0.7 + 0.3 * r2, loose);
    vColor = color;
    // the base of the cut fades out (to transparency: the glow behind shows) and the opening cloud arrives out of nowhere
    vA = smoothstep(0.0, 0.16, height + fall * 0.25) * m;
  #ifdef OCCLUDER
    vA *= m * (1.0 - loose);
  #endif

    gl_Position = clip;
  }
`;

const frag = /* glsl */ `
  varying vec3 vColor;
  varying float vA;
  void main() {
    if (vA < 0.01) discard;
  #ifdef OCCLUDER
    gl_FragColor = vec4(0.0, 0.0, 0.0, vA);
  #else
    gl_FragColor = vec4(vColor, vA);
  #endif
  }
`;

// reads bust.bin: 'ZLP1' or 'ZLP2' (with the tone per dot)
export async function readBust(url) {
  const buf = await (await fetch(url)).arrayBuffer();
  const dv = new DataView(buf);
  const version = String.fromCharCode(dv.getUint8(3));
  const n = dv.getUint32(4, true);
  const scale = dv.getFloat32(8, true);
  const center = new THREE.Vector3(dv.getFloat32(12, true), dv.getFloat32(16, true), dv.getFloat32(20, true));
  const pos = new Int16Array(buf, 24, n * 3);
  const nor = new Int8Array(buf, 24 + n * 6, n * 3);
  const tone = version === '2' ? new Uint8Array(buf, 24 + n * 9, n) : new Uint8Array(n).fill(220);
  return { n, scale, center, pos, nor, tone };
}

export function createBust(data, refs) {
  const { n, scale, center, pos, nor, tone } = data;
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('aCorner', new THREE.Float32BufferAttribute([-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5], 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.setAttribute('aPos', new THREE.InstancedBufferAttribute(pos, 3, true));
  geo.setAttribute('aNor', new THREE.InstancedBufferAttribute(nor, 3, true));
  geo.setAttribute('aRef', new THREE.InstancedBufferAttribute(refs, 2));
  geo.setAttribute('aTone', new THREE.InstancedBufferAttribute(tone, 1, true));
  geo.instanceCount = n;
  geo.boundingSphere = new THREE.Sphere(center.clone(), scale * 2);

  const mat = new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    uniforms: {
      uScale: { value: scale },
      uCenter: { value: center },
      uTime: { value: 0 },
      uDisperse: { value: 0 },
      uAssemble: { value: 0 },
      uPx: { value: 1000 },
      uSize: { value: 0.0018 },
      uAspect: { value: 1 },
      uResY: { value: 1000 },
      uLight: { value: new THREE.Vector3(-0.45, 0.55, 0.75) },
      tOff: { value: null },
      tVel: { value: null },
    },
  });
  const shadow = mat.clone();
  shadow.uniforms = mat.uniforms;
  shadow.defines = { OCCLUDER: '' };
  const group = new THREE.Group();
  const shadowMesh = new THREE.Mesh(geo, shadow);
  const mesh = new THREE.Mesh(geo, mat);
  shadowMesh.renderOrder = 0;
  mesh.renderOrder = 1;
  shadowMesh.frustumCulled = mesh.frustumCulled = false;
  group.add(shadowMesh, mesh);
  return { mesh: group, points: mesh, mat, n };
}
