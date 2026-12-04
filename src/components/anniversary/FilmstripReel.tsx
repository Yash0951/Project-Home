import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FILMSTRIP_FRAMES } from '../../data/anniversary';

gsap.registerPlugin(ScrollTrigger);

const LOOP_SETS = [0, 1, 2];

export default function FilmstripReel() {
  const sectionRef = useRef<HTMLElement>(null);
  const stripContainerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const setWidthRef = useRef<number>(0);
  const initializedRef = useRef(false);
  const isWrappingRef = useRef(false);

  const glideTweenRef = useRef<gsap.core.Tween | null>(null);
  const scrollProxyRef = useRef<{ x: number }>({ x: 0 });

  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const [dragging, setDragging] = useState(false);

  const normalizeLoopPosition = useCallback(() => {
    const el = scrollRef.current;
    const setWidth = setWidthRef.current;
    if (!el || setWidth <= 0 || isWrappingRef.current) return;

    let shift = 0;
    if (el.scrollLeft >= setWidth * 2) {
      shift = -setWidth;
    } else if (el.scrollLeft < setWidth * 0.5) {
      shift = setWidth;
    }

    if (shift !== 0) {
      isWrappingRef.current = true;
      el.scrollLeft += shift;
      scrollProxyRef.current.x += shift;
      dragStartScrollRef.current += shift;
      window.requestAnimationFrame(() => {
        isWrappingRef.current = false;
      });
    }
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const measure = () => {
      const w = el.scrollWidth / 3;
      if (w > 0) {
        setWidthRef.current = w;
        if (!initializedRef.current) {
          isWrappingRef.current = true;
          el.scrollLeft = w;
          scrollProxyRef.current.x = w;
          initializedRef.current = true;
          window.requestAnimationFrame(() => {
            isWrappingRef.current = false;
          });
        }
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);

    return () => {
      ro.disconnect();
      glideTweenRef.current?.kill();
    };
  }, []);

  // GSAP ScrollTrigger entrance for the filmstrip reel
  useEffect(() => {
    if (!sectionRef.current || !stripContainerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        stripContainerRef.current,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: stripContainerRef.current,
            start: 'top 86%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const glideBy = (delta: number) => {
    const el = scrollRef.current;
    if (!el) return;

    const currentTarget = glideTweenRef.current
      ? (glideTweenRef.current.vars.x as number)
      : el.scrollLeft;

    scrollProxyRef.current.x = el.scrollLeft;
    glideTweenRef.current?.kill();

    glideTweenRef.current = gsap.to(scrollProxyRef.current, {
      x: currentTarget + delta,
      duration: 0.72,
      ease: 'power3.out',
      onUpdate: () => {
        if (!scrollRef.current) return;
        scrollRef.current.scrollLeft = scrollProxyRef.current.x;
        normalizeLoopPosition();
      },
      onComplete: () => {
        glideTweenRef.current = null;
      },
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !scrollRef.current) return;
    glideTweenRef.current?.kill();
    glideTweenRef.current = null;
    isDraggingRef.current = true;
    setDragging(true);
    dragStartXRef.current = e.clientX;
    dragStartScrollRef.current = scrollRef.current.scrollLeft;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !scrollRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    scrollRef.current.scrollLeft = dragStartScrollRef.current - dx;
    normalizeLoopPosition();
  };

  const endDrag = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setDragging(false);
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Memory Filmstrip Reel"
      className="py-10 sm:py-14"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-[IBM_Plex_Mono] text-[11px] tracking-[0.2em] uppercase text-[#9E475B] mb-2">
            35MM CONTACT SHEET · {FILMSTRIP_FRAMES.length} FRAMES · LOOP
          </p>
          <h3 className="font-[Cormorant_Garamond] text-3xl sm:text-4xl font-semibold text-[#2E1F24]">
            Chhoti yaadon ki poori reel
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => glideBy(-380)}
            aria-label="Scroll filmstrip left"
            className="px-3.5 py-1.5 rounded-sm bg-[#FFFDFB] border border-[#D8A7B1]/70 text-[#2E1F24] hover:border-[#9E475B] font-[IBM_Plex_Mono] text-xs transition-colors"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={() => glideBy(380)}
            aria-label="Scroll filmstrip right"
            className="px-3.5 py-1.5 rounded-sm bg-[#FFFDFB] border border-[#D8A7B1]/70 text-[#2E1F24] hover:border-[#9E475B] font-[IBM_Plex_Mono] text-xs transition-colors"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Infinite-loop horizontal Filmstrip Reel with GSAP momentum */}
      <div
        ref={stripContainerRef}
        className="w-full bg-[#24171B] border-y border-[#3B262D] shadow-lg shadow-[#2E1F24]/15"
      >
        <div className="filmstrip-sprockets" aria-hidden="true" />

        <div
          ref={scrollRef}
          onScroll={normalizeLoopPosition}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          onWheel={(e) => {
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
            if (e.shiftKey) {
              e.preventDefault();
              glideBy(e.deltaY * 1.45);
            }
          }}
          className={`filmstrip-scroll flex items-stretch gap-4 sm:gap-5 overflow-x-auto px-4 sm:px-8 py-3 select-none ${
            dragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {LOOP_SETS.map((setIdx) =>
            FILMSTRIP_FRAMES.map((frame) => (
              <figure
                key={`${setIdx}-${frame.id}`}
                data-loop-set={setIdx}
                style={{ contain: 'layout style paint' }}
                className="shrink-0 w-52 sm:w-60 bg-[#1B1013] border border-[#4D343C] p-2 rounded-[2px] transition-transform duration-300 hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between mb-1.5 px-0.5">
                  <span className="font-[IBM_Plex_Mono] text-[10px] tracking-widest text-[#D8A7B1]/80">
                    KODAK PORTRA · {frame.frameNumber}
                  </span>
                  <span className="font-[IBM_Plex_Mono] text-[10px] text-[#9E475B]">
                    DEC 25
                  </span>
                </div>

                <div className="aspect-[4/5] w-full overflow-hidden bg-[#2E1F24] rounded-[1px]">
                  <img
                    src={frame.imageUrl}
                    alt={frame.caption}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="w-full h-full object-cover"
                  />
                </div>

                <figcaption className="mt-2 px-0.5 font-[Caveat] text-base sm:text-lg text-[#F4CBD4] leading-snug">
                  {frame.caption}
                </figcaption>
              </figure>
            ))
          )}
        </div>

        <div className="filmstrip-sprockets" aria-hidden="true" />
      </div>
    </section>
  );
}
