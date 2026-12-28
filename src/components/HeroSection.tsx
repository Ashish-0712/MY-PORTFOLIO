import {motion} from 'framer-motion';
import {ArrowDownRight, Download, Rocket} from 'lucide-react';
import {useEffect, useRef} from 'react';
import {PROFILE} from '../data/portfolioData';
import {HeroUniverseScene} from '../three/HeroUniverseScene';
import {SceneErrorBoundary} from './SceneErrorBoundary';

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const progress = Math.min(
        1,
        Math.max(0, -rect.top / Math.max(1, rect.height)),
      );
      scrollProgressRef.current = progress;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section
      id="universe"
      ref={sectionRef}
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#040711] pt-20"
    >
      {/* Full-bleed interactive 3D digital planet universe */}
      <SceneErrorBoundary
        fallback={
          <div
            className="absolute inset-0 bg-[radial-gradient(circle_at_72%_46%,rgba(37,99,235,0.28),rgba(8,13,29,0.92)_42%,#040711_78%)]"
            aria-hidden="true"
          />
        }
      >
        <HeroUniverseScene scrollProgressRef={scrollProgressRef} />
      </SceneErrorBoundary>

      {/* Measured contrast scrim so foreground copy stays crystal clear */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#040711]/92 via-[#040711]/56 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#040711] to-transparent"
        aria-hidden="true"
      />

      {/* Semantic hero overlay */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-16 lg:px-10">
        <motion.div
          initial={{opacity: 0, y: 20}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.7, ease: [0.16, 1, 0.3, 1]}}
          className="max-w-2xl"
        >
          <p className="mb-4 font-mono text-xs tracking-[0.16em] text-cyan-300">
            {PROFILE.location} · {PROFILE.university}
          </p>

          <h1 className="font-display text-[clamp(2.5rem,5.4vw,4.6rem)] font-bold leading-[1.04] tracking-[-0.02em] text-white">
            <span className="block">{PROFILE.name}</span>
          </h1>

          <p className="mt-5 font-display text-[clamp(1.25rem,2.4vw,1.9rem)] font-medium leading-[1.28] nexus-text-gradient max-w-xl">
            &ldquo;{PROFILE.tagline} {PROFILE.subtitle}&rdquo;
          </p>

          <p className="mt-5 text-[15px] leading-relaxed text-slate-300 max-w-xl">
            {PROFILE.roleLine}
          </p>

          {/* Primary & secondary CTAs */}
          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <a
              href="#about"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-blue-400 transition-colors"
            >
              <Rocket className="h-4 w-4" aria-hidden="true" />
              <span>Explore My Universe</span>
            </a>

            <a
              href="#projects"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/20 bg-white/[0.06] px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-white/[0.12] transition-colors"
            >
              <span>View My Projects</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="/api/resume"
              download="Thummala_Ashish_Resume.pdf"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-cyan-400/30 bg-cyan-400/[0.07] px-5 py-2.5 text-sm font-medium text-cyan-200 whitespace-nowrap shrink-0 hover:bg-cyan-400/[0.15] transition-colors"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download Resume</span>
            </a>
          </div>
        </motion.div>

        {/* Quiet scroll cue row */}
        <div className="mt-16 flex flex-wrap items-center gap-6 border-t border-white/10 pt-6 text-xs text-slate-400 max-w-xl">
          <span>Scroll to travel deeper</span>
          <span aria-hidden="true">·</span>
          <span>Java · Python · AI / ML · Databases</span>
        </div>
      </div>
    </section>
  );
}
