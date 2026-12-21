import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { SilkBackdropShader } from "./SilkBackdropShader";
import { asset } from "../utils/asset";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export function PackagingCraft() {
  const scopeRef = useRef(null);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) return;

      // Full-bleed color-block morph: Royal Contour Plum -> Damask Rose
      gsap.fromTo(
        scopeRef.current,
        { backgroundColor: "#2c143c" },
        {
          backgroundColor: "#c2296e",
          ease: "none",
          scrollTrigger: {
            trigger: scopeRef.current,
            start: "top 40%",
            end: "bottom 70%",
            scrub: 0.7,
          },
        }
      );

      gsap.to(".packaging__wave-bg", {
        yPercent: -16,
        ease: "none",
        scrollTrigger: {
          trigger: scopeRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      const split = SplitText.create(".packaging__heading", { type: "lines", mask: "lines" });
      gsap.from(split.lines, {
        yPercent: 108,
        duration: 0.95,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: ".packaging__content", start: "top 78%" },
      });
    },
    { scope: scopeRef }
  );

  return (
    <section id="packaging" ref={scopeRef} className="packaging">
      <SilkBackdropShader
        colorA="#2c143c"
        colorB="#5c1f50"
        accent="#e45a97"
        grain={0.02}
      />

      <div
        className="packaging__wave-bg"
        style={{ backgroundImage: `url(${asset("/media/purple_wave_pattern.webp")})` }}
        aria-hidden="true"
      />

      <div className="packaging__content">
        <div className="packaging__copy">
          <h2 className="packaging__heading">
            Contour Plum.
            <br />
            <em>Damask Rose.</em>
          </h2>
          <p className="packaging__body">
            Housed inside a deep-plum structural cradle embossed with topographic
            waves and cut cleanly on a diagonal V-axis. Above it slips the
            satin-magenta DAME outer sleeve with a ribbon pull loop engineered
            for a slow, theatrical reveal.
          </p>
          <div className="packaging__specs">
            <div>
              <span>Inner Cradle</span>
              <strong>Deep-Plum Contour Board</strong>
            </div>
            <div>
              <span>Outer Sleeve</span>
              <strong>Satin Damask Rose Wrap</strong>
            </div>
          </div>
        </div>

        <div className="packaging__plate">
          <img
            src={asset("/media/plate_06_packshot.webp")}
            alt="VAITY bottle flanked by plum V-cutout box and magenta DAME sleeve"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
