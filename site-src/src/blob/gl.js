// Small WebGL2 helpers: program, render target (texture + framebuffer), a pair of targets that alternate and the
// fullscreen triangle. No library.

// vertex of the fullscreen triangle: no attribute at all, it comes from the vertex number
export const VERT_FULLSCREEN = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

function compile(gl, type, font) {
  const s = gl.createShader(type);
  gl.shaderSource(s, font);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const error = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(`shader: ${error}`);
  }
  return s;
}

/** Compiles and links a program. `u` holds each uniform's location by name. */
export function program(gl, vert, frag) {
  const p = gl.createProgram();
  const v = compile(gl, gl.VERTEX_SHADER, vert);
  const f = compile(gl, gl.FRAGMENT_SHADER, frag);
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.linkProgram(p);
  gl.deleteShader(v);
  gl.deleteShader(f);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`program: ${gl.getProgramInfoLog(p)}`);
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const name = gl.getActiveUniform(p, i).name.replace(/\[0\]$/, '');
    u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}

/**
 * The same, without holding the page: starts compiling and returns right away. `ready()` says whether the program
 * can be used yet (then `u` is filled in). Where the browser compiles in parallel, a big shader freezes no frame;
 * where it does not, the wait happens on the first call to `ready()`.
 */
export function programAsync(gl, vert, frag) {
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const p = gl.createProgram();
  const parts = [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]].map(([type, font]) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, font);
    gl.compileShader(s);
    gl.attachShader(p, s);
    return s;
  });
  gl.linkProgram(p);
  const prog = { p, u: null };
  prog.ready = () => {
    if (prog.u) return true;
    if (parallel && !gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const error = parts.map((s) => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(p);
      throw new Error(`program: ${error}`);
    }
    for (const s of parts) gl.deleteShader(s);
    prog.u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(p, i).name.replace(/\[0\]$/, '');
      prog.u[name] = gl.getUniformLocation(p, name);
    }
    return true;
  };
  return prog;
}

/** Texture with a framebuffer, to draw into. */
export function target(gl, w, h, internal, format, type, filter) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, null);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const whole = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.viewport(0, 0, w, h);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { tex, fbo, w, h, whole, release() { gl.deleteTexture(tex); gl.deleteFramebuffer(fbo); } };
}

/** Two equal targets: read from one, write to the other, swap. */
export function pair(gl, ...args) {
  let a = target(gl, ...args);
  let b = target(gl, ...args);
  return {
    get read() { return a; },
    get write() { return b; },
    swap() { const t = a; a = b; b = t; },
    release() { a.release(); b.release(); },
  };
}

/** "#f01810" → [r, g, b] from 0 to 1 (sRGB, the way CSS blends). */
export function hex(color) {
  const c = color.trim().replace('#', '');
  const n = parseInt(c.length === 3 ? c.replace(/./g, (x) => x + x) : c, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
