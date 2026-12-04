import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FILMSTRIP_FRAMES } from '../../data/anniversary';

const LOOP_SETS = [0, 1, 2];

export default function FilmstripReel() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const setWidthRef = useRef<number>(0);
  const initializedRef = useRef(false);
  const isWrappingRef = useRef(false);

  const targetScrollRef = useRef<number>(0);
  const currentScrollRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);

  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const [dragging, setDragging] = useState(false);

  const stopGlide = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    isAnimatingRef.current = false;
  };

  // Keep scrollLeft inside the middle copy [setWidth, 2 * setWidth) for seamless infinite looping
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
      targetScrollRef.current += shift;
      currentScrollRef.current += shift;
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
          targetScrollRef.current = w;
          currentScrollRef.current = w;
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
      stopGlide();
    };
  }, []);

  const glideTo = (nextTarget: number) => {
    const el = scrollRef.current;
    if (!el) return;
    targetScrollRef.current = nextTarget;

    if (!isAnimatingRef.current) {
      currentScrollRef.current = el.scrollLeft;
      isAnimatingRef.current = true;

      const tick = () => {
        const node = scrollRef.current;
        if (!node) {
          stopGlide();
          return;
        }
        const diff = targetScrollRef.current - currentScrollRef.current;
        if (Math.abs(diff) < 0.6) {
          node.scrollLeft = targetScrollRef.current;
          currentScrollRef.current = targetScrollRef.current;
          normalizeLoopPosition();
          stopGlide();
          return;
        }
        currentScrollRef.current += diff * 0.14;
        node.scrollLeft = currentScrollRef.current;
        normalizeLoopPosition();
        rafRef.current = window.requestAnimationFrame(tick);
      };

      rafRef.current = window.requestAnimationFrame(tick);
    }
  };

  const nudgeScroll = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const base = isAnimatingRef.current ? targetScrollRef.current : el.scrollLeft;
    glideTo(base + dir * 380);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !scrollRef.current) return;
    stopGlide();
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
    <section aria-label="Memory Filmstrip Reel" className="py-10 sm:py-14">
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
            onClick={() => nudgeScroll(-1)}
            aria-label="Scroll filmstrip left"
            className="px-3.5 py-1.5 rounded-sm bg-[#FFFDFB] border border-[#D8A7B1]/70 text-[#2E1F24] hover:border-[#9E475B] font-[IBM_Plex_Mono] text-xs transition-colors"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={() => nudgeScroll(1)}
            aria-label="Scroll filmstrip right"
            className="px-3.5 py-1.5 rounded-sm bg-[#FFFDFB] border border-[#D8A7B1]/70 text-[#2E1F24] hover:border-[#9E475B] font-[IBM_Plex_Mono] text-xs transition-colors"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Infinite-loop horizontal Filmstrip Reel */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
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
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
              return;
            }
            if (e.shiftKey && scrollRef.current) {
              e.preventDefault();
              const base = isAnimatingRef.current ? targetScrollRef.current : scrollRef.current.scrollLeft;
              glideTo(base + e.deltaY * 1.35);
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
      </motion.div>
    </section>
  );
}
