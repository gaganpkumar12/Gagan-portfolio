import { ArrowUpRight } from "lucide-react";
import { profile } from "../_lib/constants";

export default function Footer() {
  return (
    <footer className="site-footer site-shell" id="contact" aria-labelledby="contact-title">
      <div className="footer-panel">
        <div>
          <h2 id="contact-title">Let’s talk<span>.</span></h2>
          <a className="footer-email" href={`mailto:${profile.email}`}>{profile.email} <ArrowUpRight size={21} /></a>
        </div>
        <ul className="footer-links">
          <li><a href={profile.github}>GitHub <ArrowUpRight size={16} /></a></li>
          <li><a href={profile.linkedin}>LinkedIn <ArrowUpRight size={16} /></a></li>
          <li><a href={profile.resume} download>Résumé <ArrowUpRight size={16} /></a></li>
        </ul>
      </div>
      <p className="footer-signature">{profile.name} <span>·</span> {profile.location}</p>
    </footer>
  );
}
