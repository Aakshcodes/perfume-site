import { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";
import { useInView } from "../hooks/useInView";
import { asset } from "../utils/asset";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

function CinemaPlayer({ src, poster, label, ratioClass }) {
  const videoRef = useRef(null);
  const progressBarRef = useRef(null);
  const [wrapRef, inView] = useInView("120px 0px");
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);

  // Auto-pause off-screen 1080p videos to keep scroll decoding at zero
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (inView && playing) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [inView, playing]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  return (
    <figure ref={wrapRef} className={`cinema-frame ${ratioClass}`}>
      <div className="cinema-frame__clip">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          loop
          muted
          playsInline
          preload="metadata"
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration && progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
            }
          }}
        />
      </div>

      <figcaption className="cinema-frame__bar">
        <span className="cinema-frame__label">{label}</span>
        <div className="cinema-frame__controls">
          <button
            type="button"
            className="cinema-btn"
            aria-label={playing ? "Pause film" : "Play film"}
            onClick={togglePlay}
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
          </button>
          <button
            type="button"
            className="cinema-btn"
            aria-label={muted ? "Unmute film" : "Mute film"}
            onClick={toggleMute}
          >
            {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>
        </div>
      </figcaption>
      <div className="cinema-progress">
        <div ref={progressBarRef} className="cinema-progress__fill" />
      </div>
    </figure>
  );
}

export function ScreeningRoom() {
  const scopeRef = useRef(null);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) return;

      const split = SplitText.create(".screening__heading", { type: "lines", mask: "lines" });
      gsap.from(split.lines, {
        yPercent: 108,
        duration: 0.9,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: ".screening__head", start: "top 80%" },
      });

      gsap.from(".cinema-frame__clip", {
        clipPath: "inset(100% 0% 0% 0%)",
        duration: 1.15,
        stagger: 0.18,
        ease: "power4.inOut",
        scrollTrigger: { trigger: ".screening__grid", start: "top 78%" },
      });
    },
    { scope: scopeRef }
  );

  return (
    <section id="screening" ref={scopeRef} className="screening">
      <div className="screening__head">
        <h2 className="screening__heading">
          Campaign <em>Films</em>
        </h2>
        <p className="screening__sub">
          Directed in Blender 3.5.1 — paired with custom spatial sound design
          and ray-traced crystal lighting.
        </p>
      </div>

      <div className="screening__grid">
        <CinemaPlayer
          src={asset("/media/campaign_16x9.mp4")}
          poster={asset("/media/plate_03_pedestal.webp")}
          label="Director's Cut · 16:9 · 15s (Custom Luxury SFX)"
          ratioClass="cinema-frame--wide"
        />
        <CinemaPlayer
          src={asset("/media/campaign_9x16.mp4")}
          poster={asset("/media/plate_01_floating.webp")}
          label="Cycles Optical Reel · 9:16 · 6.8s"
          ratioClass="cinema-frame--tall"
        />
      </div>
    </section>
  );
}
