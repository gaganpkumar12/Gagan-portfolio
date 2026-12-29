"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { profile } from "../_lib/constants";
import ThemeToggle from "./ThemeToggle";
import WinterMode from "./WinterMode";

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const bar = header.current;
    if (!bar) return;
    bar.classList.remove("header-hidden");
    let lastY = window.scrollY;
    let travel = 0;
    const scroll = () => {
      // Ignore elastic overscroll and accumulate small deltas in one direction.
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.max(0, Math.min(window.scrollY, maxY));
      const delta = y - lastY;
      lastY = y;
      bar.classList.toggle("header-scrolled", y > 12);
      if (open) return;
      if (delta * travel < 0) travel = 0;
      travel += delta;
      if (y <= bar.offsetHeight || travel < -8) {
        bar.classList.remove("header-hidden");
      } else if (travel > 18) {
        bar.classList.add("header-hidden");
      }
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, [open, pathname]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const dismiss = (event: Event) => {
      const target = event.target as Node;
      if (!menu.current?.contains(target) && !nav.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss, options);
    document.addEventListener("focusin", dismiss, options);
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        setOpen(false);
        menu.current?.focus();
      }
    }, options);
    return () => controller.abort();
  }, [open]);

  return (
    <header className="site-header" ref={header}
      onFocusCapture={event => event.currentTarget.classList.remove("header-hidden")}>
      <div className="site-shell header-inner">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">GP<span>.</span></span>
          <span className="brand-name">{profile.name}</span>
        </Link>
        <button className="nav-toggle" ref={menu} type="button" aria-label="Navigation menu"
          aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
        <nav className="site-nav" ref={nav} id="site-nav" aria-label="Main navigation" onClick={() => setOpen(false)}>
          <Link href="/#about">Toolkit</Link>
          <Link href="/#experience">Experience</Link>
          <Link href="/#work">Work</Link>
          <Link href="/#contact">Contact</Link>
        </nav>
        <div className="header-actions">
          <WinterMode />
          <ThemeToggle />
          <a className="header-resume" href={profile.resume}>Résumé <ArrowUpRight size={15} /></a>
        </div>
      </div>
    </header>
  );
}
