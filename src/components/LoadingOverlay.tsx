import {AnimatePresence, motion} from 'framer-motion';
import {LoadingPlanetCanvas} from '../three/LoadingPlanetCanvas';

interface LoadingOverlayProps {
  visible: boolean;
}

export function LoadingOverlay({visible}: LoadingOverlayProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="nexus-loader"
          initial={{opacity: 1}}
          exit={{opacity: 0, transition: {duration: 0.45, ease: 'easeOut'}}}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#040711]"
          aria-live="polite"
        >
          <LoadingPlanetCanvas />
          <p className="mt-4 font-display text-sm font-semibold tracking-[0.28em] text-white">
            NEXUS
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            Entering the digital universe of Thummala Ashish
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
