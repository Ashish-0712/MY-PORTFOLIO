import {motion} from 'framer-motion';
import {Award} from 'lucide-react';
import {useState} from 'react';
import {CERTIFICATIONS, type CertificationItem} from '../data/portfolioData';

function CertificateGlassCard({
  cert,
  index,
}: {
  cert: CertificationItem;
  index: number;
}) {
  const [tilt, setTilt] = useState({rx: 0, ry: 0});

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({rx: -y * 7, ry: x * 8});
  };

  return (
    <motion.div
      initial={{opacity: 0, y: 18}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, amount: 0.2}}
      transition={{
        duration: 0.45,
        delay: (index % 3) * 0.06,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{perspective: '900px'}}
      className={index === 6 ? 'md:col-span-2 lg:col-span-1' : ''}
    >
      <div
        onMouseMove={handleMove}
        onMouseLeave={() => setTilt({rx: 0, ry: 0})}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="nexus-panel-elevated relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 hover:border-cyan-400/35"
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent"
          aria-hidden="true"
        />

        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-cyan-300">
              {cert.domain}
            </span>
            <Award className="h-4 w-4 text-violet-300 shrink-0" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-white">
            {cert.title}
          </h3>
        </div>

        <p className="mt-6 border-t border-white/10 pt-3.5 text-xs text-slate-300">
          {cert.issuer}
        </p>
      </div>
    </motion.div>
  );
}

export function CertificationsSection() {
  return (
    <section
      id="certifications"
      className="relative py-24 lg:py-32 bg-[#040711] border-t border-white/[0.06]"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.14em] text-cyan-300">
              05 · Certifications
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Achievement Vault
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
              Verified credentials across programming, databases, web development, and data analytics.
            </p>
          </div>
          <p className="text-xs text-slate-400 shrink-0 tabular-nums">
            {CERTIFICATIONS.length} certificates
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {CERTIFICATIONS.map((cert, idx) => (
            <CertificateGlassCard key={cert.id} cert={cert} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
