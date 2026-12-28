import {useEffect, useRef} from 'react';
import {prefersReducedMotion} from '../three/webglUtils';

export function InteractiveCursor() {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse || prefersReducedMotion()) return;

    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let hovered = false;
    let visible = false;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        visible = true;
        outer.style.opacity = '1';
        inner.style.opacity = '1';
      }
      const el = e.target as HTMLElement | null;
      hovered = Boolean(
        el?.closest('a, button, input, textarea, [role="button"]'),
      );
    };

    const onLeave = () => {
      visible = false;
      outer.style.opacity = '0';
      inner.style.opacity = '0';
    };

    const loop = () => {
      curX += (targetX - curX) * 0.16;
      curY += (targetY - curY) * 0.16;
      const scale = hovered ? 1.55 : 1;
      outer.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%) scale(${scale})`;
      inner.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      outer.style.borderColor = hovered
        ? 'rgba(34, 211, 238, 0.85)'
        : 'rgba(96, 165, 250, 0.48)';
      rafId = window.requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, {passive: true});
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 hidden md:block"
      aria-hidden="true"
    >
      <div
        ref={outerRef}
        className="fixed left-0 top-0 h-9 w-9 rounded-full border opacity-0 transition-[border-color,opacity] duration-150"
      />
      <div
        ref={innerRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-cyan-300 opacity-0 transition-opacity duration-150"
      />
    </div>
  );
}
