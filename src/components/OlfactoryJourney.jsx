import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { asset } from "../utils/asset";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const ACCORDS = [
  {
    phase: "Opening Accord",
    title: "Bergamot & Dark Cassis",
    body: "Cold-pressed Calabrian bergamot opens like light hitting beveled crystal, sharpened by crushed blackcurrant leaf.",
    spec: "First 15 Minutes",
    img: asset("/media/plate_01_floating.webp"),
  },
  {
    phase: "Fragrance Heart",
    title: "Damask Rose & Plum",
    body: "Velvety crimson rose absolute folds into macerated midnight plum — luminous, tactile, and unapologetically bold.",
    spec: "Hours 1 – 5",
    img: asset("/media/plate_03_pedestal.webp"),
  },
  {
    phase: "Mineral Base",
    title: "Smoked Cedar & Skin Musk",
    body: "Dry Atlas cedarwood and resinous ambergris settle close to warmth, echoing the weight of the flint-glass base.",
    spec: "Hours 5 – 10+",
    img: asset("/media/plate_02_base_macro.webp"),
  },
  {
    phase: "Extrait Trail",
    title: "Silver Aldehyde Veil",
    body: "A cool metallic shimmer lingers in the air after motion — restrained projection crafted for evening presence.",
    spec: "22% Concentration",
    img: asset("/media/plate_05_dual.webp"),
  },
];

export function OlfactoryJourney() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(".olfactory__title", {
          type: "lines",
          mask: "lines",
        });
        gsap.from(split.lines, {
          yPercent: 108,
          duration: 0.9,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
          },
        });
        return () => split.revert();
      });

      mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        const track = trackRef.current;
        if (!track) return;
        const getScrollDist = () => Math.max(0, track.scrollWidth - window.innerWidth);

        const horizTween = gsap.to(track, {
          x: () => -getScrollDist(),
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: () => `+=${getScrollDist()}`,
            pin: true,
            scrub: 0.9,
            invalidateOnRefresh: true,
          },
        });

        gsap.utils.toArray(".accord-panel__media img").forEach((img) => {
          gsap.fromTo(
            img,
            { scale: 1.09, xPercent: -3 },
            {
              scale: 1.09,
              xPercent: 3,
              ease: "none",
              scrollTrigger: {
                trigger: img,
                containerAnimation: horizTween,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            }
          );
        });
      });
      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section id="olfactory" ref={sectionRef} className="olfactory">
      <div ref={trackRef} className="olfactory__track">
        <div className="olfactory__intro">
          <p className="olfactory__kicker">Olfactory Architecture</p>
          <h2 className="olfactory__title">
            Four movements of <em>dark clarity</em>.
          </h2>
          <p className="olfactory__hint">Keep scrolling to travel across the accord timeline →</p>
        </div>

        {ACCORDS.map((item) => (
          <article key={item.title} className="accord-panel">
            <div className="accord-panel__media">
              <img src={item.img} alt={item.title} loading="lazy" />
            </div>
            <div className="accord-panel__copy">
              <span className="accord-panel__phase">{item.phase}</span>
              <h3 className="accord-panel__title">{item.title}</h3>
              <p className="accord-panel__body">{item.body}</p>
              <span className="accord-panel__spec">{item.spec}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
