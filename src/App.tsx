import {MotionConfig} from 'framer-motion';
import {useEffect, useState} from 'react';
import {AboutSection} from './components/AboutSection';
import {CertificationsSection} from './components/CertificationsSection';
import {ContactSection} from './components/ContactSection';
import {HeroSection} from './components/HeroSection';
import {InteractiveCursor} from './components/InteractiveCursor';
import {JourneySection} from './components/JourneySection';
import {LoadingOverlay} from './components/LoadingOverlay';
import {Navbar} from './components/Navbar';
import {ProjectsSection} from './components/ProjectsSection';
import {SkillsSection} from './components/SkillsSection';
import {PROFILE} from './data/portfolioData';
import {prefersReducedMotion} from './three/webglUtils';

export default function App() {
  const [loading, setLoading] = useState(() => !prefersReducedMotion());

  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setLoading(false), 900);
    return () => window.clearTimeout(timer);
  }, [loading]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#040711] text-[#eef2ff]">
        <LoadingOverlay visible={loading} />
        <InteractiveCursor />
        <Navbar />

        <main>
          <HeroSection />
          <AboutSection />
          <SkillsSection />
          <ProjectsSection />
          <JourneySection />
          <CertificationsSection />
          <ContactSection />
        </main>

        <footer className="border-t border-white/10 bg-[#040711] py-10">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 sm:flex-row sm:items-center lg:px-10">
            <div className="text-xs text-slate-400">
              <span className="font-display font-semibold tracking-[0.16em] text-slate-200">
                NEXUS
              </span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span>
                © {new Date().getFullYear()} {PROFILE.name}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
              <a
                href={`mailto:${PROFILE.email}`}
                className="hover:text-cyan-300 transition-colors"
              >
                Email
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-cyan-300 transition-colors"
              >
                LinkedIn
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-cyan-300 transition-colors"
              >
                GitHub
              </a>
              <a
                href="/api/resume"
                download="Thummala_Ashish_Resume.pdf"
                className="hover:text-cyan-300 transition-colors"
              >
                Resume
              </a>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
