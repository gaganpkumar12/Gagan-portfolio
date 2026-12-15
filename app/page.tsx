import ExperienceSection from "./_components/ExperienceSection";
import HeroSection from "./_components/HeroSection";
import ProjectsSection from "./_components/ProjectsSection";
import Skills from "./_components/Skills";

export default function HomePage() {
  return (
    <main id="main-content" className="site-shell">
      <HeroSection />
      <Skills />
      <ExperienceSection />
      <ProjectsSection />
    </main>
  );
}
