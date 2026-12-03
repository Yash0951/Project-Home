import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { HERO_CONTENT, HERO_TRAIL_PHOTOS } from '../../data/anniversary';

interface TrailItem {
  id: number;
  x: number;
  y: number;
  imageUrl: string;
  caption: string;
  rotate: number;
}

const MAX_TRAIL_ITEMS = 7;

export default function HeroSunset() {
  const sectionRef = useRef<HTMLElement>(null);
  const [trail, setTrail] = useState<TrailItem[]>([]);
  const nextIdRef = useRef(1);
  const photoIdxRef = useRef(0);
  const lastSpawnRef = useRef<{ x: number; y: number; time: number }>({
    x: 0,
    y: 0,
    time: 0,
  });
  const timeoutsRef = useRef<number[]>([]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Sky background smoothly shifts from Blush Stationery -> Sunset Rose -> Twilight -> back to Blush Stationery
  const skyBackground = useTransform(
    scrollYProgress,
    [0, 0.35, 0.65, 0.92, 1],
    ['#FBF2F3', '#F5CDD6', '#A75065', '#2F1D26', '#FBF2F3']
  );

  // Sun descends toward the horizon as you scroll
  const sunY = useTransform(scrollYProgress, [0, 0.72, 1], ['12vh', '68vh', '95vh']);
  const sunScale = useTransform(scrollYProgress, [0, 0.6, 1], [1, 1.18, 0.85]);
  const sunOpacity = useTransform(scrollYProgress, [0, 0.7, 0.94], [0.85, 0.95, 0]);
  const sunColor = useTransform(
    scrollYProgress,
    [0, 0.45, 0.75],
    ['#F7D5DC', '#E88FA1', '#D96B7E']
  );

  // Horizon silhouette mist & twilight warmth
  const twilightOverlayOpacity = useTransform(scrollYProgress, [0.3, 0.68, 0.95], [0, 0.55, 0]);

  // Text colors adapt gently so typography remains high-contrast across sunset
  const headingColor = useTransform(
    scrollYProgress,
    [0, 0.48, 0.78, 0.96],
    ['#2E1F24', '#2E1F24', '#FFFDFB', '#2E1F24']
  );
  const bodyColor = useTransform(
    scrollYProgress,
    [0, 0.48, 0.78, 0.96],
    ['#4A353C', '#4A353C', '#F4CBD4', '#4A353C']
  );

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const spawnPolaroid = useCallback((clientX: number, clientY: number, force = false) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (clientY < rect.top || clientY > rect.bottom) return;

    const now = performance.now();
    const dx = clientX - lastSpawnRef.current.x;
    const dy = clientY - lastSpawnRef.current.y;
    const dist = Math.hypot(dx, dy);

    if (!force && (dist < 78 || now - lastSpawnRef.current.time < 120)) {
      return;
    }

    lastSpawnRef.current = { x: clientX, y: clientY, time: now };

    const photo = HERO_TRAIL_PHOTOS[photoIdxRef.current % HERO_TRAIL_PHOTOS.length];
    photoIdxRef.current += 1;

    const id = nextIdRef.current++;
    const rotate = (Math.random() - 0.5) * 16;
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;

    setTrail((prev) => {
      const trimmed = prev.length >= MAX_TRAIL_ITEMS ? prev.slice(prev.length - (MAX_TRAIL_ITEMS - 1)) : prev;
      return [
        ...trimmed,
        {
          id,
          x: localX,
          y: localY,
          imageUrl: photo.imageUrl,
          caption: photo.caption,
          rotate,
        },
      ];
    });

    const timer = window.setTimeout(() => {
      setTrail((prev) => prev.filter((item) => item.id !== id));
    }, 1750);
    timeoutsRef.current.push(timer);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse') {
      spawnPolaroid(e.clientX, e.clientY, false);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    spawnPolaroid(e.clientX, e.clientY, true);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    const touch = e.touches[0];
    if (touch) {
      spawnPolaroid(touch.clientX, touch.clientY, false);
    }
  };

  return (
    <section
      id="hero-sunset"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onTouchMove={handleTouchMove}
      className="relative min-h-[145vh] overflow-hidden select-none"
    >
      {/* Background Layer: Sunset Scroll */}
      <motion.div
        style={{ backgroundColor: skyBackground }}
        className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center"
      >
        {/* Subtle grid texture that gently fades during sunset */}
        <div
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(158, 71, 91, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(158, 71, 91, 0.06) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* Setting Sun disc */}
        <motion.div
          style={{
            y: sunY,
            scale: sunScale,
            opacity: sunOpacity,
            backgroundColor: sunColor,
          }}
          className="absolute top-0 right-[12%] sm:right-[18%] w-36 h-36 sm:w-52 sm:h-52 rounded-full pointer-events-none shadow-[0_0_80px_rgba(232,143,161,0.45)]"
        />

        {/* Soft dusk horizon layer */}
        <motion.div
          style={{ opacity: twilightOverlayOpacity }}
          className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none bg-gradient-to-t from-[#2E1F24]/80 via-[#7A3B4B]/30 to-transparent"
        />

        {/* Hero Editorial Content */}
        <div className="relative z-20 max-w-2xl mx-auto px-6 text-center pointer-events-none">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            style={{ color: bodyColor }}
            className="font-[IBM_Plex_Mono] text-[11px] sm:text-xs tracking-[0.22em] uppercase mb-5"
          >
            {HERO_CONTENT.kicker}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.2 }}
            style={{ color: headingColor }}
            className="font-[Cormorant_Garamond] text-5xl sm:text-6xl md:text-7xl font-semibold tracking-tight leading-[1.06] mb-6"
          >
            {HERO_CONTENT.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.35 }}
            style={{ color: bodyColor }}
            className="font-[Inter] text-base sm:text-lg leading-relaxed max-w-xl mx-auto mb-9"
          >
            {HERO_CONTENT.intro}
          </motion.p>

          {/* Dashed Ticket Stub */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="inline-flex flex-wrap items-center justify-center gap-3 sm:gap-4 px-5 py-3 bg-[#FFFDFB]/92 border-2 border-dashed border-[#9E475B]/55 rounded-sm shadow-sm"
          >
            <span className="font-[IBM_Plex_Mono] text-xs sm:text-sm font-medium text-[#2E1F24] tracking-wider">
              {HERO_CONTENT.ticketLeft}
            </span>
            <span className="h-3.5 w-[1px] bg-[#D8A7B1]" />
            <span className="font-[IBM_Plex_Mono] text-[10px] sm:text-[11px] text-[#9E475B] tracking-[0.16em] uppercase">
              {HERO_CONTENT.ticketRight}
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            style={{ color: bodyColor }}
            className="mt-8 font-[Caveat] text-lg sm:text-xl"
          >
            {HERO_CONTENT.trailHint}
          </motion.p>
        </div>

        {/* Bottom scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.6 }}
          className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center gap-1"
        >
          <span className="font-[IBM_Plex_Mono] text-[10px] tracking-[0.2em] uppercase text-[#7A3B4B]/80">
            Scroll
          </span>
          <motion.span
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            className="text-[#9E475B] text-sm"
          >
            ↓
          </motion.span>
        </motion.div>
      </motion.div>

      {/* Foreground Layer: Photo Trail (pointer-events-none, capped at ~7 items) */}
      <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
        <AnimatePresence>
          {trail.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.65, rotate: item.rotate - 6 }}
              animate={{ opacity: 1, scale: 1, rotate: item.rotate }}
              exit={{ opacity: 0, scale: 0.88, y: 12 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              style={{
                left: item.x,
                top: item.y,
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2"
            >
              <div className="relative bg-[#FFFDFB] p-1.5 pb-4 rounded-[2px] border border-[#D8A7B1]/60 shadow-lg shadow-[#2E1F24]/15 w-24 sm:w-28">
                <div className="masking-tape absolute -top-2 left-1/2 -translate-x-1/2 w-10 h-3 rotate-1" />
                <img
                  src={item.imageUrl}
                  alt={item.caption}
                  className="w-full h-24 sm:h-28 object-cover rounded-[1px]"
                />
                <p className="font-[Caveat] text-xs sm:text-sm text-[#4A353C] text-center mt-1 leading-none truncate">
                  {item.caption}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}
