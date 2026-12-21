import { Environment, Lightformer, ContactShadows } from "@react-three/drei";

export const LIGHTING_PRESETS = {
  midnight: {
    label: "Midnight Slate",
    bg: "#0a0810",
    keyColor: "#dce6ff",
    keyIntensity: 2.2,
    rimColor: "#d9468f",
    rimIntensity: 2.6,
    envIntensity: 1.05,
  },
  daylight: {
    label: "Architectural Daylight",
    bg: "#161c28",
    keyColor: "#ffffff",
    keyIntensity: 2.8,
    rimColor: "#9cc0ff",
    rimIntensity: 1.8,
    envIntensity: 1.35,
  },
  editorial: {
    label: "Warm Editorial",
    bg: "#150e16",
    keyColor: "#ffe9cf",
    keyIntensity: 2.4,
    rimColor: "#ff7a45",
    rimIntensity: 2.2,
    envIntensity: 1.15,
  },
};

export function StudioEnvironment({ lighting = "midnight" }) {
  const cfg = LIGHTING_PRESETS[lighting] || LIGHTING_PRESETS.midnight;

  return (
    <>
      <color attach="background" args={[cfg.bg]} />
      <fog attach="fog" args={[cfg.bg, 9, 22]} />

      <ambientLight intensity={0.28} />
      <directionalLight
        position={[-3.5, 4.5, 3.2]}
        intensity={cfg.keyIntensity}
        color={cfg.keyColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight
        position={[3.8, 2.2, -2.5]}
        intensity={cfg.rimIntensity}
        color={cfg.rimColor}
      />
      <pointLight position={[0, 1.5, 3.4]} intensity={1.1} color="#ffffff" />

      {/* Procedural Studio Softbox Strips (no external HDRI network dependency) */}
      <Environment resolution={256} environmentIntensity={cfg.envIntensity}>
        <Lightformer
          form="rect"
          intensity={3.4}
          color="#f4f7ff"
          scale={[0.45, 5, 1]}
          position={[-3.2, 1.2, 1.5]}
          target={[0, 0.6, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#fff5eb"
          scale={[0.45, 5, 1]}
          position={[3.2, 1.2, 1.5]}
          target={[0, 0.6, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color={cfg.rimColor}
          scale={[4, 0.6, 1]}
          position={[0, 3.6, -1.8]}
          target={[0, 0.6, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#ffffff"
          scale={2.4}
          position={[0, 4.5, 0.8]}
          rotation-x={Math.PI / 2}
        />
      </Environment>

      <ContactShadows
        position={[0, -0.02, 0]}
        opacity={0.55}
        scale={10}
        blur={2.2}
        far={3.5}
        color="#05030a"
      />
    </>
  );
}
