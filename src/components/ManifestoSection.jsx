import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { scrollState } from "./SmoothScroll";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const MARQUEE_WORDS = [
  "VAITY",
  "DAME",
  "Eau de Parfume",
  "Heavy Crystal",
  "Contour Plum",
  "Damask Rose",
];

export function ManifestoSection() {
  const scopeRef = useRef(null);
  const trackRef = useRef(null);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) return;

      // Infinite seamless marquee reacting smoothly to Lenis scroll velocity
      const tween = gsap.to(trackRef.current, {
        xPercent: -50,
        duration: 28,
        ease: "none",
        repeat: -1,
      });

      const skewTo = gsap.quickTo(trackRef.current, "skewX", {
        duration: 0.4,
        ease: "power3.out",
      });

      const onTick = () => {
        const vel = scrollState.velocity;
        const clampedSkew = Math.max(-7, Math.min(7, vel * -0.18));
        skewTo(clampedSkew);
        const targetRate =
          (scrollState.direction || 1) * (1 + Math.min(2.4, Math.abs(vel) * 0.045));
        tween.timeScale(targetRate);
      };

      gsap.ticker.add(onTick);

      // Scroll-scrubbed word-by-word highlight on the monumental serif statement
      const split = SplitText.create(".manifesto__quote", { type: "words" });
      gsap.set(split.words, { opacity: 0.16 });
      gsap.to(split.words, {
        opacity: 1,
        stagger: 0.12,
        ease: "none",
        scrollTrigger: {
          trigger: ".manifesto__inner",
          start: "top 78%",
          end: "bottom 58%",
          scrub: 0.8,
        },
      });

      return () => {
        gsap.ticker.remove(onTick);
      };
    },
    { scope: scopeRef }
  );

  return (
    <section id="manifesto" ref={scopeRef} className="manifesto">
      <div className="marquee" aria-hidden="true">
        <div ref={trackRef} className="marquee__track">
          {[...MARQUEE_WORDS, ...MARQUEE_WORDS, ...MARQUEE_WORDS, ...MARQUEE_WORDS].map(
            (w, idx) => (
              <span key={idx} style={{ display: "inline-flex", alignItems: "center", gap: 48 }}>
                <span className="marquee__item">
                  {idx % 3 === 1 ? <em>{w}</em> : w}
                </span>
                <span className="marquee__sep" />
              </span>
            )
          )}
        </div>
      </div>

      <div className="manifesto__inner">
        <p className="manifesto__quote">
          Fragrance is <em>architecture you wear</em> — cold crystal pressed against
          warm skin, quiet plum dusk cut cleanly by damask rose.
        </p>

        <div className="manifesto__meta">
          <div>
            <span className="manifesto__stat-label">Concentration</span>
            <span className="manifesto__stat-value">Eau de Parfume · 22%</span>
          </div>
          <div>
            <span className="manifesto__stat-label">Vessel</span>
            <span className="manifesto__stat-value">Weighted Optical Flint Glass</span>
          </div>
          <div>
            <span className="manifesto__stat-label">Signature</span>
            <span className="manifesto__stat-value">Plum · Rose · Smoked Cedar</span>
          </div>
        </div>
      </div>
    </section>
  );
}
