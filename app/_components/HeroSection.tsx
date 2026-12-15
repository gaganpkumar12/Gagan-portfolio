import { ArrowRight, Download, Github, Linkedin, MapPin } from "lucide-react";
import { profile } from "../_lib/constants";
import HeroOrbit from "./HeroOrbit";
import "@fontsource-variable/newsreader/standard.css";
import "@fontsource-variable/newsreader/standard-italic.css";
import "../_styles/hero.css";

export default function HeroSection() {
  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow hero-role">Software Engineer</p>
        <h1 id="hero-title">{profile.name} <em>Backend &amp; Cloud</em></h1>
        <p className="hero-summary">
          I build backend systems and cloud infrastructure with a focus on correctness, recovery, and safe releases.
        </p>
        <div className="hero-actions">
          <a className="button hero-primary" href="#work">
            Explore my work <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a className="button hero-secondary" href={profile.resume} download>
            <Download size={16} aria-hidden="true" /> Download résumé
          </a>
        </div>
      </div>
      <HeroOrbit />
      <div className="hero-meta">
        <span className="location"><MapPin size={16} aria-hidden="true" /> {profile.location}</span>
        <a href={profile.github} aria-label="GitHub profile"><Github size={18} aria-hidden="true" /></a>
        <a href={profile.linkedin} aria-label="LinkedIn profile"><Linkedin size={18} aria-hidden="true" /></a>
      </div>
    </section>
  );
}
