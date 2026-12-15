"use client";

import { useLayoutEffect, useRef } from "react";
import { Github, Linkedin } from "lucide-react";
import { profile } from "../_lib/constants";

const links = [
  { key: "github", label: "GitHub profile", href: profile.github, icon: Github },
  { key: "linkedin", label: "LinkedIn profile", href: profile.linkedin, icon: Linkedin },
] as const;

export default function HeroSocialLinks() {
  const layerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const layer = layerRef.current;
    const copy = layer?.parentElement;
    if (!layer || !copy) return;

    const anchors = links.flatMap(({ key }) => {
      const glyph = copy.querySelector(`[data-hero-glyph="${key}"]`);
      const item = layer.querySelector<HTMLElement>(`[data-hero-link="${key}"]`);
      return glyph && item ? [{ glyph, item }] : [];
    });

    const measure = () => {
      const bounds = layer.getBoundingClientRect();
      for (const { glyph, item } of anchors) {
        const letter = glyph.getBoundingClientRect();
        item.style.setProperty("--hanger-left", `${letter.left + letter.width / 2 - bounds.left}px`);
        item.style.setProperty("--hanger-top", `${letter.top + letter.height * .88 - bounds.top}px`);
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(copy);
    for (const { glyph } of anchors) observer.observe(glyph);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="hero-social-links" ref={layerRef}>
      {links.map(({ key, label, href, icon: Icon }) => (
        <div className={`hero-hanger hero-hanger-${key}`} data-hero-link={key} key={key}>
          <a className="hero-social-link" href={href} aria-label={label}>
            <Icon size={18} aria-hidden="true" />
          </a>
        </div>
      ))}
    </div>
  );
}
