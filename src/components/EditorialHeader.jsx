import { useLenis } from "lenis/react";
import { Magnetic } from "./Magnetic";

const LINKS = [
  { id: "screening", label: "Films" },
  { id: "olfactory", label: "Notes" },
  { id: "anatomy", label: "Anatomy" },
  { id: "lookbook", label: "Lookbook" },
  { id: "atelier", label: "Atelier" },
];

export function EditorialHeader({ theme = "light", soundEnabled, onToggleSound }) {
  const lenis = useLenis();

  const jump = (e, id) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.15 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className={`site-header site-header--${theme}`}>
      <a href="#hero" className="site-header__brand" onClick={(e) => jump(e, "hero")}>
        VAITY
      </a>

      <nav className="site-header__nav" aria-label="Primary Navigation">
        {LINKS.map((l) => (
          <a
            key={l.id}
            href={`#${l.id}`}
            className="site-header__link"
            onClick={(e) => jump(e, l.id)}
          >
            {l.label}
          </a>
        ))}
      </nav>

      <Magnetic strength={0.28}>
        <button type="button" className="site-header__action" onClick={onToggleSound}>
          {soundEnabled ? "Sound On" : "Sound Off"}
        </button>
      </Magnetic>
    </header>
  );
}
