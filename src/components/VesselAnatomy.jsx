import { useRef, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, ContactShadows } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PerfumeModel } from "./PerfumeModel";
import { useInView } from "../hooks/useInView";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SPECS = [
  {
    id: "base",
    title: "Weighted Optical Base",
    detail: "Thick beveled flint-glass base slab engineered to amplify refraction and ground the vessel in hand.",
    meta: "IOR 1.54 · 14 mm Wall",
  },
  {
    id: "tube",
    title: "Curved Capillary Dip Tube",
    detail: "Nearly invisible translucent draw tube curved gently to the back corner to dispense every final drop.",
    meta: "Medical-Grade Polymer",
  },
  {
    id: "atomizer",
    title: "Precision Chrome Atomizer",
    detail: "Mirror-finished silver collar and calibrated micro-mist nozzle concealed beneath the magnetic cap.",
    meta: "Fine-Mist Dispersion",
  },
  {
    id: "cap",
    title: "Pebbled Matte Charcoal Cap",
    detail: "Micro-textured tactile finish contrasting sharply against the cold mirror gloss of the glass walls.",
    meta: "Weighted Closure",
  },
];

function AnatomyStage({ activeIdx }) {
  const rigRef = useRef();
  const capRef = useRef();
  const boxBaseRef = useRef();
  const boxLidRef = useRef();

  useFrame((_, delta) => {
    if (boxBaseRef.current) boxBaseRef.current.visible = false;
    if (boxLidRef.current) boxLidRef.current.visible = false;
    if (!rigRef.current) return;

    const dt = Math.min(delta, 0.05);
    const rigAlpha = 1 - Math.exp(-5.5 * dt);
    const capAlpha = 1 - Math.exp(-7.0 * dt);

    const rotTargets = [0.22, -0.58, 0.35, -0.15];
    const yTargets = [-0.52, -0.58, -0.78, -0.68];
    const scaleTargets = [1.18, 1.24, 1.38, 1.25];

    rigRef.current.rotation.y += (rotTargets[activeIdx] - rigRef.current.rotation.y) * rigAlpha;
    rigRef.current.position.y += (yTargets[activeIdx] - rigRef.current.position.y) * rigAlpha;
    const sc = rigRef.current.scale.x + (scaleTargets[activeIdx] - rigRef.current.scale.x) * rigAlpha;
    rigRef.current.scale.setScalar(sc);

    if (capRef.current) {
      const capY = activeIdx === 2 ? 1.62 : 1.09;
      capRef.current.position.y += (capY - capRef.current.position.y) * capAlpha;
    }
  });

  return (
    <group ref={rigRef} position={[0, -0.55, 0]} scale={1.2}>
      <PerfumeModel
        edition="silver"
        capRef={capRef}
        boxBaseRef={boxBaseRef}
        boxLidRef={boxLidRef}
      />
    </group>
  );
}

export function VesselAnatomy() {
  const scopeRef = useRef(null);
  const [visRef, inView] = useInView("220px 0px");
  const [activeIdx, setActiveIdx] = useState(0);

  useGSAP(
    () => {
      const items = gsap.utils.toArray(".anatomy__row");
      items.forEach((el, idx) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 60%",
          end: "bottom 40%",
          onEnter: () => setActiveIdx(idx),
          onEnterBack: () => setActiveIdx(idx),
        });
      });
    },
    { scope: scopeRef }
  );

  return (
    <section id="anatomy" ref={scopeRef} className="anatomy">
      <div ref={visRef} className="anatomy__visual">
        <Canvas
          frameloop={inView ? "always" : "never"}
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.25, 3.6], fov: 36 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <color attach="background" args={["#0d0713"]} />
          <ambientLight intensity={0.34} />
          <directionalLight position={[-3, 4, 3]} intensity={2.4} color="#f4f7ff" />
          <directionalLight position={[3, 2, -2]} intensity={2.8} color="#c2296e" />
          <Environment resolution={128} frames={1} environmentIntensity={1.25}>
            <Lightformer form="rect" intensity={3.5} color="#ffffff" scale={[0.4, 6, 1]} position={[-3, 1, 2]} target={[0, 0.5, 0]} />
            <Lightformer form="rect" intensity={2.6} color="#fad2e3" scale={[0.4, 6, 1]} position={[3, 1, 2]} target={[0, 0.5, 0]} />
            <Lightformer form="rect" intensity={2.2} color="#c2296e" scale={[4, 0.6, 1]} position={[0, 3.5, -2]} target={[0, 0.5, 0]} />
          </Environment>
          <Suspense fallback={null}>
            <AnatomyStage activeIdx={activeIdx} />
          </Suspense>
          <ContactShadows frames={1} resolution={256} position={[0, -0.78, 0]} opacity={0.65} scale={6} blur={2.4} far={2.8} color="#040208" />
        </Canvas>
      </div>

      <div className="anatomy__list">
        <div className="anatomy__head">
          <h2 className="anatomy__heading">
            Vessel <em>Anatomy</em>
          </h2>
          <p className="anatomy__intro">
            Scroll through each engineered component to inspect the live 3D crystal vessel.
          </p>
        </div>

        {SPECS.map((s, idx) => (
          <div
            key={s.id}
            className={`anatomy__row ${activeIdx === idx ? "anatomy__row--active" : ""}`}
            onMouseEnter={() => setActiveIdx(idx)}
          >
            <div className="anatomy__row-top">
              <h3 className="anatomy__row-title">{s.title}</h3>
              <span className="anatomy__row-meta">{s.meta}</span>
            </div>
            <p className="anatomy__row-detail">{s.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
