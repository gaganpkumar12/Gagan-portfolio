import { ArrowRight, Download, MapPin } from "lucide-react";
import { profile } from "../_lib/constants";
import HeroOrbit from "./HeroOrbit";
import HeroSocialLinks from "./HeroSocialLinks";
import "../_styles/hero.css";

export default function HeroSection() {
  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow hero-role">Software Engineer</p>
        <h1 id="hero-title">
          {profile.name}{" "}
          <span className="hero-specialty"><span data-hero-glyph="github">B</span>ackend &amp; Clou<span data-hero-glyph="linkedin">d</span></span>
        </h1>
        <p className="hero-summary">
          I build reliable backend systems, cloud infrastructure, and safe release workflows.
        </p>
        <div className="hero-actions">
          <a className="button hero-primary" href="#work">
            Explore my work <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a className="button hero-secondary" href={profile.resume} download>
            <Download size={16} aria-hidden="true" /> Download résumé
          </a>
        </div>
        <HeroSocialLinks />
      </div>
      <HeroOrbit />
      <div className="hero-meta">
        <span className="location"><MapPin size={16} aria-hidden="true" /> {profile.location}</span>
      </div>
    </section>
  );
}
