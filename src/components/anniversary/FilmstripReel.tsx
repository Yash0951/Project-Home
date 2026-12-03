import { useRef } from 'react';
import { motion } from 'framer-motion';
import { FILMSTRIP_FRAMES } from '../../data/anniversary';

function SprocketRow() {
  return (
    <div className="flex items-center gap-3 px-4 py-2 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 64 }).map((_, i) => (
        <span
          key={i}
          className="inline-block w-3.5 h-2.5 rounded-[2px] bg-[#FBF2F3]/85 shrink-0"
        />
      ))}
    </div>
  );
}

export default function FilmstripReel() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const nudgeScroll = (dir: -1 | 1) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <section aria-label="Memory Filmstrip Reel" className="py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-[IBM_Plex_Mono] text-[11px] tracking-[0.2em] uppercase text-[#9E475B] mb-2">
            35MM CONTACT SHEET · {FILMSTRIP_FRAMES.length} FRAMES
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
            className="px-3 py-1.5 rounded-sm bg-[#FFFDFB] border border-[#D8A7B1]/70 text-[#2E1F24] hover:border-[#9E475B] font-[IBM_Plex_Mono] text-xs transition-colors"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={() => nudgeScroll(1)}
            aria-label="Scroll filmstrip right"
            className="px-3 py-1.5 rounded-sm bg-[#FFFDFB] border border-[#D8A7B1]/70 text-[#2E1F24] hover:border-[#9E475B] font-[IBM_Plex_Mono] text-xs transition-colors"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Full-width horizontal Filmstrip Reel */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.7 }}
        className="w-full bg-[#24171B] border-y border-[#3B262D] shadow-lg shadow-[#2E1F24]/15"
      >
        <SprocketRow />

        <div
          ref={scrollRef}
          className="filmstrip-scroll flex items-stretch gap-4 sm:gap-5 overflow-x-auto px-4 sm:px-8 py-3 snap-x snap-mandatory"
        >
          {FILMSTRIP_FRAMES.map((frame) => (
            <figure
              key={frame.id}
              className="snap-start shrink-0 w-52 sm:w-60 bg-[#1B1013] border border-[#4D343C] p-2 rounded-[2px]"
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
                  className="w-full h-full object-cover"
                />
              </div>

              <figcaption className="mt-2 px-0.5 font-[Caveat] text-base sm:text-lg text-[#F4CBD4] leading-snug">
                {frame.caption}
              </figcaption>
            </figure>
          ))}
        </div>

        <SprocketRow />
      </motion.div>
    </section>
  );
}
