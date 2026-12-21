import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function Preloader({ onComplete }) {
  const wrapRef = useRef(null);
  const barRef = useRef(null);
  const wordRef = useRef(null);
  const [hidden, setHidden] = useState(false);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) {
        setHidden(true);
        onComplete?.();
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          setHidden(true);
          onComplete?.();
        },
      });

      tl.to(barRef.current, {
        scaleX: 1,
        duration: 1.05,
        ease: "power3.inOut",
      })
        .to(
          wordRef.current,
          {
            y: -26,
            opacity: 0,
            duration: 0.45,
            ease: "power2.in",
          },
          "-=0.18"
        )
        .to(
          wrapRef.current,
          {
            clipPath: "inset(0% 0% 100% 0%)",
            duration: 0.78,
            ease: "power4.inOut",
          },
          "-=0.2"
        );
    },
    { scope: wrapRef }
  );

  if (hidden) return null;

  return (
    <div ref={wrapRef} className="preloader" aria-hidden="true">
      <div ref={wordRef} className="preloader__word">
        VAITY <em>Dame</em>
      </div>
      <div className="preloader__track">
        <div ref={barRef} className="preloader__bar" />
      </div>
    </div>
  );
}
