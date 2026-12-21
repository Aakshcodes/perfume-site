import { useState, useRef, useEffect, Suspense } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, Environment, Lightformer, ContactShadows } from "@react-three/drei";
import gsap from "gsap";
import { RotateCcw, Box, Sparkles } from "lucide-react";
import { PerfumeModel, EDITION_PRESETS } from "./PerfumeModel";
import { useInView } from "../hooks/useInView";

const STUDIO_MOODS = {
  alabaster: {
    label: "Alabaster",
    bg: "#eae7e1",
    keyColor: "#ffffff",
    keyIntensity: 2.5,
    rimColor: "#c2296e",
    rimIntensity: 1.9,
    envIntensity: 1.25,
    shadowColor: "#1f1428",
  },
  obsidian: {
    label: "Obsidian",
    bg: "#0d0713",
    keyColor: "#dce6ff",
    keyIntensity: 2.2,
    rimColor: "#d9468f",
    rimIntensity: 2.7,
    envIntensity: 1.1,
    shadowColor: "#040208",
  },
  warm: {
    label: "Amber",
    bg: "#1b1216",
    keyColor: "#ffe8cc",
    keyIntensity: 2.6,
    rimColor: "#ff7a45",
    rimIntensity: 2.3,
    envIntensity: 1.2,
    shadowColor: "#090406",
  },
};

function AtelierScene({ edition, mood, capOpen, showPackaging, resetTick }) {
  const { camera } = useThree();
  const capRef = useRef();
  const boxBaseRef = useRef();
  const boxLidRef = useRef();
  const orbitRef = useRef();
  const cfg = STUDIO_MOODS[mood] || STUDIO_MOODS.alabaster;

  useEffect(() => {
    if (!capRef.current) return;
    gsap.to(capRef.current.position, {
      y: capOpen ? 1.56 : 1.09,
      duration: 0.7,
      ease: "power3.inOut",
      overwrite: "auto",
    });
  }, [capOpen]);

  useEffect(() => {
    if (!boxBaseRef.current || !boxLidRef.current) return;
    boxBaseRef.current.visible = showPackaging;
    boxLidRef.current.visible = showPackaging;
    boxBaseRef.current.position.set(-1.12, 0, -0.58);
    boxBaseRef.current.rotation.set(0, 0.36, 0);
    boxLidRef.current.position.set(1.12, 0, -0.58);
    boxLidRef.current.rotation.set(0, -0.36, 0);
  }, [showPackaging]);

  useEffect(() => {
    if (!resetTick) return;
    gsap.to(camera.position, { x: 0, y: 1.05, z: 4.5, duration: 0.85, ease: "power2.inOut" });
    if (orbitRef.current) {
      gsap.to(orbitRef.current.target, { x: 0, y: 0.62, z: 0, duration: 0.85, ease: "power2.inOut" });
    }
  }, [resetTick, camera]);

  return (
    <>
      <color attach="background" args={[cfg.bg]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[-3.2, 4.5, 3.2]} intensity={cfg.keyIntensity} color={cfg.keyColor} />
      <directionalLight position={[3.6, 2.2, -2.5]} intensity={cfg.rimIntensity} color={cfg.rimColor} />

      <Environment resolution={128} frames={1} environmentIntensity={cfg.envIntensity}>
        <Lightformer form="rect" intensity={3.4} color="#ffffff" scale={[0.45, 5.5, 1]} position={[-3.2, 1.2, 1.8]} target={[0, 0.6, 0]} />
        <Lightformer form="rect" intensity={2.6} color="#fff2f6" scale={[0.45, 5.5, 1]} position={[3.2, 1.2, 1.8]} target={[0, 0.6, 0]} />
        <Lightformer form="rect" intensity={2.2} color={cfg.rimColor} scale={[4, 0.6, 1]} position={[0, 3.6, -1.8]} target={[0, 0.6, 0]} />
      </Environment>

      <Suspense fallback={null}>
        <PerfumeModel
          edition={edition}
          capRef={capRef}
          boxBaseRef={boxBaseRef}
          boxLidRef={boxLidRef}
        />
      </Suspense>

      <ContactShadows frames={1} resolution={256} position={[0, -0.02, 0]} opacity={0.42} scale={9} blur={2.4} far={3.5} color={cfg.shadowColor} />

      <OrbitControls
        ref={orbitRef}
        makeDefault
        target={[0, 0.62, 0]}
        enableDamping
        dampingFactor={0.06}
        enableZoom={false}
        enablePan={false}
        minDistance={2.2}
        maxDistance={8.0}
        maxPolarAngle={Math.PI * 0.54}
      />
    </>
  );
}

export function AtelierSection({ onPlayChime, onPlaySweep }) {
  const [edition, setEdition] = useState("silver");
  const [mood, setMood] = useState("alabaster");
  const [capOpen, setCapOpen] = useState(false);
  const [showPackaging, setShowPackaging] = useState(true);
  const [resetTick, setResetTick] = useState(0);
  const [stageRef, inView] = useInView("220px 0px");

  const isDark = mood !== "alabaster";

  return (
    <section
      id="atelier"
      className={`atelier ${isDark ? "atelier--dark" : "atelier--light"}`}
    >
      <div className="atelier__head">
        <div>
          <h2 className="atelier__heading">
            The 3D <em>Atelier</em>
          </h2>
          <p className="atelier__sub">
            Drag anywhere on the canvas to orbit 360° and test editions, studio
            lighting, and packaging live.
          </p>
        </div>
      </div>

      <div ref={stageRef} className="atelier__stage">
        <Canvas
          frameloop={inView ? "always" : "never"}
          dpr={[1, 1.5]}
          camera={{ position: [0, 1.05, 4.5], fov: 40, near: 0.1, far: 40 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <AtelierScene
            edition={edition}
            mood={mood}
            capOpen={capOpen}
            showPackaging={showPackaging}
            resetTick={resetTick}
          />
        </Canvas>
      </div>

      <div className="atelier__controls">
        <div className="ctrl-group">
          <span className="ctrl-label">Edition</span>
          {Object.entries(EDITION_PRESETS).map(([k, v]) => (
            <button
              key={k}
              type="button"
              className={`ctrl-btn ${edition === k ? "ctrl-btn--active" : ""}`}
              onClick={() => {
                setEdition(k);
                onPlayChime?.();
              }}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className="ctrl-group">
          <span className="ctrl-label">Studio</span>
          {Object.entries(STUDIO_MOODS).map(([k, v]) => (
            <button
              key={k}
              type="button"
              className={`ctrl-btn ${mood === k ? "ctrl-btn--active" : ""}`}
              onClick={() => {
                setMood(k);
                onPlaySweep?.();
              }}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className="ctrl-group">
          <button
            type="button"
            className={`ctrl-btn ${capOpen ? "ctrl-btn--active" : ""}`}
            onClick={() => {
              setCapOpen((c) => !c);
              onPlayChime?.();
            }}
          >
            <Sparkles size={13} />
            {capOpen ? "Close Cap" : "Open Cap"}
          </button>
          <button
            type="button"
            className={`ctrl-btn ${showPackaging ? "ctrl-btn--active" : ""}`}
            onClick={() => setShowPackaging((s) => !s)}
          >
            <Box size={13} />
            {showPackaging ? "Hide Box" : "Show Box"}
          </button>
          <button
            type="button"
            className="ctrl-btn"
            aria-label="Reset camera"
            onClick={() => setResetTick((t) => t + 1)}
          >
            <RotateCcw size={13} />
            Reset
          </button>
        </div>
      </div>
    </section>
  );
}
