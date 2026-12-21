import { useRef, useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { OrbitControls, Float } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PerfumeModel } from "./PerfumeModel";
import { StudioEnvironment } from "./StudioEnvironment";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Experience({
  edition,
  lighting,
  capOpen,
  showPackaging,
  interactiveMode,
  resetSignal,
  onChapterChange,
}) {
  const { camera } = useThree();
  const stageRef = useRef();
  const bottleRef = useRef();
  const capRef = useRef();
  const boxBaseRef = useRef();
  const boxLidRef = useRef();
  const orbitRef = useRef();

  // Smooth manual Cap Open/Close animation
  useEffect(() => {
    if (!capRef.current) return;
    gsap.to(capRef.current.position, {
      y: capOpen ? 1.56 : 1.09,
      duration: 0.75,
      ease: "power3.inOut",
      overwrite: "auto",
    });
    gsap.to(capRef.current.rotation, {
      y: capOpen ? 0.32 : 0,
      duration: 0.75,
      ease: "power3.inOut",
      overwrite: "auto",
    });
  }, [capOpen]);

  // Packaging visibility toggle
  useEffect(() => {
    if (!boxBaseRef.current || !boxLidRef.current) return;
    const vis = showPackaging;
    boxBaseRef.current.visible = vis;
    boxLidRef.current.visible = vis;
  }, [showPackaging]);

  // Reset OrbitControls & camera when requested
  useEffect(() => {
    if (!resetSignal) return;
    gsap.to(camera.position, {
      x: 0,
      y: 1.05,
      z: 4.5,
      duration: 0.9,
      ease: "power2.inOut",
    });
    if (orbitRef.current) {
      gsap.to(orbitRef.current.target, {
        x: 0,
        y: 0.65,
        z: 0,
        duration: 0.9,
        ease: "power2.inOut",
      });
    }
  }, [resetSignal, camera]);

  // Subtle pointer parallax during Hero chapter
  useFrame((state) => {
    if (interactiveMode || !stageRef.current) return;
    const targetRotY = state.pointer.x * 0.08;
    const targetRotX = -state.pointer.y * 0.04;
    stageRef.current.rotation.y += (targetRotY - stageRef.current.rotation.y) * 0.05;
    stageRef.current.rotation.x += (targetRotX - stageRef.current.rotation.x) * 0.05;
  });

  // 5-Chapter GSAP ScrollTrigger Storyboard Choreography
  useGSAP(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const bottle = bottleRef.current;
    const cap = capRef.current;
    const boxBase = boxBaseRef.current;
    const boxLid = boxLidRef.current;
    if (!bottle || !cap || !boxBase || !boxLid) return;

    // Initial rest poses
    bottle.position.set(0.35, 0.08, 0);
    bottle.rotation.set(0.06, -0.22, -0.1);
    boxBase.position.set(-4.5, 0, -0.8);
    boxLid.position.set(4.5, 0, -0.8);
    boxBase.visible = showPackaging;
    boxLid.visible = showPackaging;

    camera.position.set(0, 0.85, 4.2);
    camera.lookAt(0, 0.65, 0);

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-story",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.1,
        onUpdate: (self) => {
          const p = self.progress;
          const idx = p < 0.2 ? 0 : p < 0.45 ? 1 : p < 0.7 ? 2 : p < 0.88 ? 3 : 4;
          onChapterChange?.(idx);
        },
      },
    });

    // Ch 1 -> Ch 2 (0% - 45%): Crystal & Liquid 3/4 Orbit
    tl.to(camera.position, { x: 1.45, y: 0.78, z: 2.65, duration: 2.2, ease: "power1.inOut" }, 0)
      .to(bottle.position, { x: -0.25, y: 0.02, z: 0.1, duration: 2.2, ease: "power1.inOut" }, 0)
      .to(bottle.rotation, { x: 0.02, y: 0.52, z: 0.04, duration: 2.2, ease: "power1.inOut" }, 0);

    // Ch 3 (45% - 70%): Cap-Off Chrome Atomizer Reveal
    tl.to(camera.position, { x: -0.65, y: 1.38, z: 2.15, duration: 2.2, ease: "power2.inOut" }, 2.2)
      .to(bottle.position, { x: 0.2, y: -0.18, z: 0, duration: 2.2, ease: "power2.inOut" }, 2.2)
      .to(bottle.rotation, { x: 0.1, y: -0.28, z: -0.14, duration: 2.2, ease: "power2.inOut" }, 2.2)
      .to(cap.position, { y: 1.62, duration: 1.8, ease: "power3.out" }, 2.4)
      .to(cap.rotation, { y: 0.35, duration: 1.8, ease: "power3.out" }, 2.4);

    // Ch 4 (70% - 88%): Cap Reseats + Box & Lid Packaging Reveal
    tl.to(cap.position, { y: 1.09, duration: 1.2, ease: "power2.inOut" }, 4.4)
      .to(cap.rotation, { y: 0, duration: 1.2, ease: "power2.inOut" }, 4.4)
      .to(camera.position, { x: 0, y: 1.02, z: 4.85, duration: 1.8, ease: "power2.inOut" }, 4.5)
      .to(bottle.position, { x: 0, y: 0, z: 0.25, duration: 1.8, ease: "power2.inOut" }, 4.5)
      .to(bottle.rotation, { x: 0, y: 0, z: 0, duration: 1.8, ease: "power2.inOut" }, 4.5)
      .to(boxBase.position, { x: -1.18, y: 0, z: -0.65, duration: 1.6, ease: "power3.out" }, 4.7)
      .to(boxBase.rotation, { y: 0.36, duration: 1.6, ease: "power3.out" }, 4.7)
      .to(boxLid.position, { x: 1.18, y: 0, z: -0.65, duration: 1.6, ease: "power3.out" }, 4.7)
      .to(boxLid.rotation, { y: -0.36, duration: 1.6, ease: "power3.out" }, 4.7);

    // Ch 5 (88% - 100%): Settle into Interactive Configurator Hero
    tl.to(camera.position, { x: 0, y: 1.05, z: 4.5, duration: 1.1, ease: "power2.out" }, 6.3);
  }, []);

  return (
    <>
      <StudioEnvironment lighting={lighting} />

      <group ref={stageRef}>
        <Float
          speed={interactiveMode ? 0 : 1.6}
          rotationIntensity={interactiveMode ? 0 : 0.08}
          floatIntensity={interactiveMode ? 0 : 0.14}
        >
          <PerfumeModel
            edition={edition}
            bottleRef={bottleRef}
            capRef={capRef}
            boxBaseRef={boxBaseRef}
            boxLidRef={boxLidRef}
          />
        </Float>
      </group>

      {interactiveMode && (
        <OrbitControls
          ref={orbitRef}
          makeDefault
          target={[0, 0.65, 0]}
          enableDamping
          dampingFactor={0.06}
          minDistance={2.0}
          maxDistance={8.5}
          maxPolarAngle={Math.PI * 0.54}
        />
      )}
    </>
  );
}
