import { useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { HeroBottleCanvas } from "./HeroBottleCanvas";
import { SilkBackdropShader } from "./SilkBackdropShader";
import { Magnetic } from "./Magnetic";

gsap.registerPlugin(SplitText, useGSAP);

export function HeroSection({ ready }) {
  const scopeRef = useRef(null);

  useGSAP(
    () => {
      if (!ready) return;
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) return;

      const splitMain = SplitText.create(".hero__display-main", {
        type: "chars",
        mask: "chars",
      });
      const splitSub = SplitText.create(".hero__display--italic", {
        type: "chars",
        mask: "chars",
      });

      gsap.from(splitMain.chars, {
        yPercent: 115,
        duration: 1.05,
        stagger: 0.045,
        ease: "power4.out",
      });

      gsap.from(splitSub.chars, {
        yPercent: 115,
        duration: 0.95,
        stagger: 0.05,
        delay: 0.16,
        ease: "power4.out",
      });

      gsap.from(".hero__bottom-grid > *", {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        delay: 0.45,
        ease: "power3.out",
      });
    },
    { scope: scopeRef, dependencies: [ready] }
  );

  return (
    <section id="hero" ref={scopeRef} className="hero">
      <SilkBackdropShader
        colorA="#eae7e1"
        colorB="#d8d1c9"
        accent="#c2296e"
        grain={0.016}
      />

      <div className="hero__masthead">
        <h1 className="hero__display hero__display-main">VAITY</h1>
        <p className="hero__display hero__display--italic">Dame</p>
      </div>

      <HeroBottleCanvas />

      <div className="hero__bottom-grid">
        <p className="hero__lede">
          Eau de Parfume sculpted in heavy optical crystal, framed inside a
          contour-textured plum vessel and satin damask-rose sleeve.
        </p>

        <Magnetic strength={0.26}>
          <a href="#manifesto" className="hero__scroll-cta">
            Scroll to explore
          </a>
        </Magnetic>

        <p className="hero__edition">
          Extrait Architecture
          <br />
          Edition I · 100 ml
        </p>
      </div>
    </section>
  );
}
