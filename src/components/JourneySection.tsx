import {motion} from 'framer-motion';
import {Briefcase, GraduationCap} from 'lucide-react';
import {EDUCATION, EXPERIENCE} from '../data/portfolioData';

export function JourneySection() {
  return (
    <section
      id="journey"
      className="relative py-24 lg:py-32 bg-[#050916] border-t border-white/[0.06]"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-[0.14em] text-cyan-300">
            04 · Experience &amp; Education
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Professional &amp; Academic Journey
          </h2>
        </div>

        {/* Floating Experience Timeline Stations */}
        <div className="mt-14">
          <h3 className="flex items-center gap-2.5 text-sm font-semibold text-slate-200">
            <Briefcase className="h-4 w-4 text-cyan-400" aria-hidden="true" />
            <span>Experience &amp; Training</span>
          </h3>

          <div className="relative mt-8 space-y-8 pl-6 sm:pl-9">
            {/* Subtle vertical orbital rail */}
            <div
              className="pointer-events-none absolute bottom-2 left-[7px] top-2 w-px bg-gradient-to-b from-cyan-400/60 via-indigo-400/40 to-transparent"
              aria-hidden="true"
            />

            {EXPERIENCE.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={{opacity: 0, x: -12}}
                whileInView={{opacity: 1, x: 0}}
                viewport={{once: true, amount: 0.25}}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative"
              >
                {/* Orbital station node */}
                <span
                  className="absolute -left-[22px] top-7 h-3 w-3 rounded-full border-2 border-[#050916] sm:-left-[34px]"
                  style={{
                    backgroundColor: item.accentColor,
                    boxShadow: `0 0 18px ${item.accentColor}`,
                  }}
                  aria-hidden="true"
                />

                <div className="nexus-panel-elevated rounded-2xl p-6 sm:p-8 transition-transform duration-200 hover:-translate-y-0.5">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                    <div>
                      <p className="text-xs font-medium text-cyan-300">
                        {item.organization} · {item.type}
                      </p>
                      <h4 className="mt-1 font-display text-xl font-semibold text-white sm:text-2xl">
                        {item.role}
                      </h4>
                    </div>
                    <p className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                      {item.period}
                    </p>
                  </div>

                  <ul className="mt-5 grid grid-cols-1 gap-2.5 text-sm leading-relaxed text-slate-300 sm:grid-cols-2 sm:gap-x-8">
                    {item.points.map((point) => (
                      <li key={point} className="border-t border-white/[0.06] pt-2.5">
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Academic Timeline */}
        <div className="mt-20 border-t border-white/10 pt-14">
          <h3 className="flex items-center gap-2.5 text-sm font-semibold text-slate-200">
            <GraduationCap
              className="h-4 w-4 text-violet-400"
              aria-hidden="true"
            />
            <span>Education</span>
          </h3>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {EDUCATION.map((edu, idx) => (
              <motion.article
                key={edu.id}
                initial={{opacity: 0, y: 16}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.25}}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="nexus-panel flex flex-col justify-between rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <p className="font-mono text-xs tabular-nums text-slate-400">
                    {edu.period}
                  </p>
                  <h4 className="mt-2 font-display text-lg font-semibold text-white">
                    {edu.institution}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    {edu.program}
                  </p>
                </div>
                <p className="mt-6 border-t border-white/10 pt-4 font-mono text-base font-medium tabular-nums text-cyan-200">
                  {edu.score}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
