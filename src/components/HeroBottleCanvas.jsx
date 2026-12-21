import { useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, ContactShadows, Float } from "@react-three/drei";
import { PerfumeModel } from "./PerfumeModel";
import { useInView } from "../hooks/useInView";

function HeroBottleRig() {
  const rigRef = useRef();
  const bottleRef = useRef();
  const boxBaseRef = useRef();
  const boxLidRef = useRef();

  useFrame((state, delta) => {
    if (!rigRef.current) return;
    if (boxBaseRef.current) boxBaseRef.current.visible = false;
    if (boxLidRef.current) boxLidRef.current.visible = false;

    const dt = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-5.0 * dt);
    const targetY = -0.25 + state.pointer.x * 0.24;
    const targetX = 0.05 - state.pointer.y * 0.12;
    rigRef.current.rotation.y += (targetY - rigRef.current.rotation.y) * alpha;
    rigRef.current.rotation.x += (targetX - rigRef.current.rotation.x) * alpha;
  });

  return (
    <group ref={rigRef} position={[0, -0.58, 0]} scale={1.18}>
      <Float speed={1.5} rotationIntensity={0.06} floatIntensity={0.12}>
        <PerfumeModel
          edition="silver"
          bottleRef={bottleRef}
          boxBaseRef={boxBaseRef}
          boxLidRef={boxLidRef}
        />
      </Float>
    </group>
  );
}

export function HeroBottleCanvas() {
  const [wrapRef, inView] = useInView("200px 0px");

  return (
    <div ref={wrapRef} className="hero__canvas-layer">
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.28, 3.65], fov: 36, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.48} />
        <directionalLight position={[-3.2, 4.4, 3.8]} intensity={2.5} color="#ffffff" />
        <directionalLight position={[3.6, 2.0, -2.0]} intensity={2.0} color="#c2296e" />
        <directionalLight position={[0, -1.5, 2.5]} intensity={0.75} color="#e8e2dc" />

        <Environment resolution={128} frames={1} environmentIntensity={1.3}>
          <Lightformer
            form="rect"
            intensity={3.6}
            color="#ffffff"
            scale={[0.42, 6, 1]}
            position={[-3.2, 1.0, 2.0]}
            target={[0, 0.4, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.8}
            color="#f8e8f0"
            scale={[0.42, 6, 1]}
            position={[3.2, 1.0, 2.0]}
            target={[0, 0.4, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#2c143c"
            scale={[5, 0.7, 1]}
            position={[0, 3.6, -2.0]}
            target={[0, 0.4, 0]}
          />
        </Environment>

        <Suspense fallback={null}>
          <HeroBottleRig />
        </Suspense>

        <ContactShadows
          frames={1}
          resolution={256}
          position={[0, -0.78, 0]}
          opacity={0.28}
          scale={6}
          blur={2.4}
          far={2.6}
          color="#1f1428"
        />
      </Canvas>
    </div>
  );
}
