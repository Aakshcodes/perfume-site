import { useState, useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { X } from "lucide-react";
import { asset } from "../utils/asset";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const PLATES = [
  { src: asset("/media/plate_01_floating.webp"), caption: "Floating Hero · Slate Blue Gobo Study" },
  { src: asset("/media/plate_02_base_macro.webp"), caption: "Optical Flint Base · Macro Refraction" },
  { src: asset("/media/plate_03_pedestal.webp"), caption: "Architectural Pedestal · Daylight Study" },
  { src: asset("/media/plate_04_atomizer.webp"), caption: "Machined Chrome Atomizer · Cap Release" },
  { src: asset("/media/plate_05_dual.webp"), caption: "Dual Vessel Choreography" },
  { src: asset("/media/plate_06_packshot.webp"), caption: "Complete Presentation Packshot" },
];

export function LookbookGallery() {
  const scopeRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const lenis = useLenis();

  // Pause Lenis background scroll while lightbox is open & support Escape key
  useEffect(() => {
    if (!selected) {
      lenis?.start();
      return;
    }
    lenis?.stop();
    const onKey = (e) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lenis?.start();
    };
  }, [selected, lenis]);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) return;

      const split = SplitText.create(".lookbook__heading", { type: "lines", mask: "lines" });
      gsap.from(split.lines, {
        yPercent: 108,
        duration: 0.9,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: scopeRef.current,
          start: "top 80%",
        },
      });

      gsap.utils.toArray(".lookbook__item").forEach((el, idx) => {
        gsap.fromTo(
          el,
          { y: idx % 2 === 0 ? 48 : -24 },
          {
            y: idx % 2 === 0 ? -36 : 36,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );

        const img = el.querySelector("img");
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.09, yPercent: -4 },
            {
              scale: 1.09,
              yPercent: 4,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }
      });
    },
    { scope: scopeRef }
  );

  return (
    <section id="lookbook" ref={scopeRef} className="lookbook">
      <div className="lookbook__head">
        <h2 className="lookbook__heading">
          Cycles <em>Lookbook</em>
        </h2>
        <p className="lookbook__sub">
          Ray-traced stills rendered directly from the production Blender 3.5.1 scene.
          Select any plate to inspect full frame.
        </p>
      </div>

      <div className="lookbook__grid">
        {PLATES.map((p) => (
          <figure key={p.src} className="lookbook__item">
            <button
              type="button"
              className="lookbook__btn"
              onClick={() => setSelected(p)}
              aria-label={`Open ${p.caption}`}
            >
              <img src={p.src} alt={p.caption} loading="lazy" />
            </button>
            <figcaption className="lookbook__cap">{p.caption}</figcaption>
          </figure>
        ))}
      </div>

      {selected && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selected.caption}
          onClick={() => setSelected(null)}
        >
          <button
            type="button"
            className="lightbox__close"
            aria-label="Close lightbox"
            onClick={() => setSelected(null)}
          >
            <X size={20} />
          </button>
          <div className="lightbox__inner" onClick={(e) => e.stopPropagation()}>
            <img src={selected.src} alt={selected.caption} />
            <p>{selected.caption}</p>
          </div>
        </div>
      )}
    </section>
  );
}
