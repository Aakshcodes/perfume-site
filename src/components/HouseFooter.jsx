import { useLenis } from "lenis/react";
import { ArrowUp } from "lucide-react";
import { Magnetic } from "./Magnetic";

export function HouseFooter() {
  const lenis = useLenis();

  const scrollTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.4 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="house-footer">
      <div className="house-footer__top">
        <div className="house-footer__col">
          <span className="house-footer__label">Chapters</span>
          <a href="#hero">Hero</a>
          <a href="#screening">Campaign Films</a>
          <a href="#olfactory">Olfactory Journey</a>
          <a href="#anatomy">Vessel Anatomy</a>
          <a href="#atelier">3D Atelier</a>
        </div>

        <div className="house-footer__col">
          <span className="house-footer__label">Direction &amp; Craft</span>
          <p>3D Product &amp; Web Experience by aakash</p>
          <p>Blender 3.5.1 · Cycles · Three.js · GSAP · Lenis</p>
        </div>

        <Magnetic strength={0.28}>
          <button type="button" className="house-footer__top-btn" onClick={scrollTop}>
            <ArrowUp size={15} />
            Back to top
          </button>
        </Magnetic>
      </div>

      <div className="house-footer__wordmark" aria-hidden="true">
        VAITY <em>Dame</em>
      </div>
    </footer>
  );
}
