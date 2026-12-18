import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useLang } from '../i18n';
import { Photo } from './Photo';

// One day at the cafe: scrolling changes the light over the pavilion from morning to sunset to night.
// The three frames are lined up by scripts/align-day-night.py.
export function DayScene() {
  const { s } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  // Smooths out the steps of a mouse wheel
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 28, restDelta: 0.0005 });
  const progress = reduced ? scrollYProgress : smooth;

  const mistOpacity = useTransform(progress, [0, 0.22], [1, 0]);
  const goldOpacity = useTransform(progress, [0.34, 0.54], [0, 1]);
  const nightOpacity = useTransform(progress, [0.66, 0.84], [0, 1]);
  // A slow push in towards the pavilion. The building stays centred on phones, where only a slice fits.
  const scale = useTransform(progress, [0, 1], reduced ? [1.06, 1.06] : [1.06, 1.24]);
  const x = useTransform(progress, [0, 1], reduced ? ['-50%', '-50%'] : ['-47%', '-53%']);

  return (
    <section ref={sectionRef} aria-label={s.day.title} className="relative h-[320svh] bg-ink">
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* The stage keeps the photos' 4:3 shape and always covers the screen. It hangs from the top,
            so the sky and the sign stay in view. */}
        <motion.div
          style={{ scale, x }}
          className="absolute left-1/2 top-0 aspect-[4/3] w-[max(100vw,133.4svh)] origin-[50%_12%] will-change-transform"
        >
          <Photo name="pavilion_day" alt={s.day.photoAlt} sizes="max(100vw, 133svh)" className="absolute inset-0 h-full w-full" />
          <motion.div style={{ opacity: mistOpacity }} className="absolute inset-0 bg-linear-to-b from-[#b9cbd6]/65 via-[#f3d9b4]/50 to-[#e8d3b0]/35" />
          <motion.div style={{ opacity: goldOpacity }} className="absolute inset-0">
            <Photo name="scene_gold" alt="" sizes="max(100vw, 133svh)" className="h-full w-full" />
          </motion.div>
          <motion.div style={{ opacity: nightOpacity }} className="absolute inset-0">
            <Photo name="scene_night" alt="" sizes="max(100vw, 133svh)" className="h-full w-full" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
