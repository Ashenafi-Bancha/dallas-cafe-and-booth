import { useRef, useState } from 'react';
import { motion, transform, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import clsx from 'clsx';
import type { Lang } from '../data/config';
import { useLang } from '../i18n';
import { Photo } from './Photo';
import { easeOut } from './Reveal';

// How far through the scroll each chapter begins, and the time of day there.
// The last pair is closing time, at the end of the scroll.
const CHAPTER_STARTS = [0, 0.27, 0.53, 0.77];
const minutesAt = transform([...CHAPTER_STARTS, 1], [6 * 60, 11.5 * 60, 16.5 * 60, 18.75 * 60, 22 * 60]);

function formatClock(minutes: number, lang: Lang) {
  const hour = Math.floor(minutes / 60);
  const minute = String(minutes % 60).padStart(2, '0');
  if (lang === 'am') {
    // The Ethiopian clock counts from sunrise and sunset, so 6:00 AM reads 12:00 in the morning
    const period = hour < 12 ? 'ጠዋት' : hour < 18 ? 'ከሰዓት' : 'ምሽት';
    return { time: `${(hour + 6) % 12 || 12}:${minute}`, period };
  }
  return { time: `${hour % 12 || 12}:${minute}`, period: hour < 12 ? 'AM' : 'PM' };
}

// One day at the cafe, from opening to closing: scrolling runs the clock while the light changes
// over the pavilion. The three frames are lined up by scripts/align-day-night.py.
export function DayScene() {
  const { s, lang } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  // Smooths out the steps of a mouse wheel
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 28, restDelta: 0.0005 });
  const progress = reduced ? scrollYProgress : smooth;

  const [minutes, setMinutes] = useState(minutesAt(0));
  const [chapter, setChapter] = useState(0);
  useMotionValueEvent(progress, 'change', (p) => {
    const at = Math.min(1, Math.max(0, p));
    setMinutes(Math.round(minutesAt(at) / 10) * 10);
    setChapter(CHAPTER_STARTS.filter((start) => at >= start).length - 1);
  });

  const mistOpacity = useTransform(progress, [0, 0.24], [1, 0]);
  const goldOpacity = useTransform(progress, [0.42, 0.62], [0, 1]);
  const nightOpacity = useTransform(progress, [0.7, 0.86], [0, 1]);
  // A slow push in towards the pavilion. The building stays centred on phones, where only a slice fits.
  const scale = useTransform(progress, [0, 1], reduced ? [1.06, 1.06] : [1.06, 1.24]);
  const x = useTransform(progress, [0, 1], reduced ? ['-50%', '-50%'] : ['-47%', '-53%']);

  const clock = formatClock(minutes, lang);
  const current = s.day.chapters[chapter];

  return (
    <section ref={sectionRef} aria-label={s.day.title} className="relative h-[420svh] bg-ink text-cream">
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

        <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-ink via-ink/55 via-45% to-transparent" />
        <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-ink/60 to-transparent" />

        <div className="wrap relative flex h-full flex-col justify-end pb-8 md:pb-12">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-12">
            <h2 className="sr-only">{s.day.title}</h2>
            <p aria-hidden="true" className="flex items-baseline gap-3 font-display leading-[0.85] md:order-2">
              <span className="text-[5.5rem] tabular-nums tracking-tight md:text-[9rem] lg:text-[12rem]">{clock.time}</span>
              <span className="text-2xl text-gold md:text-4xl">{clock.period}</span>
            </p>

            <motion.div
              key={chapter}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: easeOut }}
              className="min-h-[8.5rem] max-w-md md:order-1 md:min-h-0 md:pb-3"
              aria-hidden="true"
            >
              <p className={clsx('font-display text-3xl leading-tight md:text-5xl', lang === 'en' && 'italic')}>{current.title}</p>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-cream/85 md:text-lg">{current.body}</p>
            </motion.div>
          </div>

          {/* The same chapters as plain text for screen readers */}
          <ul className="sr-only">
            {s.day.chapters.map(({ title, body }) => (
              <li key={title}>{title} {body}</li>
            ))}
          </ul>

          {/* Opening to closing */}
          <div aria-hidden="true" className="mt-6 h-px bg-cream/25 md:mt-10">
            <motion.div style={{ scaleX: progress }} className="h-full origin-left bg-gold" />
          </div>
        </div>
      </div>
    </section>
  );
}
