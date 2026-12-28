import {ChevronDown, ChevronUp, RotateCcw, X} from 'lucide-react';
import {lazy, Suspense, useMemo, useState} from 'react';
import {
  SKILL_CATEGORIES,
  SKILLS,
  type SkillCategory,
  type SkillNode,
} from '../data/portfolioData';
import {SceneErrorBoundary} from './SceneErrorBoundary';

const SkillsConstellationScene = lazy(() =>
  import('../three/SkillsConstellationScene').then((m) => ({
    default: m.SkillsConstellationScene,
  })),
);

const FILTER_OPTIONS: Array<SkillCategory | 'All'> = [
  'All',
  ...SKILL_CATEGORIES.map((c) => c.key),
];

export function SkillsSection() {
  const [activeCategory, setActiveCategory] = useState<SkillCategory | 'All'>(
    'All',
  );
  const [selectedSkill, setSelectedSkill] = useState<SkillNode | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);

  const visibleSkills = useMemo(() => {
    if (activeCategory === 'All') return SKILLS;
    return SKILLS.filter((s) => s.category === activeCategory);
  }, [activeCategory]);

  const handleResetView = () => {
    setSelectedSkill(null);
    setResetSignal((n) => n + 1);
  };

  return (
    <section
      id="skills"
      className="relative py-24 lg:py-32 bg-[#050916] border-t border-white/[0.06]"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.14em] text-cyan-300">
              02 · Skills
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              The Technology Constellation
            </h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-300">
              Drag to orbit the solar system and click any glowing planet to zoom in and explore its role across my projects and coursework.
            </p>
          </div>
          <p className="text-xs text-slate-400 shrink-0 tabular-nums">
            {SKILLS.length} technologies · 5 orbital groups
          </p>
        </div>

        {/* Full-width unobstructed 3D interactive solar system viewport */}
        <div className="relative mt-10 h-[500px] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#050916] sm:h-[580px]">
          <SceneErrorBoundary>
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center text-sm text-slate-400">
                  Loading 3D solar system...
                </div>
              }
            >
              <SkillsConstellationScene
                activeCategory={activeCategory}
                selectedSkill={selectedSkill}
                onSelectSkill={setSelectedSkill}
                resetSignal={resetSignal}
              />
            </Suspense>
          </SceneErrorBoundary>

          {/* Selected planet detail panel (top-left inside canvas so center stays clear) */}
          {selectedSkill && (
            <div className="absolute left-4 top-4 right-4 sm:right-auto sm:w-80 rounded-xl border border-white/15 bg-[#040711]/92 p-5 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-cyan-300">
                    {selectedSkill.category}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-white">
                    {selectedSkill.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleResetView}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
                  aria-label="Close skill detail and reset view"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {selectedSkill.description}
              </p>
            </div>
          )}

          {/* Unified collapsible bottom control dock */}
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex flex-col items-center px-3">
            <button
              type="button"
              onClick={() => setDockOpen((o) => !o)}
              className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-white/15 bg-[#040711]/90 px-3 py-1 text-xs font-medium text-slate-300 hover:text-white transition-colors"
              aria-expanded={dockOpen}
            >
              {dockOpen ? (
                <>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hide Controls</span>
                </>
              ) : (
                <>
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Show Controls</span>
                </>
              )}
            </button>

            {dockOpen && (
              <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#040711]/92 p-2 shadow-2xl">
                {FILTER_OPTIONS.map((option) => {
                  const active = activeCategory === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setActiveCategory(option);
                        if (
                          option !== 'All' &&
                          selectedSkill &&
                          selectedSkill.category !== option
                        ) {
                          setSelectedSkill(null);
                        }
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-blue-500 text-white'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
                <span
                  className="mx-1 hidden h-4 w-px bg-white/15 sm:inline-block"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  onClick={handleResetView}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 hover:bg-white/10 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset View</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Clean interactive index below the 3D scene for quick scanning & accessibility */}
        <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-8 border-t border-white/10 pt-8 md:grid-cols-2 lg:grid-cols-3">
          {SKILL_CATEGORIES.filter(
            (c) => activeCategory === 'All' || activeCategory === c.key,
          ).map((cat) => {
            const groupItems = visibleSkills.filter(
              (s) => s.category === cat.key,
            );
            return (
              <div key={cat.key}>
                <h3 className="flex items-center gap-2.5 text-sm font-semibold text-white">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{backgroundColor: cat.color}}
                    aria-hidden="true"
                  />
                  <span>{cat.key}</span>
                </h3>
                <p className="mt-3 flex flex-wrap gap-x-2 gap-y-1.5 text-sm text-slate-300">
                  {groupItems.map((skill, idx) => (
                    <span key={skill.id} className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSkill(skill);
                          setActiveCategory('All');
                          document
                            .getElementById('skills')
                            ?.scrollIntoView({behavior: 'smooth', block: 'start'});
                        }}
                        className={`text-left transition-colors ${
                          selectedSkill?.id === skill.id
                            ? 'text-cyan-300 underline underline-offset-4'
                            : 'hover:text-cyan-300'
                        }`}
                      >
                        {skill.name}
                      </button>
                      {idx < groupItems.length - 1 && (
                        <span className="text-slate-600" aria-hidden="true">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
