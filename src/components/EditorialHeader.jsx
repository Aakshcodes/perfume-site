import { useState, useEffect } from "react";
import { useLenis } from "lenis/react";
import { Menu, X } from "lucide-react";
import { Magnetic } from "./Magnetic";

const LINKS = [
  { id: "screening", label: "Films" },
  { id: "olfactory", label: "Notes" },
  { id: "anatomy", label: "Anatomy" },
  { id: "packaging", label: "Craft" },
  { id: "lookbook", label: "Lookbook" },
  { id: "atelier", label: "Atelier" },
];

export function EditorialHeader({ theme = "light", soundEnabled, onToggleSound }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const lenis = useLenis();

  useEffect(() => {
    if (!menuOpen) {
      lenis?.start();
      return;
    }
    lenis?.stop();
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lenis?.start();
    };
  }, [menuOpen, lenis]);

  const jump = (e, id) => {
    e.preventDefault();
    setMenuOpen(false);
    const target = document.getElementById(id);
    if (!target) return;
    if (lenis) {
      lenis.start();
      lenis.scrollTo(target, { offset: -64, duration: 1.1 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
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

        <div className="site-header__right">
          <Magnetic strength={0.28}>
            <button type="button" className="site-header__action" onClick={onToggleSound}>
              {soundEnabled ? "Sound On" : "Sound Off"}
            </button>
          </Magnetic>

          <button
            type="button"
            className="site-header__menu-btn"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div
          className={`mobile-drawer mobile-drawer--${theme}`}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <nav className="mobile-drawer__nav">
            {LINKS.map((l, idx) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                className="mobile-drawer__link"
                onClick={(e) => jump(e, l.id)}
              >
                <span className="mobile-drawer__num">0{idx + 1}</span>
                <span>{l.label}</span>
              </a>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}
