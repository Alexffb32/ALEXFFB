// The curls: each lock is a ribbon of fine hairs with gaps between them (alpha), wound into a loop. What the standard
// material doesn't do for hair:
// 1. both faces of a ribbon are lit the same way: the normals already point out of the head, so they are never flipped;
// 2. the shine follows each hair of the texture and the shade baked in the vertex colour (no glints deep between the
//    curls), and is a little warm, like dark brown hair in the sun;
// 3. the edge of each hair is smoothed (alpha to coverage) instead of cut. The canvas is transparent: MAX keeps it opaque
//    where there is already something behind the hair, so the page never shows through the head.
import * as THREE from 'three';

const NORMAL = THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0');

export function dressHair(mesh) {
  const m = mesh.material;
  m.alphaToCoverage = true;
  m.blending = THREE.CustomBlending;
  m.blendSrc = THREE.OneFactor;
  m.blendDst = THREE.ZeroFactor;
  m.blendEquationAlpha = THREE.MaxEquation;
  mesh.renderOrder = 1; // after the head
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <normal_fragment_begin>', NORMAL)
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
        vec3 strand = min(diffuseColor.r / diffuse.r * 1.8, 1.4) * vec3(1.0, 0.89, 0.8);
        material.specularColor *= strand;
        material.specularColorBlended *= strand;
        material.specularF90 *= strand.g;`
      );
  };
  m.customProgramCacheKey = () => 'hair';
}
