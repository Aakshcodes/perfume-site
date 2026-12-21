import { useState, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const PROFILES = {
  evening: {
    label: "Evening",
    note: "Full warmth on pulse points — balanced trail through late night.",
    metrics: [
      { label: "Sillage", val: 84, caption: "Strong Arm's Length" },
      { label: "Longevity", val: 92, caption: "9 – 11 Hours on Skin" },
      { label: "Projection", val: 78, caption: "Velvet First 3 Hours" },
      { label: "Concentration", val: 88, caption: "22% Eau de Parfume" },
    ],
  },
  day: {
    label: "Daylight",
    note: "Bright bergamot and cold crystal lift take center stage.",
    metrics: [
      { label: "Sillage", val: 68, caption: "Refined Personal Aura" },
      { label: "Longevity", val: 82, caption: "7 – 9 Hours on Skin" },
      { label: "Projection", val: 62, caption: "Crisp & Controlled" },
      { label: "Concentration", val: 88, caption: "22% Eau de Parfume" },
    ],
  },
  winter: {
    label: "Cold Air",
    note: "Smoked cedar and plum deepen noticeably beneath wool and silk.",
    metrics: [
      { label: "Sillage", val: 90, caption: "Rich Envelope" },
      { label: "Longevity", val: 96, caption: "12+ Hours on Fabric" },
      { label: "Projection", val: 85, caption: "Commanding Opening" },
      { label: "Concentration", val: 88, caption: "22% Eau de Parfume" },
    ],
  },
};

export function ScentLedger() {
  const [profile, setProfile] = useState("evening");
  const scopeRef = useRef(null);
  const current = PROFILES[profile];

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) return;
      const split = SplitText.create(".ledger__heading", { type: "lines", mask: "lines" });
      gsap.from(split.lines, {
        yPercent: 108,
        duration: 0.85,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: scopeRef.current,
          start: "top 82%",
        },
      });
    },
    { scope: scopeRef }
  );

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) return;
      gsap.fromTo(
        ".ledger__fill",
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.75,
          stagger: 0.08,
          ease: "power3.out",
          overwrite: "auto",
          scrollTrigger: {
            trigger: ".ledger__rows",
            start: "top 86%",
            once: true,
          },
        }
      );
    },
    { scope: scopeRef, dependencies: [profile] }
  );

  return (
    <section id="ledger" ref={scopeRef} className="ledger">
      <div className="ledger__header">
        <div>
          <h2 className="ledger__heading">
            Performance <em>Ledger</em>
          </h2>
          <p className="ledger__note">{current.note}</p>
        </div>

        <div className="ledger__tabs" role="tablist" aria-label="Wear Profile">
          {Object.entries(PROFILES).map(([key, cfg]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={profile === key}
              className={`ledger__tab ${profile === key ? "ledger__tab--active" : ""}`}
              onClick={() => setProfile(key)}
            >
              {cfg.label}
            </button>
          ))}
        </div>
      </div>

      <div className="ledger__rows">
        {current.metrics.map((m) => (
          <div key={m.label} className="ledger__row">
            <span className="ledger__label">{m.label}</span>
            <div className="ledger__bar-wrap">
              <div className="ledger__bar">
                <div
                  className="ledger__fill"
                  style={{ width: `${m.val}%` }}
                />
              </div>
            </div>
            <span className="ledger__caption">{m.caption}</span>
            <span className="ledger__num">{m.val}%</span>
          </div>
        ))}
      </div>
    </section>
  );
}
