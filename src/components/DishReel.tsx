import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { siteConfig, type MenuItem, type PhotoName } from '../data/config';
import { useLang } from '../i18n';
import { Photo } from './Photo';
import { Reveal } from './Reveal';

// Picked by photo; the name and price come from the menu itself, so they never disagree with it
const picks: PhotoName[] = ['pizza_special', 'burger_double', 'macchiato', 'shawarma', 'special_juice', 'beef_tibs', 'dallas_special'];
const allItems = siteConfig.menu.flatMap((category) => category.items);
const dishes = picks.map((photo) => allItems.find((item) => item.photo === photo)).filter((item) => item !== undefined);

function Frame({ item, drift }: { item: MenuItem; drift?: MotionValue<string> }) {
  const { t, other } = useLang();
  return (
    <figure className="w-[76vw] shrink-0 snap-center sm:w-[46vw] lg:w-[calc(62svh*0.75)]">
      <div className="aspect-[3/4] overflow-hidden bg-bark">
        {/* The picture drifts against the reel, like scenery behind a moving camera */}
        <motion.div style={drift ? { x: drift, scale: 1.16 } : undefined} className="h-full w-full">
          <Photo name={item.photo!} alt="" sizes="(min-width: 1024px) 40vw, 80vw" className="h-full w-full object-cover" />
        </motion.div>
      </div>
      <figcaption className="mt-4 flex items-baseline justify-between gap-4">
        <span>
          <span className="block font-display text-2xl leading-tight md:text-3xl">{t(item.name)}</span>
          <span lang={other} className="mt-1 block text-sm text-sand">{item.name[other]}</span>
        </span>
        <span className="shrink-0 font-display text-2xl text-gold md:text-3xl">
          {item.price}
          <span className="ml-1.5 font-sans text-xs text-sand">{t(siteConfig.currency)}</span>
        </span>
      </figcaption>
    </figure>
  );
}

function Intro() {
  const { s } = useLang();
  return (
    <div className="lg:w-[30rem] lg:shrink-0 lg:self-center">
      <h2 className="font-display text-5xl leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
        {s.dishes.heading.before} <em className="text-gold">{s.dishes.heading.accent}</em>
      </h2>
      <p className="mt-6 max-w-sm text-base leading-relaxed text-cream/70 md:text-lg">{s.dishes.body}</p>
    </div>
  );
}

function MenuLink() {
  const { s } = useLang();
  return (
    <Link
      to="/#menu"
      className="group inline-flex items-center gap-3 whitespace-nowrap font-display text-3xl text-cream transition-colors hover:text-gold lg:text-5xl"
    >
      {s.dishes.more}
      <ArrowRight className="h-6 w-6 shrink-0 transition-transform group-hover:translate-x-1.5 lg:h-9 lg:w-9" strokeWidth={1.25} />
    </Link>
  );
}

// Desktop: the section pins and scrolling down pulls the reel sideways
function PinnedReel() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  // The height is set straight on the element, before any effect runs, so that opening the site on a
  // link to a section further down (/#menu) lands in the right place
  useLayoutEffect(() => {
    const track = trackRef.current!;
    const measure = () => {
      const overflow = Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
      sectionRef.current!.style.height = `calc(100svh + ${overflow}px)`;
      setDistance(overflow);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.0005 });
  const x = useTransform(smooth, (p) => -p * distance);
  const drift = useTransform(smooth, [0, 1], ['-6%', '6%']);

  return (
    <section ref={sectionRef} className="relative bg-espresso text-cream">
      <div className="sticky top-0 flex h-svh items-center overflow-hidden pt-16">
        <motion.div ref={trackRef} style={{ x }} className="flex w-max items-start gap-10 px-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] will-change-transform">
          <Intro />
          {dishes.map((item) => (
            <Frame key={item.name.en} item={item} drift={drift} />
          ))}
          <div className="self-center pl-10">
            <MenuLink />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// Phones and tablets, and anyone who prefers less motion: an ordinary row to swipe
function SwipeReel() {
  return (
    <section className="overflow-hidden bg-espresso py-24 text-cream">
      <Reveal className="wrap">
        <Intro />
      </Reveal>
      <div className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[12vw] pb-4 [scrollbar-width:none] sm:px-10 lg:px-16 [&::-webkit-scrollbar]:hidden">
        {dishes.map((item) => (
          <Frame key={item.name.en} item={item} />
        ))}
      </div>
      <div className="wrap mt-10">
        <MenuLink />
      </div>
    </section>
  );
}

const desktopQuery = '(min-width: 1024px)';

export function DishReel() {
  const reduced = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia(desktopQuery).matches);

  useEffect(() => {
    const media = window.matchMedia(desktopQuery);
    const update = () => setIsDesktop(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return isDesktop && !reduced ? <PinnedReel /> : <SwipeReel />;
}
