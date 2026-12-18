import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';

export const easeOut = [0.22, 1, 0.36, 1] as const;

export function Reveal({ children, delay = 0, className }: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, delay, ease: easeOut }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Opens a photo like a shutter while the picture inside settles back from a close-up
export function FrameReveal({ children, delay = 0, className }: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const transition = { duration: 1.3, delay, ease: easeOut };
  return (
    <motion.div initial="closed" whileInView="open" viewport={{ once: true, margin: '-60px' }} className={className}>
      <motion.div
        variants={reduced ? {} : { closed: { clipPath: 'inset(100% 0% 0% 0%)' }, open: { clipPath: 'inset(0% 0% 0% 0%)' } }}
        transition={transition}
        className="h-full overflow-hidden"
      >
        <motion.div
          variants={reduced ? {} : { closed: { scale: 1.25 }, open: { scale: 1 } }}
          transition={{ ...transition, duration: 1.7 }}
          className="h-full"
        >
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

// A paragraph whose words light up one after another as it is scrolled through
export function LitText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.88', 'end 0.55'] });
  const words = text.split(' ');

  return (
    <p ref={ref} className={className}>
      {reduced
        ? text
        : words.map((word, i) => (
            <Word key={i} progress={scrollYProgress} range={[i / (words.length + 4), (i + 5) / (words.length + 4)]}>
              {word}
            </Word>
          ))}
    </p>
  );
}
