import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Fullscreen generative "ember smoke" backdrop.
 *
 * Domain-warped fbm noise rendered on a clip-space quad (position passthrough
 * in the vertex shader), so it covers the viewport regardless of camera.
 * `progressRef` is a plain number ref (0–1) fed by the scroll story; it warms
 * and brightens the field as the visitor scrolls deeper.
 */

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uProgress;
  uniform vec2 uResolution;
  uniform vec3 uColorDeep; // near-black base
  uniform vec3 uColorEmber; // brand orange
  uniform vec3 uColorGold; // highlight

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    float t = uTime * 0.055;

    // domain warp — two layers so the smoke curls instead of sliding
    vec2 q = vec2(
      fbm(p * 1.3 + vec2(0.0, t)),
      fbm(p * 1.3 + vec2(5.2, -t * 0.8))
    );
    vec2 r = vec2(
      fbm(p * 1.7 + q * 1.5 + vec2(1.7, 9.2) + t * 0.55),
      fbm(p * 1.7 + q * 1.5 + vec2(8.3, 2.8) - t * 0.45)
    );
    float f = fbm(p * 1.5 + r * 1.8);

    // ember rises from below-center; scroll pushes the glow wider
    float focus = smoothstep(1.15, 0.0, length((p - vec2(0.0, -0.22)) * vec2(0.85, 1.2)));
    float intensity = pow(f, 1.9) * (0.3 + 0.7 * focus);
    intensity *= 0.7 + 0.55 * uProgress;

    vec3 col = uColorDeep;
    col = mix(col, uColorEmber, smoothstep(0.22, 0.9, intensity));
    col = mix(col, uColorGold, smoothstep(0.6, 1.15, intensity * 1.2) * 0.75);

    // fine grain to kill banding on the dark gradients
    float grain = hash(uv * uResolution.xy + fract(uTime)) * 0.025;
    col += grain - 0.0125;

    // soft vignette
    col *= 1.0 - 0.4 * pow(length(uv - 0.5) * 1.3, 2.0);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function EmberField({
  progressRef,
  reduced = false,
}: {
  progressRef: React.RefObject<number>;
  reduced?: boolean;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uResolution: {
        value: new THREE.Vector2(
          typeof window === "undefined" ? 1920 : window.innerWidth,
          typeof window === "undefined" ? 1080 : window.innerHeight,
        ),
      },
      uColorDeep: { value: new THREE.Color("#0a0a0b") },
      uColorEmber: { value: new THREE.Color("#c2551d") },
      uColorGold: { value: new THREE.Color("#f7b477") },
    }),
    [],
  );

  useFrame((_, delta) => {
    const mat = matRef.current;
    if (!mat) return;
    const target = progressRef.current ?? 0;
    // ease progress so the field reacts smoothly to scroll jumps
    mat.uniforms.uProgress.value +=
      (target - mat.uniforms.uProgress.value) * Math.min(1, delta * 3);
    if (!reduced) {
      mat.uniforms.uTime.value += Math.min(delta, 0.05);
    }
    mat.uniforms.uResolution.value.set(
      window.innerWidth,
      window.innerHeight,
    );
  });

  return (
    <mesh frustumCulled={false} renderOrder={-1} position={[0, 0, -1]}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
      />
    </mesh>
  );
}
