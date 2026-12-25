import * as THREE from "three";

/*
 * The tarmac. Lane markings are drawn from the ribbon's UVs rather than from
 * a texture: they stay sharp however close the camera gets, which is the
 * whole reason the road is geometry and not a photograph.
 *
 * u runs across the ribbon, v along it. See road-geometry.ts.
 */

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  #include <fog_pars_vertex>

  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform vec3 uTarmac;
  uniform vec3 uSpill;
  uniform vec3 uPaint;
  uniform float uEdgeInset;
  uniform float uLineWidth;
  uniform float uDashCount;
  uniform float uDashRatio;
  uniform float uOpacity;

  varying vec2 vUv;
  #include <fog_pars_fragment>

  /* One antialiased stripe, measured in uv space. */
  float stripe(float coord, float center, float halfWidth) {
    float d = abs(coord - center);
    float aa = fwidth(coord) * 1.5 + 1e-5;
    return 1.0 - smoothstep(halfWidth - aa, halfWidth + aa, d);
  }

  void main() {
    /* The rails spill light onto the tarmac beside them. Without this the
     * road is the same black as the night and reads as a hole, since nothing
     * else in the scene lights it. */
    float spill = pow(abs(vUv.x - 0.5) * 2.0, 2.5);
    vec3 color = mix(uTarmac, uSpill, spill);

    float edges =
      stripe(vUv.x, uEdgeInset, uLineWidth) +
      stripe(vUv.x, 1.0 - uEdgeInset, uLineWidth);

    /* The centre line is dashed: solid for uDashRatio of each period. */
    float cycle = fract(vUv.y * uDashCount);
    float aa = fwidth(cycle) * 1.5 + 1e-5;
    float dash = 1.0 - smoothstep(uDashRatio - aa, uDashRatio + aa, cycle);
    float centre = stripe(vUv.x, 0.5, uLineWidth) * dash;

    color = mix(color, uPaint, clamp(edges + centre, 0.0, 1.0));

    gl_FragColor = vec4(color, uOpacity);
    #include <fog_fragment>
  }
`;

export function createRoadMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    fog: true,
    transparent: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uTarmac: { value: new THREE.Color("#0c0c10") },
        uSpill: { value: new THREE.Color("#4a3320") },
        uPaint: { value: new THREE.Color("#8a8a92") },
        uEdgeInset: { value: 0.055 },
        uLineWidth: { value: 0.012 },
        uDashCount: { value: 90 },
        uDashRatio: { value: 0.45 },
        uOpacity: { value: 1 },
      },
    ]),
  });
}

/** The glowing rail beside the road. This is what the bloom pass catches. */
export function createRailMaterial() {
  return new THREE.MeshBasicMaterial({
    color: new THREE.Color("#FF9B18"),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
}
