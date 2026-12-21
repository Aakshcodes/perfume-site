import { useState, useEffect, useRef } from "react";

/**
 * Lightweight IntersectionObserver hook to gate off-screen WebGL canvases
 * and video decoding for silky 60 fps scrolling.
 */
export function useInView(rootMargin = "220px 0px") {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin, threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return [ref, inView];
}
