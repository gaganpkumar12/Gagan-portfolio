"use client";

import { useLayoutEffect, useRef } from "react";
import { Github, Linkedin } from "lucide-react";
import { profile } from "../_lib/constants";

const links = [
  { key: "github", label: "GitHub profile", href: profile.github, icon: Github },
  { key: "linkedin", label: "LinkedIn profile", href: profile.linkedin, icon: Linkedin },
] as const;

const maxAngle = 9;

function clampAngle(value: number) {
  return Math.max(-maxAngle, Math.min(maxAngle, value));
}

export default function HeroSocialLinks() {
  const layerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const layer = layerRef.current;
    const copy = layer?.parentElement;
    if (!layer || !copy) return;

    const anchors = links.flatMap(({ key }, index) => {
      const glyph = copy.querySelector(`[data-hero-glyph="${key}"]`);
      const item = layer.querySelector<HTMLElement>(`[data-hero-link="${key}"]`);
      const link = item?.querySelector("a");
      return glyph && item && link ? [{
        glyph, item, link, direction: index === 0 ? 1 : -.8,
        x: 0, y: 0, reach: 0, angle: 0, target: 0, velocity: 0, hovered: false, focused: false,
      }] : [];
    });

    const measure = () => {
      const bounds = layer.getBoundingClientRect();
      for (const anchor of anchors) {
        const letter = anchor.glyph.getBoundingClientRect();
        const x = letter.left + letter.width / 2;
        const y = letter.top + letter.height * .88;
        anchor.item.style.setProperty("--hanger-left", `${x - bounds.left}px`);
        anchor.item.style.setProperty("--hanger-top", `${y - bounds.top}px`);
        const length = anchor.item.offsetHeight;
        anchor.x = x + window.scrollX;
        anchor.y = y + window.scrollY + length * .5;
        anchor.reach = Math.min(265, length + 110);
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(copy);
    for (const { glyph } of anchors) observer.observe(glyph);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const events = new AbortController();
    const listenerOptions = { passive: true, signal: events.signal };
    let visible = true;
    let frame = 0;
    let lastFrame = 0;
    let lastScroll = window.scrollY;

    function schedule() {
      if (!frame && visible && !reducedMotion.matches) frame = window.requestAnimationFrame(animate);
    }

    function animate(time: number) {
      frame = 0;
      const step = lastFrame ? Math.min((time - lastFrame) / 1000, .032) : 1 / 60;
      let moving = false;
      lastFrame = time;

      for (const anchor of anchors) {
        if (anchor.hovered || anchor.focused) continue;

        // Spring force pulls toward the pointer's target angle. Damping settles the swing.
        anchor.velocity += ((anchor.target - anchor.angle) * 105 - anchor.velocity * 11) * step;
        anchor.angle = clampAngle(anchor.angle + anchor.velocity * step);
        if (Math.abs(anchor.angle - anchor.target) < .025 && Math.abs(anchor.velocity) < .12) {
          anchor.angle = anchor.target;
          anchor.velocity = 0;
        } else {
          moving = true;
        }
        anchor.item.style.setProperty("--hanger-angle", `${anchor.angle}deg`);
      }

      if (moving) schedule();
      else lastFrame = 0;
    }

    function reset() {
      window.cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
      lastScroll = window.scrollY;
      for (const anchor of anchors) {
        anchor.angle = anchor.target = anchor.velocity = 0;
        anchor.item.style.removeProperty("--hanger-angle");
      }
    }

    function releasePointer() {
      for (const anchor of anchors) anchor.target = 0;
      schedule();
    }

    window.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch" || !visible || reducedMotion.matches) return;
      let changed = false;
      for (const anchor of anchors) {
        const dx = anchor.x - event.pageX;
        const distance = Math.hypot(dx, anchor.y - event.pageY);
        const target = clampAngle(dx / 10) * Math.max(0, 1 - distance / anchor.reach);
        if (Math.abs(anchor.target - target) < .04) continue;
        anchor.target = target;
        changed = true;
      }
      if (changed) schedule();
    }, listenerOptions);

    window.addEventListener("scroll", () => {
      const delta = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      if (!delta || !visible || reducedMotion.matches) return;
      for (const anchor of anchors) {
        anchor.target = 0;
        if (anchor.hovered || anchor.focused) continue;
        const impulse = Math.max(-22, Math.min(22, delta)) * anchor.direction * 2.3;
        anchor.velocity = Math.max(-80, Math.min(80, anchor.velocity + impulse));
      }
      schedule();
    }, listenerOptions);

    for (const anchor of anchors) {
      anchor.link.addEventListener("pointerenter", () => {
        anchor.hovered = true;
        anchor.velocity = 0;
      }, listenerOptions);
      anchor.link.addEventListener("pointerleave", () => {
        anchor.hovered = false;
        schedule();
      }, listenerOptions);
      anchor.link.addEventListener("focus", () => {
        anchor.focused = true;
        anchor.velocity = 0;
      }, listenerOptions);
      anchor.link.addEventListener("blur", () => {
        anchor.focused = false;
        schedule();
      }, listenerOptions);
    }

    window.addEventListener("blur", releasePointer, listenerOptions);
    document.documentElement.addEventListener("pointerleave", releasePointer, listenerOptions);
    reducedMotion.addEventListener("change", reset, listenerOptions);

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) reset();
    });
    visibility.observe(copy);

    return () => {
      events.abort();
      observer.disconnect();
      visibility.disconnect();
      reset();
    };
  }, []);

  return (
    <div className="hero-social-links" ref={layerRef}>
      {links.map(({ key, label, href, icon: Icon }) => (
        <div className={`hero-hanger hero-hanger-${key}`} data-hero-link={key} key={key}>
          <a className="hero-social-link" href={href} aria-label={label}>
            <Icon size={20} aria-hidden="true" />
          </a>
        </div>
      ))}
    </div>
  );
}
