import { useState, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { asset } from "./utils/asset";
import { SmoothScroll } from "./components/SmoothScroll";
import { Preloader } from "./components/Preloader";
import { EditorialHeader } from "./components/EditorialHeader";
import { HeroSection } from "./components/HeroSection";
import { ManifestoSection } from "./components/ManifestoSection";
import { ScreeningRoom } from "./components/ScreeningRoom";
import { OlfactoryJourney } from "./components/OlfactoryJourney";
import { VesselAnatomy } from "./components/VesselAnatomy";
import { PackagingCraft } from "./components/PackagingCraft";
import { ScentLedger } from "./components/ScentLedger";
import { LookbookGallery } from "./components/LookbookGallery";
import { AtelierSection } from "./components/AtelierSection";
import { HouseFooter } from "./components/HouseFooter";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SECTION_THEMES = [
  { id: "hero", theme: "light" },
  { id: "manifesto", theme: "dark" },
  { id: "screening", theme: "dark" },
  { id: "olfactory", theme: "light" },
  { id: "anatomy", theme: "dark" },
  { id: "packaging", theme: "dark" },
  { id: "ledger", theme: "light" },
  { id: "lookbook", theme: "dark" },
  { id: "atelier", theme: "light" },
];

export default function App() {
  const [ready, setReady] = useState(false);
  const [headerTheme, setHeaderTheme] = useState("light");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const pageRef = useRef(null);
  const chimeRef = useRef(null);
  const sweepRef = useRef(null);

  const playSound = (ref) => {
    if (!soundEnabled || !ref.current) return;
    ref.current.currentTime = 0;
    ref.current.play().catch(() => {});
  };

  useGSAP(
    () => {
      SECTION_THEMES.forEach(({ id, theme }) => {
        const el = document.getElementById(id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 64px",
          end: "bottom 64px",
          onEnter: () => setHeaderTheme(theme),
          onEnterBack: () => setHeaderTheme(theme),
        });
      });

      if (ready) {
        ScrollTrigger.refresh();
      }
    },
    { scope: pageRef, dependencies: [ready] }
  );

  return (
    <SmoothScroll>
      <div ref={pageRef}>
        <audio ref={chimeRef} src={asset("/audio/cap_chime.mp3")} preload="auto" />
        <audio ref={sweepRef} src={asset("/audio/sweep_air.mp3")} preload="auto" />

        <Preloader onComplete={() => setReady(true)} />

        <EditorialHeader
          theme={headerTheme}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((s) => !s)}
        />

        <main>
          <HeroSection ready={ready} />
          <ManifestoSection />
          <ScreeningRoom />
          <OlfactoryJourney />
          <VesselAnatomy />
          <PackagingCraft />
          <ScentLedger />
          <LookbookGallery />
          <AtelierSection
            onPlayChime={() => playSound(chimeRef)}
            onPlaySweep={() => playSound(sweepRef)}
          />
        </main>

        <HouseFooter />
      </div>
    </SmoothScroll>
  );
}
