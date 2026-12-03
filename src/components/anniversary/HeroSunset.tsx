import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion';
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
  const stickyRef = useRef<HTMLDivElement>(null);
  const [trail, setTrail] = useState<TrailItem[]>([]);
  const nextIdRef = useRef(1);
  const photoIdxRef = useRef(0);
  const lastSpawnRef = useRef<{ x: number; y: number; time: number }>({
    x: 0,
    y: 0,
    time: 0,
  });
  const timeoutsRef = useRef<number[]>([]);

  // Preload & decode all trail photos upfront so spawning never lags or stutters
  useEffect(() => {
    HERO_TRAIL_PHOTOS.forEach((photo) => {
      const img = new Image();
      img.src = photo.imageUrl;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    });

    return () => {
      timeoutsRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // offset: ['start start', 'end end'] completes the full sunset BEFORE the sticky Hero unpins
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  // Spring smoothing keeps sunset and fades silky even during fast scrolling
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.001,
  });

  // GPU-composited opacity crossfades (zero full-screen background-color repaint lag)
  const goldenSunsetOpacity = useTransform(smoothProgress, [0.04, 0.28, 0.56, 0.76], [0, 1, 0.75, 0]);
  const deepRoseOpacity = useTransform(smoothProgress, [0.24, 0.48, 0.68, 0.86], [0, 1, 0.9, 0]);
  const twilightOpacity = useTransform(smoothProgress, [0.44, 0.64, 0.78, 0.93], [0, 1, 0.85, 0]);
  const returnLightOpacity = useTransform(smoothProgress, [0.72, 0.96], [0, 1]);

  // Setting sun path (starts in upper sky, sets smoothly below horizon by ~0.72)
  const sunY = useTransform(smoothProgress, [0, 0.4, 0.74], ['10vh', '48vh', '84vh']);
  const sunScale = useTransform(smoothProgress, [0, 0.5, 0.75], [1, 1.18, 0.9]);
  const sunOpacity = useTransform(smoothProgress, [0, 0.55, 0.74, 0.84], [0.9, 1, 0.55, 0]);
  const sunColor = useTransform(
    smoothProgress,
    [0, 0.35, 0.65],
    ['#F5C9D3', '#E88397', '#D65A72']
  );

  // Horizon silhouette & scroll hint
  const horizonOpacity = useTransform(smoothProgress, [0.28, 0.58, 0.76, 0.94], [0, 0.85, 0.6, 0]);
  const scrollHintOpacity = useTransform(smoothProgress, [0, 0.14], [1, 0]);

  // Smooth text ink contrast adaptation
  const headingColor = useTransform(
    smoothProgress,
    [0, 0.34, 0.48, 0.75, 0.88],
    ['#2E1F24', '#2E1F24', '#FFFDFB', '#FFFDFB', '#2E1F24']
  );
  const bodyColor = useTransform(
    smoothProgress,
    [0, 0.34, 0.48, 0.75, 0.88],
    ['#4A353C', '#4A353C', '#F4CBD4', '#F4CBD4', '#4A353C']
  );

  const spawnPolaroid = useCallback((clientX: number, clientY: number, force = false) => {
    const el = stickyRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (clientY < rect.top || clientY > rect.bottom) return;

    const now = performance.now();
    const dx = clientX - lastSpawnRef.current.x;
    const dy = clientY - lastSpawnRef.current.y;
    const dist = Math.hypot(dx, dy);

    if (!force && (dist < 48 || now - lastSpawnRef.current.time < 55)) {
      return;
    }

    lastSpawnRef.current = { x: clientX, y: clientY, time: now };

    const photo = HERO_TRAIL_PHOTOS[photoIdxRef.current % HERO_TRAIL_PHOTOS.length];
    photoIdxRef.current += 1;

    const id = nextIdRef.current++;
    const rotate = (Math.random() - 0.5) * 14;
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;

    setTrail((prev) => {
      const trimmed =
        prev.length >= MAX_TRAIL_ITEMS ? prev.slice(prev.length - (MAX_TRAIL_ITEMS - 1)) : prev;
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
    }, 1350);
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
      className="relative h-[200vh] select-none"
    >
      {/* Sticky Viewport: Sunset completes 100% here before chapters slide in */}
      <div
        ref={stickyRef}
        className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center stationery-grid"
      >
        {/* Sky Layer 1: Warm Peach-Rose Sunset */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: goldenSunsetOpacity, willChange: 'opacity' }}
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#F7D1DA] via-[#EEA5B6] to-[#E37F95]"
        />

        {/* Sky Layer 2: Deep Sunset Rose */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: deepRoseOpacity, willChange: 'opacity' }}
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#662E41] via-[#A4485E] to-[#DC7C8B]"
        />

        {/* Sky Layer 3: Evening Twilight */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: twilightOpacity, willChange: 'opacity' }}
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#211319] via-[#40222E] to-[#743647]"
        />

        {/* Setting Sun disc */}
        <motion.div
          aria-hidden="true"
          style={{
            y: sunY,
            scale: sunScale,
            opacity: sunOpacity,
            backgroundColor: sunColor,
            willChange: 'transform, opacity',
          }}
          className="absolute top-0 right-[12%] sm:right-[18%] w-36 h-36 sm:w-52 sm:h-52 rounded-full pointer-events-none shadow-[0_0_90px_rgba(232,143,161,0.55)]"
        />

        {/* Soft Dusk Horizon silhouette */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: horizonOpacity, willChange: 'opacity' }}
          className="absolute inset-x-0 bottom-0 h-[34vh] pointer-events-none bg-gradient-to-t from-[#211319] via-[#3A202B]/70 to-transparent"
        />

        {/* Sky Layer 4: Smooth Fade Back into Blush Stationery Light Theme */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: returnLightOpacity, willChange: 'opacity' }}
          className="absolute inset-0 pointer-events-none stationery-grid"
        />

        {/* Foreground Layer: Instant 60fps Photo Trail (pointer-events-none, GPU translate3d) */}
        <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
          <AnimatePresence>
            {trail.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.7, x: item.x, y: item.y, rotate: item.rotate - 5 }}
                animate={{ opacity: 1, scale: 1, x: item.x, y: item.y, rotate: item.rotate }}
                exit={{ opacity: 0, scale: 0.9, y: item.y + 18 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                style={{ willChange: 'transform, opacity' }}
                className="absolute top-0 left-0 pointer-events-none"
              >
                <div className="-translate-x-1/2 -translate-y-1/2 relative bg-[#FFFDFB] p-1.5 pb-4 rounded-[2px] border border-[#D8A7B1]/65 shadow-lg shadow-[#2E1F24]/15 w-24 sm:w-28">
                  <div className="masking-tape absolute -top-2 left-1/2 -translate-x-1/2 w-10 h-3 rotate-1" />
                  <img
                    src={item.imageUrl}
                    alt={item.caption}
                    decoding="async"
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

        {/* Hero Editorial Content */}
        <div className="relative z-20 max-w-2xl mx-auto px-6 text-center pointer-events-none">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            style={{ color: bodyColor }}
            className="font-[IBM_Plex_Mono] text-[11px] sm:text-xs tracking-[0.22em] uppercase mb-5"
          >
            {HERO_CONTENT.kicker}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.16 }}
            style={{ color: headingColor }}
            className="font-[Cormorant_Garamond] text-5xl sm:text-6xl md:text-7xl font-semibold tracking-tight leading-[1.06] mb-6"
          >
            {HERO_CONTENT.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.28 }}
            style={{ color: bodyColor }}
            className="font-[Inter] text-base sm:text-lg leading-relaxed max-w-xl mx-auto mb-9"
          >
            {HERO_CONTENT.intro}
          </motion.p>

          {/* Dashed Ticket Stub */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.42 }}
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
            animate={{ opacity: 0.82 }}
            transition={{ duration: 0.7, delay: 0.65 }}
            style={{ color: bodyColor }}
            className="mt-8 font-[Caveat] text-lg sm:text-xl"
          >
            {HERO_CONTENT.trailHint}
          </motion.p>
        </div>

        {/* Bottom scroll indicator */}
        <motion.div
          style={{ opacity: scrollHintOpacity }}
          className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center gap-1"
        >
          <span className="font-[IBM_Plex_Mono] text-[10px] tracking-[0.2em] uppercase text-[#7A3B4B]/80">
            Scroll for sunset
          </span>
          <motion.span
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            className="text-[#9E475B] text-sm"
          >
            ↓
          </motion.span>
        </motion.div>
      </div>
    </section>
  );
}
