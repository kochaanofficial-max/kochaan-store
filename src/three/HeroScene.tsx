import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Sparkles } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { PerfumeBottle, type BottleConfig } from "./PerfumeBottle";
import { StudioRig } from "./BottleScene";
import { EmberField } from "./EmberField";

/**
 * Scroll-driven hero scene: one canvas holds the ember shader backdrop and
 * the decanter. `progressRef` (0–1) comes from the scroll story and drives
 * the camera dolly, bottle rotation and shader warmth. A gentle mouse
 * parallax replaces OrbitControls so scroll and drag never fight.
 */

function StoryRig({
  progressRef,
  reduced,
}: {
  progressRef: React.RefObject<number>;
  reduced: boolean;
}) {
  const bottleRef = useRef<THREE.Group>(null);

  useFrame(({ camera, pointer }, delta) => {
    const p = progressRef.current ?? 0;
    const k = Math.min(1, delta * 4);

    // camera dolly-in across the story + mouse parallax
    const targetZ = 6.4 - p * 1.5;
    const px = reduced ? 0 : pointer.x * 0.6;
    const py = reduced ? 0 : pointer.y * 0.32;
    camera.position.x += (px - camera.position.x) * k;
    camera.position.y += (1.5 + py - camera.position.y) * k;
    camera.position.z += (targetZ - camera.position.z) * k;
    camera.lookAt(LOOK_AT);

    // the bottle turns to "present itself" as the story advances
    if (bottleRef.current) {
      const g = bottleRef.current;
      g.rotation.y += (p * Math.PI * 2.6 - g.rotation.y) * k;
      g.position.y += (-1.05 + p * 0.3 - g.position.y) * k;
      const s = 0.92 + p * 0.14;
      g.scale.x += (s - g.scale.x) * k;
      g.scale.y += (s - g.scale.y) * k;
      g.scale.z += (s - g.scale.z) * k;
    }
  });

  return (
    <>
      <group ref={bottleRef} position={[0, -1.05, 0]}>
        <PerfumeBottle config={BOTTLE} autoRotate={false} />
        <Sparkles
          count={64}
          scale={[5, 4.5, 3]}
          position={[0, 1.5, 0]}
          size={2.4}
          speed={0.3}
          color="#f7b477"
          opacity={0.5}
        />
        <ContactShadows
          position={[0, 0.01, 0]}
          opacity={0.7}
          scale={9}
          blur={2.8}
          far={3.2}
          color="#000000"
        />
      </group>
    </>
  );
}

/* shared look-at target — allocated once, read every frame */
const LOOK_AT = new THREE.Vector3(0, 0.35, 0);

const BOTTLE: BottleConfig = {
  bottleColor: "#1c1c1f",
  liquidColor: "#ea6e30",
  capColor: "#c8c8cc",
  accentColor: "#f7b477",
};

export function HeroScene({
  progressRef,
  reduced = false,
  className,
}: {
  progressRef: React.RefObject<number>;
  reduced?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }} /* three removed the PCFSoft default */
        dpr={[1, 1.75]}
        frameloop={reduced ? "demand" : "always"}
        camera={{ position: [0, 1.5, 6.4], fov: 38 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        }}
        style={{ background: "#0a0a0b" }}
      >
        <Suspense fallback={null}>
          <EmberField progressRef={progressRef} reduced={reduced} />
          <StudioRig />
          <StoryRig progressRef={progressRef} reduced={reduced} />
          <EffectComposer enableNormalPass={false}>
            <Bloom
              intensity={0.85}
              luminanceThreshold={0.55}
              luminanceSmoothing={0.85}
              mipmapBlur
            />
            <Vignette eskil={false} offset={0.24} darkness={0.7} />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
}
