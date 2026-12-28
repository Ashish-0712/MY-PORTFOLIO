import {motion} from 'framer-motion';
import {ArrowUpRight, ExternalLink} from 'lucide-react';
import {lazy, Suspense, useEffect, useRef, useState} from 'react';
import {PROJECTS, type ProjectItem} from '../data/portfolioData';
import {SceneErrorBoundary} from './SceneErrorBoundary';

const ProjectShowcaseScene = lazy(() =>
  import('../three/ProjectShowcaseScene').then((m) => ({
    default: m.ProjectShowcaseScene,
  })),
);

function ProjectShowcaseCard({project}: {project: ProjectItem}) {
  const cardRef = useRef<HTMLElement>(null);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [tilt, setTilt] = useState({rx: 0, ry: 0});

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      {rootMargin: '200px'},
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({rx: -y * 4.5, ry: x * 5.5});
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setTilt({rx: 0, ry: 0});
  };

  return (
    <motion.article
      ref={cardRef}
      initial={{opacity: 0, y: 24}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, amount: 0.2}}
      transition={{duration: 0.6, ease: [0.16, 1, 0.3, 1]}}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: '1200px',
      }}
      className="group"
    >
      <div
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="nexus-panel-elevated grid grid-cols-1 items-stretch overflow-hidden rounded-2xl lg:grid-cols-12"
      >
        {/* Interactive 3D scene viewport */}
        <div
          className={`relative h-[280px] w-full overflow-hidden bg-[radial-gradient(circle_at_center,rgba(30,58,138,0.28),rgba(4,7,17,0.96)_76%)] sm:h-[340px] lg:col-span-6 lg:h-full lg:min-h-[360px] ${
            project.index === '02' ? 'lg:order-2' : ''
          }`}
        >
          {inView ? (
            <SceneErrorBoundary>
              <Suspense
                fallback={
                  <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                    Loading 3D preview...
                  </div>
                }
              >
                <ProjectShowcaseScene variant={project.id} hovered={hovered} />
              </Suspense>
            </SceneErrorBoundary>
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
              Interactive 3D showcase
            </div>
          )}
        </div>

        {/* Project copy and real links */}
        <div
          className={`flex flex-col justify-between p-7 sm:p-9 lg:col-span-6 ${
            project.index === '02' ? 'lg:order-1' : ''
          }`}
        >
          <div>
            <p className="font-mono text-xs tracking-[0.14em] text-slate-400">
              Project {project.index}
              {project.highlight ? ` · ${project.highlight}` : ''}
            </p>
            <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-white sm:text-[28px] leading-tight">
              {project.title}
            </h3>
            <p className="mt-1.5 text-sm font-medium text-cyan-300">
              {project.subtitle}
            </p>
            <p className="mt-5 text-[15px] leading-[1.7] text-slate-300">
              {project.description}
            </p>

            {/* Unboxed technology list with typographic separators */}
            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="text-xs font-medium text-slate-400">Technologies</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {project.technologies.join(' · ')}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-blue-400 transition-colors"
              >
                <span>View on GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              <span className="text-xs text-slate-400">
                Full-stack responsive showcase built with Flask and MySQL
              </span>
            )}

            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/20 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-white/[0.12] transition-colors"
              >
                <span>Live Demo</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function ProjectsSection() {
  return (
    <section
      id="projects"
      className="relative py-24 lg:py-32 bg-[#040711] border-t border-white/[0.06]"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-[0.14em] text-cyan-300">
            03 · Projects
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            The Innovation Lab
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
            Three interactive 3D project environments exploring machine learning healthcare prediction, Indian e-commerce analytics, and responsive web engineering.
          </p>
        </div>

        <div className="mt-12 space-y-10">
          {PROJECTS.map((project) => (
            <ProjectShowcaseCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
