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

      // Infinite seamless marquee with wrap() so UP and DOWN scroll never stall at 0
      const track = trackRef.current;
      const setX = gsap.quickSetter(track, "xPercent");
      const wrap = gsap.utils.wrap(-50, 0);
      const skewTo = gsap.quickTo(track, "skewX", {
        duration: 0.42,
        ease: "power3.out",
      });

      let pos = 0;
      let smoothVel = 0;
      const baseSpeed = 1.85; // % per second

      const onTick = (_, deltaMs) => {
        const dt = Math.min(deltaMs / 1000, 0.05);
        const rawVel = scrollState.velocity;
        smoothVel += (rawVel - smoothVel) * (1 - Math.exp(-6.0 * dt));

        // Drive direction & velocity cleanly without ever hitting a boundary
        const dir = smoothVel < -0.5 ? -1 : 1;
        const speed = baseSpeed + Math.min(14, Math.abs(smoothVel) * 0.28);
        pos = wrap(pos - dir * speed * dt);
        setX(pos);

        const clampedSkew = Math.max(-6, Math.min(6, smoothVel * -0.14));
        skewTo(clampedSkew);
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
