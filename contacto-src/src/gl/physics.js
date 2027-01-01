// Comb physics on the GPU: each dot has a displacement and a velocity (simulation textures). The cursor
// passes its velocity on to the dots it touches (they get carried along), spreads them out a little to the sides,
// and a lightly damped spring brings everything back overshooting its place: that is where the swing comes from.
import * as THREE from 'three';
import { GPUComputationRenderer } from 'three/addons/misc/GPUComputationRenderer.js';

const commonGlsl = /* glsl */ `
  uniform sampler2D tBase;
  uniform mat4 uModel;
  uniform mat4 uViewProj;
  uniform vec3 uRight;
  uniform vec3 uUp;
  uniform vec2 uM0;        // cursor in the previous frame (NDC of the bust frame)
  uniform vec2 uM1;        // cursor now
  uniform vec2 uMV;        // cursor velocity (NDC per second)
  uniform float uForce;    // 0 = comb off
  uniform float uRadius;     // comb radius (NDC, height)
  uniform float uAspect;
  uniform float uTan;      // tan(fov/2)
  uniform float uDt;
  uniform float uTime;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`;

const velocityShader = /* glsl */ `
  ${commonGlsl}
  void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec3 off = texture2D(tOff, uv).xyz;
    vec3 vel = texture2D(tVel, uv).xyz;
    vec3 base = texture2D(tBase, uv).xyz;
    float r = hash(uv);

    vec4 pw = uModel * vec4(base, 1.0);
    pw.xyz += off;
    vec4 clip = uViewProj * pw;
    vec2 ndc = clip.xy / clip.w;

    // distance to the segment the cursor traveled in this frame (no gap on a fast gesture)
    vec2 k = vec2(uAspect, 1.0);
    vec2 pa = (ndc - uM0) * k;
    vec2 ba = (uM1 - uM0) * k;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0.0, 1.0);
    vec2 dv = pa - ba * h;
    float d = length(dv);
    float radius = uRadius * (0.75 + r * 0.5);
    float w = exp(-d * d / (radius * radius)) * uForce * step(0.0, clip.w);

    // NDC → world at the dot's depth
    float world = clip.w * uTan;
    vec3 drag = (uRight * uMV.x * uAspect + uUp * uMV.y) * world;
    vec2 side = d > 1e-4 ? dv / d : vec2(0.0);
    vec3 spread = (uRight * side.x + uUp * side.y) * world * length(uMV);

    // the touched dots pick up the cursor's velocity (with variation, so they come out in strands)
    float grab = clamp(w * 16.0 * uDt, 0.0, 1.0);
    vec3 target = drag * (0.85 + r * 0.5) + spread * 0.32;
    vel = mix(vel, target, grab);

    // spring back, lightly damped: overshoots its place and sways before settling
    vel += (-off * 26.0 - vel * 3.1) * uDt;
    float lv = length(vel);
    if (lv > 3.5) vel *= 3.5 / lv;
    gl_FragColor = vec4(vel, 1.0);
  }
`;

const offsetShader = /* glsl */ `
  ${commonGlsl}
  void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec3 off = texture2D(tOff, uv).xyz;
    vec3 vel = texture2D(tVel, uv).xyz;
    off += vel * uDt;
    float lo = length(off);
    if (lo > 0.16) off *= 0.16 / lo;
    gl_FragColor = vec4(off, 1.0);
  }
`;

export class Physics {
  constructor(renderer, { pos, n, scale, center, mobile }) {
    const S = Math.ceil(Math.sqrt(n));
    this.S = S;
    const gpu = new GPUComputationRenderer(S, S, renderer);
    if (mobile) gpu.setDataType(THREE.HalfFloatType);
    this.gpu = gpu;

    const base = gpu.createTexture();
    const b = base.image.data;
    for (let i = 0; i < n; i++) {
      b[i * 4] = (pos[i * 3] / 32767) * scale + center.x;
      b[i * 4 + 1] = (pos[i * 3 + 1] / 32767) * scale + center.y;
      b[i * 4 + 2] = (pos[i * 3 + 2] / 32767) * scale + center.z;
      b[i * 4 + 3] = 1;
    }
    const zero = gpu.createTexture();
    this.vOff = gpu.addVariable('tOff', offsetShader, zero);
    this.vVel = gpu.addVariable('tVel', velocityShader, gpu.createTexture());
    gpu.setVariableDependencies(this.vOff, [this.vOff, this.vVel]);
    gpu.setVariableDependencies(this.vVel, [this.vOff, this.vVel]);

    this.u = {
      tBase: { value: base },
      uModel: { value: new THREE.Matrix4() },
      uViewProj: { value: new THREE.Matrix4() },
      uRight: { value: new THREE.Vector3(1, 0, 0) },
      uUp: { value: new THREE.Vector3(0, 1, 0) },
      uM0: { value: new THREE.Vector2(9, 9) },
      uM1: { value: new THREE.Vector2(9, 9) },
      uMV: { value: new THREE.Vector2() },
      uForce: { value: 0 },
      uRadius: { value: 0.12 },
      uAspect: { value: 1 },
      uTan: { value: Math.tan(THREE.MathUtils.degToRad(15)) },
      uDt: { value: 1 / 60 },
      uTime: { value: 0 },
    };
    const error = gpu.init();
    if (error) throw new Error(error);
    // both variables read the same uniforms (the materials only exist after init)
    Object.assign(this.vOff.material.uniforms, this.u);
    Object.assign(this.vVel.material.uniforms, this.u);
  }

  // reference of each instance in the simulation texture
  refs(n) {
    const S = this.S;
    const a = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      a[i * 2] = ((i % S) + 0.5) / S;
      a[i * 2 + 1] = (Math.floor(i / S) + 0.5) / S;
    }
    return a;
  }

  // dt split into steps of at most 1/120 s (the spring stays stable at any frame rate)
  step(dt) {
    const n = Math.max(1, Math.ceil(dt * 120));
    this.u.uDt.value = dt / n;
    for (let i = 0; i < n; i++) this.gpu.compute();
  }

  get off() { return this.gpu.getCurrentRenderTarget(this.vOff).texture; }
  get vel() { return this.gpu.getCurrentRenderTarget(this.vVel).texture; }
}
