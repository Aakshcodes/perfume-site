import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

// Zero-rerender shared scroll state read by GLSL shaders & velocity marquees
export const scrollState = {
  velocity: 0,
  direction: 1,
};

// Module-level options so React re-renders never recreate the Lenis instance
const LENIS_OPTIONS = {
  autoRaf: false,
  lerp: 0.085,
  wheelMultiplier: 0.95,
  touchMultiplier: 1.0,
  smoothWheel: true,
  syncTouch: false,
  anchors: { offset: -64 },
  respectReducedMotion: true,
};

function ScrollTriggerSync() {
  useLenis((lenis) => {
    scrollState.velocity = lenis.velocity;
    scrollState.direction = lenis.direction || 1;
    ScrollTrigger.update();
  });
  return null;
}

export function SmoothScroll({ children }) {
  const lenisRef = useRef(null);

  useEffect(() => {
    function update(time) {
      // GSAP ticker gives seconds; Lenis expects milliseconds
      lenisRef.current?.lenis?.raf(time * 1000);
    }

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      gsap.ticker.remove(update);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  return (
    <ReactLenis root ref={lenisRef} options={LENIS_OPTIONS}>
      <ScrollTriggerSync />
      {children}
    </ReactLenis>
  );
}
