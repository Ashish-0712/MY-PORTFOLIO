import {motion} from 'framer-motion';
import {GraduationCap, MapPin, Sparkles} from 'lucide-react';
import {useState} from 'react';
import {PROFILE} from '../data/portfolioData';

export function AboutSection() {
  const [tilt, setTilt] = useState({rx: 0, ry: 0});

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({rx: -y * 8, ry: x * 10});
  };

  const handleLeave = () => setTilt({rx: 0, ry: 0});

  const profileRows = [
    {label: 'Name', value: PROFILE.name},
    {label: 'Location', value: PROFILE.location},
    {label: 'Education', value: PROFILE.degree},
    {label: 'University', value: PROFILE.university},
    {label: 'CGPA', value: PROFILE.cgpa, mono: true},
    {label: 'Graduation', value: PROFILE.graduation, mono: true},
  ];

  const keyStats = [
    {label: 'Current CGPA', value: '8.2', sub: 'B.Tech CSE'},
    {label: 'Graduation Year', value: '2028', sub: 'Malla Reddy University'},
    {label: 'Intermediate (MPC)', value: '95.6%', sub: '2022–2024'},
    {label: 'Secondary School', value: '9.7', sub: 'CGPA · 2021–2022'},
  ];

  return (
    <section
      id="about"
      className="relative py-24 lg:py-32 bg-[#040711] border-t border-white/[0.06]"
    >
      <div
        className="pointer-events-none absolute inset-0 nexus-grid-bg opacity-45"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
          {/* Left editorial bio */}
          <motion.div
            initial={{opacity: 0, y: 18}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.25}}
            transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
            className="flex flex-col justify-center lg:col-span-6"
          >
            <p className="font-mono text-xs tracking-[0.14em] text-cyan-300">
              01 · About Me
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              My Digital Identity
            </h2>
            <div className="mt-6 space-y-4 text-[15px] leading-[1.7] text-slate-300 max-w-xl">
              {PROFILE.bio.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-400">
              <span className="inline-flex items-center gap-2 text-slate-200">
                <MapPin className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                {PROFILE.location}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-2 text-slate-200">
                <GraduationCap
                  className="h-4 w-4 text-blue-400"
                  aria-hidden="true"
                />
                {PROFILE.university}
              </span>
            </div>
          </motion.div>

          {/* Right floating holographic identity card with subtle 3D tilt */}
          <motion.div
            initial={{opacity: 0, y: 24}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.25}}
            transition={{duration: 0.65, ease: [0.16, 1, 0.3, 1]}}
            className="flex items-center lg:col-span-6"
            style={{perspective: '1100px'}}
          >
            <div
              onMouseMove={handleMove}
              onMouseLeave={handleLeave}
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="nexus-panel-elevated relative w-full overflow-hidden rounded-2xl p-7 sm:p-9"
            >
              {/* Soft corner atmospheric highlight */}
              <div
                className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-cyan-500/15 blur-3xl"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -bottom-16 -left-16 h-52 w-52 rounded-full bg-violet-500/15 blur-3xl"
                aria-hidden="true"
              />

              <div className="relative flex items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <p className="text-xs font-medium text-cyan-300">
                    Holographic Identity Profile
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                    {PROFILE.name}
                  </h3>
                </div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/10 text-cyan-300">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>

              <dl className="relative mt-5 divide-y divide-white/[0.07]">
                {profileRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                  >
                    <dt className="text-xs font-medium text-slate-400 shrink-0">
                      {row.label}
                    </dt>
                    <dd
                      className={`text-sm text-slate-100 sm:text-right ${
                        row.mono ? 'font-mono tabular-nums text-cyan-200' : ''
                      }`}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </motion.div>
        </div>

        {/* Full-width academic metrics strip below the 2-column split */}
        <div className="mt-14 grid grid-cols-2 gap-6 border-t border-white/10 pt-10 lg:grid-cols-4">
          {keyStats.map((stat) => (
            <div key={stat.label}>
              <p className="font-mono text-2xl font-medium tabular-nums text-white sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-sm font-medium text-slate-200">
                {stat.label}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">{stat.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
