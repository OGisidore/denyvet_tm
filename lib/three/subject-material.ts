import * as THREE from "three";

/*
 * Treats a photographic plate as a shallow 3D space.
 *
 * Depth comes from the vertical axis by default, which is the right cue for
 * an aerial or receding shot: the bottom of the frame is nearest. Luminance
 * is deliberately NOT used as depth here, because in a night scene the
 * brightest pixels are light sources, not foreground.
 *
 * On top of the parallax it adds the things that make a still plate feel
 * filmed: a slow breath, a pulse of energy travelling along the bright
 * trails, a vignette, and grain that lives mostly in the shadows.
 *
 * The plane is sized to the visible frame and the image is fitted inside the
 * shader, so the plate behaves like background-size: cover at any viewport.
 */

const vertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform sampler2D uMap;
  uniform sampler2D uDepth;
  uniform float uHasDepth;
  uniform vec2 uCover;
  uniform vec2 uShift;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uParallax;
  uniform float uBreath;
  uniform float uPulse;
  uniform float uGrain;
  uniform float uVignette;
  uniform float uLift;
  uniform float uOpacity;

  varying vec2 vUv;

  float luma(vec3 c) {
    return dot(c, vec3(0.2126, 0.7152, 0.0722));
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    /* cover fit, then a slow breath around the centre */
    vec2 uv = (vUv - 0.5) * uCover + 0.5 + uShift;
    uv = (uv - 0.5) * (1.0 - uBreath * sin(uTime * 0.11)) + 0.5;

    /* Nearest at the bottom of the frame unless a depth map says otherwise. */
    float depth = mix(1.0 - uv.y, texture2D(uDepth, uv).r, uHasDepth);

    vec2 p = uv + uPointer * (depth - 0.45) * uParallax;
    p = clamp(p, 0.0005, 0.9995);

    vec3 color = texture2D(uMap, p).rgb;
    float l = luma(color);

    /* Light running along the road: a soft band sweeping up the frame,
     * applied only where the plate is already hot. */
    float hot = smoothstep(0.28, 0.75, l);
    float head = fract(uTime * 0.085);
    float band = exp(-pow((p.y - head) * 6.5, 2.0));
    color += color * hot * band * uPulse;

    /* Lift the deep shadows a touch so the blacks read as air, not as a hole. */
    color += uLift * (1.0 - smoothstep(0.0, 0.25, l));

    vec2 v = (vUv - 0.5) * vec2(1.0, 1.08);
    color *= 1.0 - uVignette * dot(v, v);

    float grain = hash(gl_FragCoord.xy + fract(uTime) * 311.0) - 0.5;
    color += grain * uGrain * (1.0 - l * 0.65);

    gl_FragColor = vec4(color, uOpacity);
  }
`;

export type SubjectOptions = {
  map: THREE.Texture;
  /** Optional real depth map. Without it, depth follows the vertical axis. */
  depth?: THREE.Texture | null;
  parallax?: number;
  breath?: number;
  pulse?: number;
  grain?: number;
  vignette?: number;
  lift?: number;
};

export function createSubjectMaterial({
  map,
  depth = null,
  parallax = 0.055,
  breath = 0.016,
  pulse = 0.55,
  grain = 0.05,
  vignette = 0.62,
  lift = 0.012,
}: SubjectOptions) {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uMap: { value: map },
      uDepth: { value: depth ?? map },
      uHasDepth: { value: depth ? 1 : 0 },
      uCover: { value: new THREE.Vector2(1, 1) },
      uShift: { value: new THREE.Vector2(0, 0) },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uParallax: { value: parallax },
      uBreath: { value: breath },
      uPulse: { value: pulse },
      uGrain: { value: grain },
      uVignette: { value: vignette },
      uLift: { value: lift },
      uOpacity: { value: 0 },
    },
  });
}

/** background-size: cover, expressed as a uv scale. */
export function coverScale(
  imageAspect: number,
  frameAspect: number,
  target: THREE.Vector2,
) {
  if (frameAspect > imageAspect) target.set(1, imageAspect / frameAspect);
  else target.set(frameAspect / imageAspect, 1);
  return target;
}
