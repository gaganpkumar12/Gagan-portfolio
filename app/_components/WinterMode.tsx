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
  const active = useSyncExternalStore(onVisibilityChange, isWinter, () => false);
  return active ? <WinterToggle /> : null;
}

function WinterSky() {
  const pathname = usePathname();
  const canvas = useRef<HTMLCanvasElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (canvas.current && layer.current) {
      return snowfall(canvas.current, layer.current, resolvedTheme === "dark");
    }
  }, [resolvedTheme, pathname]);

  return (
    <>
      <canvas className="winter-sky" ref={canvas} aria-hidden="true" />
      <div className="winter-powder" ref={layer} aria-hidden="true" />
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="winter-powder-fill" x2="0" y2="1">
            <stop stopColor="#fff" />
            <stop offset=".52" stopColor="#f8fcff" />
            <stop offset="1" stopColor="#b6dcf6" />
          </linearGradient>
        </defs>
      </svg>
    </>
  );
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
