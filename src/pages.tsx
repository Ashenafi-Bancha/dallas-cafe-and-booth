import { useLang, usePageTitle } from './i18n';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { DayScene } from './components/DayScene';
import { DishReel } from './components/DishReel';
import { FeaturedMenu } from './components/FeaturedMenu';
import { PlaySection } from './components/PlaySection';
import { GallerySection } from './components/GallerySection';
import { OpeningCurtain } from './components/OpeningCurtain';
import { LocationSection } from './components/LocationSection';

// The landing page carries every section. The pages below show one section each,
// for links that should open straight onto it, such as the table card's QR code.
export function HomePage() {
  usePageTitle();
  return (
    <>
      <OpeningCurtain />
      <HeroSection />
      <AboutSection />
      <DayScene />
      <DishReel />
      <FeaturedMenu />
      <PlaySection />
      <GallerySection />
      <LocationSection />
    </>
  );
}

// The page the table card's QR code opens
export function MenuPage() {
  usePageTitle(useLang().s.nav.menu);
  return <FeaturedMenu />;
}

export function KidsPage() {
  usePageTitle(useLang().s.nav.play);
  return <PlaySection />;
}

export function GalleryPage() {
  usePageTitle(useLang().s.nav.gallery);
  return <GallerySection />;
}

export function VisitPage() {
  usePageTitle(useLang().s.nav.visit);
  return <LocationSection />;
}
