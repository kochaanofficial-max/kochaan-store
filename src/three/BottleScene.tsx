import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { PerfumeBottle, type BottleConfig } from "./PerfumeBottle";

/** Shared three-point studio lighting + procedural env — reused by HeroScene. */
export function StudioRig() {
  return (
    <>
      <ambientLight intensity={0.25} />
      <spotLight
        position={[6, 8, 4]}
        angle={0.5}
        penumbra={0.8}
        intensity={160}
        color="#fff1e0"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <spotLight
        position={[-6, 6, -4]}
        angle={0.6}
        penumbra={1}
        intensity={60}
        color="#ff9a5c"
      />
      <pointLight position={[0, 2, -6]} intensity={30} color="#b3541e" />
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer form="circle" intensity={5} position={[0, 5, -9]} scale={2} />
          <Lightformer
            form="rect"
            intensity={3}
            position={[-5, 1, -1]}
            scale={[3, 0.8]}
            color="#ffd9b8"
          />
          <Lightformer
            form="rect"
            intensity={2.2}
            position={[10, 1, 0]}
            scale={[4, 1]}
            color="#ea6e30"
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            position={[0, -5, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[8, 2]}
            color="#40260f"
          />
        </group>
      </Environment>
    </>
  );
}

function SlowTurn({
  enabled,
  children,
}: {
  enabled: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (enabled && ref.current) ref.current.rotation.y += delta * 0.4;
  });
  return <group ref={ref}>{children}</group>;
}

export function BottleScene({
  config,
  interactive = true,
  autoRotate = true,
  zoom = 5.2,
  bloomIntensity = 0.7,
  withSparkles = true,
  className,
}: {
  config: BottleConfig;
  interactive?: boolean;
  autoRotate?: boolean;
  zoom?: number;
  bloomIntensity?: number;
  withSparkles?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }} /* three removed the PCFSoft default */
        dpr={[1, 2]}
        camera={{ position: [0, 1.6, zoom], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ background: "transparent" }}
      >
        <Suspense fallback={null}>
          <StudioRig />
          <group position={[0, -1.05, 0]}>
            <Float speed={1.6} rotationIntensity={0.12} floatIntensity={0.55}>
              <SlowTurn enabled={autoRotate && !interactive}>
                <PerfumeBottle config={config} autoRotate={false} />
              </SlowTurn>
            </Float>
            {withSparkles && (
              <Sparkles
                count={42}
                scale={[4.5, 4.5, 2.5]}
                position={[0, 1.4, 0]}
                size={2.2}
                speed={0.32}
                color="#f7b477"
                opacity={0.55}
              />
            )}
            <ContactShadows
              position={[0, 0.01, 0]}
              opacity={0.82}
              scale={9}
              blur={2.6}
              far={3.2}
              color="#000000"
            />
          </group>
          <EffectComposer enableNormalPass={false}>
            <Bloom
              intensity={bloomIntensity}
              luminanceThreshold={0.52}
              luminanceSmoothing={0.85}
              mipmapBlur
            />
            <Vignette eskil={false} offset={0.22} darkness={0.72} />
          </EffectComposer>
        </Suspense>
        {interactive && (
          <OrbitControls
            enablePan={false}
            enableZoom={true}
            minDistance={3.2}
            maxDistance={8}
            minPolarAngle={Math.PI / 5}
            maxPolarAngle={Math.PI / 1.9}
            autoRotate={false}
            makeDefault
          />
        )}
      </Canvas>
    </div>
  );
}
