import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { PhotoName } from '../data/config';
import { useLang } from '../i18n';
import { Photo } from './Photo';

const buttonClass =
  'flex h-12 w-12 items-center justify-center rounded-full border border-cream/25 bg-ink/60 text-cream transition-colors hover:border-gold hover:text-gold';

// Full-screen viewer. A native dialog, so focus stays inside and Escape closes it.
export function PhotoViewer({ photos, items, start, onClose }: {
  photos: PhotoName[];
  items: { caption: string; alt: string }[];
  start: number;
  onClose: () => void;
}) {
  const { s } = useLang();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(start);
  const step = (by: number) => setIndex((i) => (i + by + photos.length) % photos.length);

  useEffect(() => {
    const dialog = dialogRef.current!;
    if (!dialog.open) dialog.showModal();
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={s.nav.gallery}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-ink text-cream backdrop:bg-ink"
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          // Swipe sideways to change photo
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.3}
          onDragEnd={(_, { offset }) => {
            if (Math.abs(offset.x) > 60) step(offset.x < 0 ? 1 : -1);
          }}
          className="absolute inset-x-0 bottom-24 top-20 flex touch-pan-y items-center justify-center px-4 md:px-24 [&_img]:pointer-events-none"
        >
          <Photo name={photos[index]} alt={items[index].alt} sizes="100vw" eager className="h-full w-full object-contain" />
        </motion.div>
      </AnimatePresence>

      <button autoFocus onClick={() => dialogRef.current?.close()} aria-label={s.gallery.close} className={`absolute right-4 top-4 ${buttonClass}`}>
        <X className="h-5 w-5" />
      </button>

      <div className="absolute inset-x-4 bottom-5 flex items-center justify-between gap-4 md:inset-x-8">
        <button onClick={() => step(-1)} aria-label={s.gallery.previous} className={buttonClass}>
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p aria-live="polite" className="text-center">
          <span className="block font-display text-xl italic md:text-2xl">{items[index].caption}</span>
          <span className="mt-0.5 block text-xs tabular-nums text-sand">
            {index + 1} / {photos.length}
          </span>
        </p>
        <button onClick={() => step(1)} aria-label={s.gallery.next} className={buttonClass}>
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </dialog>
  );
}
