import Image from "next/image";
import { ArrowDownRight, ArrowUpRight, Github, Linkedin, MapPin } from "lucide-react";
import { profile } from "../_lib/constants";

export default function HeroSection() {
  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow hero-role"><span className="signal" /> Software Engineer · Backend &amp; Cloud</p>
        <h1 id="hero-title">Gagan<br />Prasanna<span>.</span></h1>
        <p className="hero-summary">
          I build backend systems and cloud infrastructure with a focus on correctness, recovery, and safe releases.
        </p>
        <div className="hero-actions">
          <a className="button button-primary" href="#work">
            Explore my work <ArrowDownRight size={18} />
          </a>
          <a className="button button-outline" href={profile.resume} download>
            Download résumé <ArrowUpRight size={17} />
          </a>
        </div>
        <div className="hero-meta">
          <span className="location"><MapPin size={16} aria-hidden="true" /> {profile.location}</span>
          <a href={profile.github} aria-label="GitHub profile"><Github size={18} aria-hidden="true" /></a>
          <a href={profile.linkedin} aria-label="LinkedIn profile"><Linkedin size={18} aria-hidden="true" /></a>
        </div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <Image src="/imgs/portfolio/hero-hardware.webp" alt="" fill preload sizes="(max-width: 780px) calc(100vw - 40px), (max-width: 1200px) 45vw, 530px" />
        <span className="hero-crosshair hero-crosshair-top" />
        <span className="hero-crosshair hero-crosshair-bottom" />
      </div>
    </section>
  );
}
