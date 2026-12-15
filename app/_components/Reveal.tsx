"use client";

import { useEffect, useRef } from "react";

export default function Reveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = ref.current;
    if (!section || !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      section.classList.add("reveal-in");
      observer.disconnect();
    }, { rootMargin: "0px 0px -40px" });

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref}>{children}</div>;
}
