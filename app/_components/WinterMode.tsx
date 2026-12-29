"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { Snowflake } from "lucide-react";
import { useTheme } from "next-themes";
import { snowfall } from "../_lib/snowfall";
import "../_styles/winter.css";

const preference = "winter-2027";

function isWinter() {
  const today = new Date();
  return today >= new Date(2026, 11, 1) && today < new Date(2027, 1, 1);
}

function onVisibilityChange(checkDate: () => void) {
  document.addEventListener("visibilitychange", checkDate);
  return () => document.removeEventListener("visibilitychange", checkDate);
}

export default function WinterMode() {
  const home = usePathname() === "/";
  const active = useSyncExternalStore(onVisibilityChange, isWinter, () => false);
  return home && active ? <WinterToggle /> : null;
}

function WinterSky() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (canvas.current) return snowfall(canvas.current, resolvedTheme === "dark");
  }, [resolvedTheme]);

  useEffect(() => {
    const cards = document.querySelectorAll(".fieldnotes article, .project-link");
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add("snow-settled");
        observer.unobserve(target);
      }
    });
    cards.forEach(card => observer.observe(card));
    return () => {
      observer.disconnect();
      cards.forEach(card => card.classList.remove("snow-settled"));
    };
  }, []);

  return <canvas className="winter-sky" ref={canvas} aria-hidden="true" />;
}

function WinterToggle() {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(preference) !== "off";
    } catch {
      return true;
    }
  });

  function toggle() {
    setEnabled(!enabled);
    try {
      localStorage.setItem(preference, enabled ? "off" : "on");
    } catch { /* Keep the in-memory setting. */ }
  }

  return (
    <>
      <button className="winter-toggle" type="button" aria-pressed={enabled}
        aria-label="Winter effects" title={enabled ? "Turn off winter effects" : "Turn on winter effects"}
        onClick={toggle}>
        <Snowflake size={17} aria-hidden="true" />
        <span>2027</span>
      </button>
      {enabled && createPortal(<WinterSky />, document.body)}
    </>
  );
}
