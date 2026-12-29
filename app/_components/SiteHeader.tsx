import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { profile } from "../_lib/constants";
import ThemeToggle from "./ThemeToggle";
import WinterMode from "./WinterMode";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-shell header-inner">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">GP<span>.</span></span>
          <span className="brand-name">{profile.name}</span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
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
