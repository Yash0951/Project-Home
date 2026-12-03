import { useState } from 'react';
import { motion } from 'framer-motion';
import { STORY_CHAPTERS, StoryChapter } from '../../data/anniversary';

function FlipPolaroid({ chapter }: { chapter: StoryChapter }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div
      className="perspective-1000 w-full max-w-[300px] sm:max-w-[320px] mx-auto cursor-pointer select-none"
      onClick={() => setFlipped((prev) => !prev)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setFlipped((prev) => !prev);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`${chapter.polaroidCaption}. ${flipped ? 'Tap to see photo' : 'Tap to flip for secret note'}`}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        style={{ transform: `rotate(${chapter.tilt}deg)` }}
        className="relative preserve-3d w-full aspect-[4/5]"
      >
        {/* Front Face: Polaroid Photo */}
        <div
          className="backface-hidden absolute inset-0 bg-[#FFFDFB] p-3 pb-12 rounded-[2px] border border-[#D8A7B1]/60 shadow-md shadow-[#2E1F24]/10 flex flex-col"
          style={{ transform: 'rotateY(0deg)' }}
        >
          {/* Masking tape */}
          <div className="masking-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 -rotate-1 z-10" />

          <div className="relative flex-1 overflow-hidden bg-[#FBF2F3] rounded-[1px]">
            <img
              src={chapter.photoUrl}
              alt={chapter.polaroidCaption}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="pt-3 flex items-center justify-between gap-2">
            <p className="font-[Caveat] text-lg sm:text-xl text-[#2E1F24] leading-tight">
              {chapter.polaroidCaption}
            </p>
            <span className="font-[IBM_Plex_Mono] text-[10px] uppercase tracking-wider text-[#9E475B] shrink-0">
              Flip
            </span>
          </div>
        </div>

        {/* Back Face: Ruled Paper Secret Note */}
        <div
          className="backface-hidden absolute inset-0 ruled-paper p-6 rounded-[2px] border border-[#D8A7B1]/70 shadow-md shadow-[#2E1F24]/10 flex flex-col justify-between"
          style={{ transform: 'rotateY(180deg)' }}
        >
          <div className="masking-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 rotate-1 z-10" />

          <div>
            <p className="font-[IBM_Plex_Mono] text-[10px] tracking-[0.18em] uppercase text-[#9E475B] mb-3">
              {chapter.backNoteTitle}
            </p>
            <p className="font-[Caveat] text-xl sm:text-2xl text-[#2E1F24] leading-[1.45]">
              {chapter.backNote}
            </p>
          </div>

          <div className="pt-3 border-t border-dashed border-[#D8A7B1]/60 flex items-center justify-between">
            <span className="font-[IBM_Plex_Mono] text-[10px] text-[#7A3B4B] uppercase tracking-wider">
              Secret Note
            </span>
            <span className="font-[IBM_Plex_Mono] text-[10px] text-[#9E475B] uppercase tracking-wider">
              Tap to flip back
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function StoryTimeline() {
  return (
    <section id="story-chapters" className="relative pt-8 sm:pt-12 pb-16 sm:pb-24 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="text-center mb-12 sm:mb-16"
        >
          <p className="font-[IBM_Plex_Mono] text-[11px] tracking-[0.22em] uppercase text-[#9E475B] mb-3">
            DIARY TIMELINE · FOUR CHAPTERS
          </p>
          <h2 className="font-[Cormorant_Garamond] text-4xl sm:text-5xl font-semibold text-[#2E1F24] mb-4">
            Kahaani hamare pehle saal ki
          </h2>
          <p className="font-[Inter] text-base sm:text-lg text-[#5C434B] max-w-xl mx-auto">
            Har tasveer ke peeche ek chhoti si baat chhupi hai — kisi bhi Polaroid par tap karke uska pichhla panna padho.
          </p>
        </motion.div>

        {/* Vertical Dashed Diary Timeline */}
        <div className="relative">
          {/* Vertical dashed line */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-1/2 top-0 bottom-0 -translate-x-1/2 border-l-2 border-dashed border-[#D8A7B1]/80"
          />
          <div
            aria-hidden="true"
            className="md:hidden absolute left-4 top-0 bottom-0 border-l-2 border-dashed border-[#D8A7B1]/80"
          />

          <div className="space-y-16 sm:space-y-24">
            {STORY_CHAPTERS.map((chapter, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <motion.article
                  key={chapter.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="relative"
                >
                  {/* Timeline Dot Marker */}
                  <div
                    aria-hidden="true"
                    className="absolute left-4 md:left-1/2 top-6 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#9E475B] ring-4 ring-[#FBF2F3] z-10"
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center pl-10 md:pl-0">
                    {/* Story Card */}
                    <div className={isEven ? 'md:pr-8' : 'md:order-2 md:pl-8'}>
                      <div className="relative ruled-paper p-6 sm:p-8 rounded-sm border border-[#D8A7B1]/70 shadow-sm shadow-[#9E475B]/5">
                        <div className="masking-tape absolute -top-2.5 left-6 w-16 h-4 -rotate-2" />

                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="font-[IBM_Plex_Mono] text-[11px] tracking-[0.16em] uppercase text-[#9E475B]">
                            {chapter.chapterLabel}
                          </span>
                          <span className="font-[IBM_Plex_Mono] text-[11px] tracking-wider text-[#7A3B4B]">
                            {chapter.date}
                          </span>
                        </div>

                        <h3 className="font-[Cormorant_Garamond] text-2xl sm:text-3xl font-semibold text-[#2E1F24] leading-snug mb-3">
                          {chapter.title}
                        </h3>

                        <p className="font-[Inter] text-base sm:text-[17px] text-[#4A353C] leading-relaxed mb-5">
                          {chapter.story}
                        </p>

                        <div className="pt-3 border-t border-dashed border-[#D8A7B1]/60">
                          <p className="font-[Caveat] text-lg text-[#7A3B4B]">
                            {chapter.turnCue}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Flip Polaroid */}
                    <div className={isEven ? 'md:pl-8' : 'md:order-1 md:pr-8'}>
                      <FlipPolaroid chapter={chapter} />
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
