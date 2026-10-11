import { useCallback, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export type BottleConfig = {
  bottleColor: string;
  liquidColor: string;
  capColor: string;
  accentColor: string;
};

function LatheGlassGeometry() {
  return useMemo(() => {
    /* profile of the faceted decanter (radius, height) */
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.62, 0.0),
      new THREE.Vector2(0.66, 0.08),
      new THREE.Vector2(0.66, 0.18),
      new THREE.Vector2(0.6, 0.3),
      new THREE.Vector2(0.58, 0.55),
      new THREE.Vector2(0.58, 1.35),
      new THREE.Vector2(0.62, 1.5),
      new THREE.Vector2(0.68, 1.58),
      new THREE.Vector2(0.68, 1.72),
      new THREE.Vector2(0.56, 1.8),
      new THREE.Vector2(0.26, 1.86),
      new THREE.Vector2(0.24, 2.02),
      new THREE.Vector2(0.0, 2.02),
    ];
    const geo = new THREE.LatheGeometry(pts, 10);
    geo.computeVertexNormals();
    return geo;
  }, []);
}

function CapGeometry() {
  return useMemo(() => {
    /* machined steel cap — beveled hex prism with collar */
    const shape = new THREE.Shape();
    const r = 0.36;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0.06, 0);
    geo.computeVertexNormals();
    return geo;
  }, []);
}

/** The K emblem — an angular monogram built from beveled box shards. */
function KEmblem({
  color,
  position,
  scale = 1,
}: {
  color: string;
  position: [number, number, number];
  scale?: number;
}) {
  const silver = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#e8e8ea",
        metalness: 1,
        roughness: 0.22,
        reflectivity: 0.9,
      }),
    [],
  );
  const orange = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.65,
        roughness: 0.28,
        clearcoat: 1,
        clearcoatRoughness: 0.2,
        emissive: new THREE.Color(color).multiplyScalar(0.18),
      }),
    [color],
  );

  const stem = <RoundedBoxSlim args={[0.13, 0.4, 0.05]} material={silver} />;
  return (
    <group position={position} scale={scale}>
      {/* stem of K (silver) */}
      <group>{stem}</group>
      {/* upper arm (silver) */}
      <group rotation={[0, 0, -0.62]} position={[0.11, 0.09, 0]}>
        <RoundedBoxSlim args={[0.24, 0.11, 0.05]} material={silver} />
      </group>
      {/* lower arm (orange) */}
      <group rotation={[0, 0, 0.62]} position={[0.11, -0.09, 0]}>
        <RoundedBoxSlim args={[0.24, 0.11, 0.05]} material={orange} />
      </group>
      {/* amber sliver on stem */}
      <group position={[-0.02, -0.04, 0.031]}>
        <RoundedBoxSlim args={[0.05, 0.2, 0.012]} material={orange} />
      </group>
    </group>
  );
}

function RoundedBoxSlim({
  args,
  material,
}: {
  args: [number, number, number];
  material: THREE.Material;
}) {
  const geo = useMemo(() => {
    const [w, h, d] = args;
    const shape = new THREE.Shape();
    const r = Math.min(w, h) * 0.18;
    const x = -w / 2 + r;
    const y = -h / 2 + r;
    shape.moveTo(-w / 2 + r, -h / 2);
    shape.lineTo(w / 2 - r, -h / 2);
    shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    shape.lineTo(w / 2, h / 2 - r);
    shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    shape.lineTo(-w / 2 + r, h / 2);
    shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    shape.lineTo(-w / 2, -h / 2 + r);
    shape.quadraticCurveTo(-w / 2, -h / 2, x, y);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: d,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    geo.center();
    geo.computeVertexNormals();
    return geo;
  }, [args]);
  return <mesh geometry={geo} material={material} castShadow />;
}

/**
 * Procedural KOCHAAN decanter. Rotation driven externally via groupRef,
 * or it self-rotates slowly when `autoRotate` is true.
 */
export function PerfumeBottle({
  config,
  autoRotate = true,
  rotationSpeed = 0.35,
  groupRef,
  scale = 1,
}: {
  config: BottleConfig;
  autoRotate?: boolean;
  rotationSpeed?: number;
  groupRef?: React.RefObject<THREE.Group | null>;
  scale?: number;
}) {
  const localRef = useRef<THREE.Group>(null);
  const liquidRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.PointLight>(null);

  // Always drive rotation off the local ref so `groupRef` is never mutated.
  // Forward the group to an optional external ref via a callback ref.
  const setGroup = useCallback(
    (node: THREE.Group | null) => {
      localRef.current = node;
      if (groupRef) groupRef.current = node;
    },
    [groupRef],
  );

  const glassGeo = LatheGlassGeometry();
  const capGeo = CapGeometry();

  const glassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: config.bottleColor,
        metalness: 0,
        roughness: 0.045,
        transmission: 0.96,
        thickness: 1.4,
        ior: 1.5,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        attenuationColor: new THREE.Color(config.liquidColor),
        attenuationDistance: 2.2,
        envMapIntensity: 1.6,
        specularIntensity: 1,
      }),
    [config.bottleColor, config.liquidColor],
  );

  const liquidMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: config.liquidColor,
        metalness: 0.1,
        roughness: 0.25,
        transmission: 0.55,
        thickness: 1.2,
        ior: 1.36,
        emissive: new THREE.Color(config.liquidColor).multiplyScalar(0.32),
        attenuationColor: new THREE.Color(config.liquidColor),
        attenuationDistance: 0.8,
      }),
    [config.liquidColor],
  );

  const capMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: config.capColor,
        metalness: 1,
        roughness: 0.16,
        clearcoat: 0.8,
        envMapIntensity: 1.5,
      }),
    [config.capColor],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (autoRotate && localRef.current) {
      localRef.current.rotation.y += 0.004 * rotationSpeed * 60 * 0.016;
    }
    /* liquid gently breathes */
    if (liquidRef.current) {
      const s = 1 + Math.sin(t * 1.4) * 0.012;
      liquidRef.current.scale.set(s, 1, s);
    }
    /* ember pulse */
    if (glowRef.current) {
      glowRef.current.intensity = 6 + Math.sin(t * 1.1) * 1.6;
    }
  });

  return (
    <group ref={setGroup} scale={scale} dispose={null}>
      {/* ground shadow disc */}
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <circleGeometry args={[1.05, 48]} />
        <meshStandardMaterial color="#050505" roughness={0.9} metalness={0.1} />
      </mesh>

      {/* glass body */}
      <mesh geometry={glassGeo} material={glassMat} castShadow />

      {/* inner liquid */}
      <mesh ref={liquidRef} position={[0, 0.02, 0]}>
        <latheGeometry
          args={[
            [
              new THREE.Vector2(0.0, 0.05),
              new THREE.Vector2(0.55, 0.05),
              new THREE.Vector2(0.58, 0.16),
              new THREE.Vector2(0.52, 0.3),
              new THREE.Vector2(0.5, 0.55),
              new THREE.Vector2(0.5, 1.05),
              new THREE.Vector2(0.52, 1.12),
              new THREE.Vector2(0.0, 1.14),
            ],
            24,
          ]}
        />
        <primitive object={liquidMat} attach="material" />
      </mesh>

      {/* machined collar + cap */}
      <mesh geometry={capGeo} material={capMat} position={[0, 2.0, 0]} castShadow />
      <mesh position={[0, 1.88, 0]} material={capMat}>
        <cylinderGeometry args={[0.25, 0.27, 0.12, 24]} />
      </mesh>

      {/* front emblem + wordmark */}
      <KEmblem color={config.accentColor} position={[0, 1.05, 0.585]} scale={1.05} />
      <mesh position={[0, 0.78, 0.6]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.46, 0.028, 0.012]} />
        <meshStandardMaterial color="#dcdcdf" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.72, 0.6]}>
        <boxGeometry args={[0.3, 0.018, 0.012]} />
        <meshStandardMaterial color="#ea6e30" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* ember glow within the liquid */}
      <pointLight
        ref={glowRef}
        position={[0, 0.6, 0]}
        color={config.liquidColor}
        intensity={6}
        distance={3.2}
        decay={2}
      />
    </group>
  );
}
