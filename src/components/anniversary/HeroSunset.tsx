import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_CONTENT, HERO_TRAIL_PHOTOS, STORY_CHAPTERS } from '../../data/anniversary';

gsap.registerPlugin(ScrollTrigger);

interface TrailItem {
  id: number;
  x: number;
  y: number;
  imageUrl: string;
  caption: string;
  rotate: number;
}

const MAX_TRAIL_ITEMS = 7;

function TrailPolaroid({ item }: { item: TrailItem }) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.fromTo(
        el,
        {
          x: item.x,
          y: item.y,
          scale: 0.65,
          rotation: item.rotate - 6,
          opacity: 0,
          force3D: true,
        },
        {
          x: item.x,
          y: item.y,
          scale: 1,
          rotation: item.rotate,
          opacity: 1,
          duration: 0.24,
          ease: 'back.out(1.7)',
          force3D: true,
        }
      ).to(el, {
        y: item.y + 18,
        scale: 0.9,
        opacity: 0,
        duration: 0.42,
        delay: 0.72,
        ease: 'power2.in',
        force3D: true,
      });
    });

    return () => ctx.revert();
  }, [item.x, item.y, item.rotate]);

  return (
    <div
      ref={cardRef}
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
    </div>
  );
}

export default function HeroSunset() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);

  const goldenSunsetRef = useRef<HTMLDivElement>(null);
  const deepRoseRef = useRef<HTMLDivElement>(null);
  const twilightRef = useRef<HTMLDivElement>(null);
  const returnLightRef = useRef<HTMLDivElement>(null);
  const sunRef = useRef<HTMLDivElement>(null);
  const sunWarmCoreRef = useRef<HTMLDivElement>(null);
  const horizonRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const kickerRef = useRef<HTMLParagraphElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const trailHintRef = useRef<HTMLParagraphElement>(null);
  const contentWrapRef = useRef<HTMLDivElement>(null);

  const [trail, setTrail] = useState<TrailItem[]>([]);
  const nextIdRef = useRef(1);
  const photoIdxRef = useRef(0);
  const lastSpawnRef = useRef<{ x: number; y: number; time: number }>({
    x: 0,
    y: 0,
    time: 0,
  });
  const timeoutsRef = useRef<number[]>([]);

  // Preload & decode trail + story chapter photos upfront so fast scroll never hits decode lag
  useEffect(() => {
    const urls = [
      ...HERO_TRAIL_PHOTOS.map((p) => p.imageUrl),
      ...STORY_CHAPTERS.map((c) => c.photoUrl),
    ];
    urls.forEach((url) => {
      const img = new Image();
      img.src = url;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    });

    return () => {
      timeoutsRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // GSAP entrance + scrubbed ScrollTrigger Sunset Sequence synced with Lenis
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Initial editorial reveal
      if (contentWrapRef.current) {
        gsap.fromTo(
          contentWrapRef.current.children,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            stagger: 0.1,
            ease: 'power3.out',
            delay: 0.15,
          }
        );
      }

      // 10-second normalized scrubbed timeline (Lenis handles scroll inertia; scrub: 0.55 tracks cleanly)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.55,
          invalidateOnRefresh: true,
        },
      });

      // Sky layers crossfade smoothly (GPU opacity only)
      tl.fromTo(goldenSunsetRef.current, { opacity: 0 }, { opacity: 1, duration: 2.4, ease: 'none' }, 0.4)
        .to(goldenSunsetRef.current, { opacity: 0, duration: 2.2, ease: 'none' }, 5.4);

      tl.fromTo(deepRoseRef.current, { opacity: 0 }, { opacity: 1, duration: 2.2, ease: 'none' }, 2.4)
        .to(deepRoseRef.current, { opacity: 0, duration: 2.0, ease: 'none' }, 6.6);

      tl.fromTo(twilightRef.current, { opacity: 0 }, { opacity: 1, duration: 2.0, ease: 'none' }, 4.4)
        .to(twilightRef.current, { opacity: 0, duration: 2.2, ease: 'none' }, 7.2);

      tl.fromTo(returnLightRef.current, { opacity: 0 }, { opacity: 1, duration: 2.4, ease: 'none' }, 7.2);

      // Sun descends behind the dusk horizon (pure transform + opacity, zero paint color mutation)
      tl.fromTo(
        sunRef.current,
        { y: '10vh', scale: 1, opacity: 0.9, force3D: true },
        { y: '48vh', scale: 1.18, opacity: 1, duration: 4.0, ease: 'none', force3D: true },
        0
      ).to(
        sunRef.current,
        { y: '84vh', scale: 0.88, opacity: 0, duration: 3.8, ease: 'none', force3D: true },
        4.0
      );

      if (sunWarmCoreRef.current) {
        tl.fromTo(
          sunWarmCoreRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 4.5, ease: 'none' },
          1.2
        );
      }

      // Horizon silhouette
      tl.fromTo(horizonRef.current, { opacity: 0 }, { opacity: 0.85, duration: 2.5, ease: 'none' }, 2.8)
        .to(horizonRef.current, { opacity: 0, duration: 2.2, ease: 'none' }, 7.2);

      // Scroll hint disappears early
      tl.to(scrollHintRef.current, { opacity: 0, duration: 1.4, ease: 'none' }, 0);

      // Text contrast shifts smoothly for sunset dusk and returns to ink
      tl.to(headingRef.current, { color: '#FFFDFB', duration: 1.6, ease: 'none' }, 3.4)
        .to(headingRef.current, { color: '#2E1F24', duration: 1.4, ease: 'none' }, 7.4);

      tl.to([kickerRef.current, introRef.current, trailHintRef.current], { color: '#F4CBD4', duration: 1.6, ease: 'none' }, 3.4)
        .to([kickerRef.current, introRef.current, trailHintRef.current], { color: '#4A353C', duration: 1.4, ease: 'none' }, 7.4);
    }, sectionRef);

    return () => ctx.revert();
  }, []);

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
    }, 1450);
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
      {/* Sticky Viewport: Sunset completes 100% here before Story Chapters slide in */}
      <div
        ref={stickyRef}
        className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center stationery-grid"
      >
        <div
          ref={goldenSunsetRef}
          aria-hidden="true"
          style={{ opacity: 0, willChange: 'opacity' }}
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#F7D1DA] via-[#EEA5B6] to-[#E37F95]"
        />

        <div
          ref={deepRoseRef}
          aria-hidden="true"
          style={{ opacity: 0, willChange: 'opacity' }}
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#662E41] via-[#A4485E] to-[#DC7C8B]"
        />

        <div
          ref={twilightRef}
          aria-hidden="true"
          style={{ opacity: 0, willChange: 'opacity' }}
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#211319] via-[#40222E] to-[#743647]"
        />

        <div
          ref={sunRef}
          aria-hidden="true"
          style={{ willChange: 'transform, opacity', backgroundColor: '#F5C9D3' }}
          className="absolute top-0 right-[12%] sm:right-[18%] w-36 h-36 sm:w-52 sm:h-52 rounded-full overflow-hidden pointer-events-none shadow-[0_0_90px_rgba(232,143,161,0.55)]"
        >
          <div
            ref={sunWarmCoreRef}
            style={{ opacity: 0, willChange: 'opacity' }}
            className="w-full h-full rounded-full bg-gradient-to-b from-[#E88397] to-[#D65A72]"
          />
        </div>

        <div
          ref={horizonRef}
          aria-hidden="true"
          style={{ opacity: 0, willChange: 'opacity' }}
          className="absolute inset-x-0 bottom-0 h-[34vh] pointer-events-none bg-gradient-to-t from-[#211319] via-[#3A202B]/70 to-transparent"
        />

        <div
          ref={returnLightRef}
          aria-hidden="true"
          style={{ opacity: 0, willChange: 'opacity' }}
          className="absolute inset-0 pointer-events-none stationery-grid"
        />

        {/* Foreground Layer: GSAP Photo Trail */}
        <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
          {trail.map((item) => (
            <TrailPolaroid key={item.id} item={item} />
          ))}
        </div>

        {/* Hero Editorial Content */}
        <div ref={contentWrapRef} className="relative z-20 max-w-2xl mx-auto px-6 text-center pointer-events-none">
          <p
            ref={kickerRef}
            className="font-[IBM_Plex_Mono] text-[11px] sm:text-xs tracking-[0.22em] uppercase mb-5 text-[#4A353C]"
          >
            {HERO_CONTENT.kicker}
          </p>

          <h1
            ref={headingRef}
            className="font-[Cormorant_Garamond] text-5xl sm:text-6xl md:text-7xl font-semibold tracking-tight leading-[1.06] mb-6 text-[#2E1F24]"
          >
            {HERO_CONTENT.title}
          </h1>

          <p
            ref={introRef}
            className="font-[Inter] text-base sm:text-lg leading-relaxed max-w-xl mx-auto mb-9 text-[#4A353C]"
          >
            {HERO_CONTENT.intro}
          </p>

          <div className="inline-flex flex-wrap items-center justify-center gap-3 sm:gap-4 px-5 py-3 bg-[#FFFDFB]/92 border-2 border-dashed border-[#9E475B]/55 rounded-sm shadow-sm">
            <span className="font-[IBM_Plex_Mono] text-xs sm:text-sm font-medium text-[#2E1F24] tracking-wider">
              {HERO_CONTENT.ticketLeft}
            </span>
            <span className="h-3.5 w-[1px] bg-[#D8A7B1]" />
            <span className="font-[IBM_Plex_Mono] text-[10px] sm:text-[11px] text-[#9E475B] tracking-[0.16em] uppercase">
              {HERO_CONTENT.ticketRight}
            </span>
          </div>

          <p
            ref={trailHintRef}
            className="mt-8 font-[Caveat] text-lg sm:text-xl text-[#4A353C]/85"
          >
            {HERO_CONTENT.trailHint}
          </p>
        </div>

        {/* Bottom scroll indicator */}
        <div
          ref={scrollHintRef}
          className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center gap-1"
        >
          <span className="font-[IBM_Plex_Mono] text-[10px] tracking-[0.2em] uppercase text-[#7A3B4B]/80">
            Scroll for sunset
          </span>
          <span className="text-[#9E475B] text-sm animate-bounce">↓</span>
        </div>
      </div>
    </section>
  );
}
