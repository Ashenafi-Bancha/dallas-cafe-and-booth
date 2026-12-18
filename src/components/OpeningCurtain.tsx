import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const SEEN_KEY = 'dallas-curtain-seen';

// Folds of cloth: a repeating light-to-dark roll across the curtain's width
const folds =
  'linear-gradient(to bottom, rgb(0 0 0 / 0.45), transparent 22%, transparent 70%, rgb(0 0 0 / 0.5)),' +
  'repeating-linear-gradient(to right, #052321 0, #0E4A45 2.6%, #17655E 4.2%, #0C423D 6.4%, #052321 9%)';

function shouldPlay() {
  // Only when the visit starts at the top of the home page, and once per visit
  if (window.location.hash) return false;
  try {
    if (sessionStorage.getItem(SEEN_KEY)) return false;
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    // Storage can be blocked; the curtain then simply plays again
  }
  return true;
}

let played: boolean | undefined;

// The pavilion's own teal curtains, drawn aside to open the site
export function OpeningCurtain() {
  const reduced = useReducedMotion();
  // Kept outside React so a development double-render does not count as two visits
  const [isPlaying, setIsPlaying] = useState(() => (played === undefined ? (played = shouldPlay()) : false));
  if (!isPlaying || reduced) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {(['left', 'right'] as const).map((side) => (
        <motion.div
          key={side}
          initial={{ scaleX: 1, x: '0%' }}
          // Bunches up towards the edge as it travels, the way cloth gathers on a rail
          animate={{ scaleX: 0.3, x: side === 'left' ? '-32%' : '32%' }}
          transition={{ duration: 1.9, delay: 0.25, ease: [0.7, 0, 0.2, 1] }}
          onAnimationComplete={() => setIsPlaying(false)}
          style={{ [side]: 0, transformOrigin: side, backgroundImage: folds }}
          className="absolute inset-y-0 w-[50.5%] will-change-transform"
        >
          {/* Cream hem along the opening edge, as on the real curtains */}
          <span
            className="absolute inset-y-0 w-[3%] bg-linear-to-b from-[#8f8470] via-cream to-[#8f8470]"
            style={{ [side === 'left' ? 'right' : 'left']: 0 }}
          />
        </motion.div>
      ))}
    </div>
  );
}
