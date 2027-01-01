/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import PourIntro from './components/PourIntro';
import CinemaNavbar from './components/CinemaNavbar';
import NightHero from './components/NightHero';
import CupDiveTransition from './components/CupDiveTransition';
import ArabianNightScene from './components/ArabianNightScene';
import BestSellersScroll from './components/BestSellersScroll';
import PrintedMenu from './components/PrintedMenu';
import GalleryScatter3D from './components/GalleryScatter3D';
import DualRowReviews from './components/DualRowReviews';
import VisitSection from './components/VisitSection';
import FindUsSection from './components/FindUsSection';
import FaqSection from './components/FaqSection';
import CoffeeFillFooter from './components/CoffeeFillFooter';
import OfflineIndicator from './components/OfflineIndicator';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [introDone, setIntroDone] = useState(false);

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
    window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
  }, []);

  // Synchronize Lenis smooth scrolling with GSAP ScrollTrigger (desktop only; native momentum on touch devices)
  useEffect(() => {
    gsap.defaults({ force3D: true });
    ScrollTrigger.config({ ignoreMobileResize: true });

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reduced || !isDesktopPointer) return;

    const lenis = new Lenis({
      lerp: 0.14,
      smoothWheel: true,
      wheelMultiplier: 1,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Smooth anchor navigation via Lenis
    const onAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const el = document.querySelector(id) as HTMLElement | null;
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { duration: 0.9 });
    };

    document.addEventListener('click', onAnchorClick);

    return () => {
      document.removeEventListener('click', onAnchorClick);
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#140905] text-[#F6EFE4]">
      {!introDone && <PourIntro onComplete={handleIntroComplete} />}

      <CinemaNavbar />

      <main>
        {/* 1. Opening pour intro -> 2. Monumental Hero */}
        <NightHero ready={introDone} />

        {/* 3. Cup-dive zoom transition into starry desert night */}
        <CupDiveTransition />

        {/* 4. Arabian Night pinned story scene */}
        <ArabianNightScene />

        {/* 5. Best Sellers horizontal scroll with depth-shifting photos */}
        <BestSellersScroll />

        {/* 6. Printed-menu editorial folio */}
        <PrintedMenu />

        {/* 7. 3D scattered gallery settling into collage with lightbox */}
        <GalleryScatter3D />

        {/* 8. Two rows of reviews drifting in opposite directions */}
        <DualRowReviews />

        {/* Visit / Reserve & Contact Web3Forms + WhatsApp */}
        <VisitSection />

        {/* Find Us Google Maps embed, both branches, hours & contact */}
        <FindUsSection />

        {/* Frequently Asked Questions */}
        <FaqSection />
      </main>

      {/* Connect, QR codes, floating WhatsApp & 9. Coffee-fill oversized Footer */}
      <CoffeeFillFooter />

      <OfflineIndicator />
    </div>
  );
}
